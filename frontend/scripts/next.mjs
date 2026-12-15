// Runs Next.js. Where the native compiler cannot load (for example, Windows Smart App Control
// blocks it), this points Next.js at its own WebAssembly compiler from node_modules instead.
// The webpack builder is used everywhere because Turbopack needs the native compiler.
import { spawn } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const [command, ...args] = process.argv.slice(2);
const env = { ...process.env };

if (process.platform === 'win32') {
  try {
    require(`@next/swc-win32-${process.arch}-msvc`);
  } catch {
    env.NEXT_TEST_WASM_DIR = path.dirname(require.resolve('@next/swc-wasm-nodejs/package.json'));
  }
}
if (command === 'dev' || command === 'build') args.unshift('--webpack');

const child = spawn(process.execPath, [require.resolve('next/dist/bin/next'), command, ...args], { env, stdio: 'inherit' });
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => child.kill(signal));
child.on('exit', (code) => process.exit(code ?? 1));
