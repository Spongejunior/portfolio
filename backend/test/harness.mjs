// Starts the built API against TEST_DATABASE_URL, with stand-ins for SMTP and the frontend.
import { execFileSync, spawn } from 'node:child_process';
import http from 'node:http';
import net from 'node:net';
import pg from 'pg';

export const ORIGIN = 'http://localhost:3999';
const PORT = 4099;
export const BASE = `http://127.0.0.1:${PORT}/api`;
export const ADMIN = { email: 'owner@example.com', password: 'correct-horse-battery' };
export const revalidations = [];
export const emails = [];

const listen = (server) => new Promise((resolve) => server.listen(0, '127.0.0.1', () => resolve(server.address().port)));

const revalidateServer = http.createServer((request, response) => {
  revalidations.push(request.headers.authorization);
  response.end('{}');
});

const smtpServer = net.createServer((socket) => {
  let data = '';
  let inBody = false;
  socket.write('220 test\r\n');
  socket.on('error', () => undefined);
  socket.on('data', (chunk) => {
    const text = chunk.toString();
    if (inBody) {
      data += text;
      if (data.endsWith('\r\n.\r\n')) {
        emails.push(data);
        data = '';
        inBody = false;
        socket.write('250 ok\r\n');
      }
    } else if (/^DATA/i.test(text)) {
      inBody = true;
      socket.write('354 go\r\n');
    } else if (/^QUIT/i.test(text)) socket.end('221 bye\r\n');
    else socket.write('250 ok\r\n');
  });
});

let api;
export async function start() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('Set TEST_DATABASE_URL to an empty database whose name ends in "_test". It is wiped on each run.');
  if (!new URL(url).pathname.endsWith('_test')) throw new Error('Refusing to wipe a database whose name does not end in "_test".');
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query('DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA public');
  await client.end();

  const env = {
    ...process.env,
    NODE_ENV: 'test',
    PORT: String(PORT),
    DATABASE_URL: url,
    DIRECT_DATABASE_URL: '',
    FRONTEND_URL: ORIGIN,
    JWT_ACCESS_SECRET: 'x'.repeat(40),
    REVALIDATE_SECRET: 'r'.repeat(40),
    REVALIDATE_URL: `http://127.0.0.1:${await listen(revalidateServer)}/`,
    SMTP_HOST: '127.0.0.1',
    SMTP_PORT: String(await listen(smtpServer)),
    SMTP_USER: '',
    RESEND_API_KEY: '',
    CLOUDINARY_CLOUD_NAME: '',
    CLOUDINARY_API_KEY: '',
    CLOUDINARY_API_SECRET: '',
    TRUST_PROXY_HOPS: '1',
    ENABLE_SWAGGER: 'true',
    ADMIN_EMAIL: ADMIN.email,
    ADMIN_PASSWORD: ADMIN.password,
  };
  const node = (...args) => execFileSync(process.execPath, args, { env, stdio: 'pipe' });
  node('node_modules/prisma/build/index.js', 'migrate', 'deploy');
  node('dist/cli/seed.js');
  node('dist/cli/create-admin.js');

  api = spawn(process.execPath, ['dist/main.js'], { env, stdio: ['ignore', 'pipe', 'pipe'] });
  let log = '';
  api.stdout.on('data', (chunk) => (log += chunk));
  api.stderr.on('data', (chunk) => (log += chunk));
  for (let attempt = 0; attempt < 100; attempt++) {
    if (await fetch(`${BASE}/health`).then((r) => r.ok, () => false)) return;
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  throw new Error(`API did not start:\n${log}`);
}

export function stop() {
  api?.kill();
  revalidateServer.close();
  smtpServer.close();
}

/** A tiny browser: keeps cookies and sends the frontend's Origin header. */
export class Client {
  cookies = new Map();
  constructor(ip = '203.0.113.1') {
    this.ip = ip;
  }
  async request(method, path, body, headers = {}) {
    const isForm = body instanceof FormData;
    const response = await fetch(`${BASE}${path}`, {
      method,
      headers: {
        Origin: ORIGIN,
        'X-Forwarded-For': this.ip,
        Cookie: [...this.cookies].map(([key, value]) => `${key}=${value}`).join('; '),
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: isForm ? body : body && JSON.stringify(body),
    });
    for (const cookie of response.headers.getSetCookie()) {
      const [, name, value] = /^([^=]+)=([^;]*)/.exec(cookie);
      if (value) this.cookies.set(name, value);
      else this.cookies.delete(name);
    }
    const text = await response.text();
    let json;
    try {
      json = JSON.parse(text);
    } catch {
      json = undefined;
    }
    return { status: response.status, body: json, headers: response.headers };
  }
  get = (path, headers) => this.request('GET', path, undefined, headers);
  post = (path, body, headers) => this.request('POST', path, body, headers);
  patch = (path, body, headers) => this.request('PATCH', path, body, headers);
  delete = (path, headers) => this.request('DELETE', path, undefined, headers);
  login = (credentials = ADMIN) => this.post('/admin/auth/login', credentials);
}
