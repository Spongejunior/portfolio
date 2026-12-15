import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { ADMIN, BASE, Client, emails, revalidations, start, stop } from './harness.mjs';

const admin = new Client('203.0.113.10');
const visitor = new Client('203.0.113.20');
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64',
);
const PDF = Buffer.from('%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF');

const form = (purpose, data, name) => {
  const body = new FormData();
  body.append('purpose', purpose);
  body.append('file', new Blob([data]), name);
  return body;
};
const upload = async (purpose, data = PNG, name = 'shot.png') => {
  const response = await admin.post('/admin/media', form(purpose, data, name));
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body;
};
const fileStatus = async (url) => (await fetch(BASE.replace('/api', '') + url)).status;

before(async () => {
  await start();
  assert.equal((await admin.login()).status, 204);
});
after(stop);

test('public endpoints return the seeded content', async () => {
  const profile = await visitor.get('/profile');
  assert.equal(profile.body.fullName, 'Joseph Banda');
  assert.equal(profile.body.linkedinUrl, null);
  assert.equal((await visitor.get('/projects')).body.meta.total, 2);
  assert.equal((await visitor.get('/skills')).body.length, 6);
  for (const [path, count] of [['experience', 1], ['research', 3], ['education', 2], ['certifications', 5]]) {
    assert.equal((await visitor.get(`/${path}`)).body.length, count, path);
  }
  const settings = await visitor.get('/settings');
  assert.equal(settings.body.accentColor, '#1d4ed8');
  assert.ok(!('notificationEmail' in settings.body));
});

test('every admin route in the API description rejects visitors', async () => {
  const { paths } = await (await fetch(`${BASE}/docs-json`)).json();
  const open = ['/api/admin/auth/login', '/api/admin/auth/refresh', '/api/admin/auth/logout'];
  let checked = 0;
  for (const [path, methods] of Object.entries(paths)) {
    if (!path.startsWith('/api/admin') || open.includes(path)) continue;
    for (const method of Object.keys(methods)) {
      const url = path.replace('/api', '').replace(/\{\w+\}/g, '3f2b1c9e-1111-4111-8111-111111111111');
      const body = ['post', 'patch'].includes(method) ? {} : undefined;
      assert.equal((await visitor.request(method.toUpperCase(), url, body)).status, 401, `${method} ${path}`);
      checked++;
    }
  }
  assert.ok(checked > 40, `only ${checked} routes checked`);
});

test('public routes offer no way to change content', async () => {
  for (const method of ['POST', 'PATCH', 'DELETE']) {
    assert.equal((await visitor.request(method, '/projects', method === 'DELETE' ? undefined : {})).status, 404);
  }
});

test('session cookies are HTTP-only and strict', async () => {
  const client = new Client('203.0.113.11');
  const cookies = (await client.login()).headers.getSetCookie();
  assert.equal(cookies.length, 2);
  for (const cookie of cookies) assert.match(cookie, /HttpOnly.*SameSite=Strict/i);
});

test('login rejects wrong credentials with the same message', async () => {
  const client = new Client('203.0.113.12');
  const wrongPassword = await client.login({ ...ADMIN, password: 'nope' });
  const wrongEmail = await client.login({ email: 'nobody@example.com', password: 'nope' });
  assert.equal(wrongPassword.status, 401);
  assert.deepEqual(wrongPassword.body, wrongEmail.body);
});

test('requests from other origins are refused', async () => {
  assert.equal((await admin.patch('/admin/profile', { location: 'X' }, { Origin: 'https://evil.example' })).status, 403);
  const { headers } = await visitor.get('/profile', { Origin: 'https://evil.example' });
  assert.notEqual(headers.get('access-control-allow-origin'), 'https://evil.example');
});

test('refresh rotates tokens, tolerates a second tab, and logout ends the session', async () => {
  const client = new Client('203.0.113.13');
  await client.login();
  const original = new Map(client.cookies);
  assert.equal((await client.post('/admin/auth/refresh')).status, 204);
  assert.notEqual(client.cookies.get('portfolio_refresh'), original.get('portfolio_refresh'));

  const secondTab = new Client('203.0.113.13');
  secondTab.cookies = new Map(original);
  assert.equal((await secondTab.post('/admin/auth/refresh')).status, 204);

  const stolenAccess = new Map(client.cookies);
  assert.equal((await client.post('/admin/auth/logout')).status, 204);
  client.cookies = stolenAccess;
  assert.equal((await client.get('/admin/auth/me')).status, 401);
  assert.equal((await client.post('/admin/auth/refresh')).status, 401);
});

test('a stale refresh token revokes the whole session', async () => {
  const client = new Client('203.0.113.14');
  await client.login();
  const stale = new Map(client.cookies);
  await client.post('/admin/auth/refresh');
  await new Promise((resolve) => setTimeout(resolve, 10_500));
  const thief = new Client('203.0.113.15');
  thief.cookies = stale;
  assert.equal((await thief.post('/admin/auth/refresh')).status, 401);
  assert.equal((await client.get('/admin/auth/me')).status, 401);
});

test('project lifecycle: draft, publish, edit, gallery, delete', async () => {
  const thumbnail = await upload('PROJECT_THUMBNAIL');
  const [first, second] = [await upload('PROJECT_SCREENSHOT'), await upload('PROJECT_SCREENSHOT')];
  const created = await admin.post('/admin/projects', {
    title: 'Survey Dashboard',
    shortDescription: 'Short',
    description: 'Long',
    category: 'DATA_ANALYTICS',
    technologies: ['Power BI', 'Python', 'python'],
    githubUrl: 'https://github.com/example/repo',
    demoUrl: '',
    thumbnailId: thumbnail.id,
    images: [{ assetId: first.id, caption: 'One' }, { assetId: second.id }],
  });
  assert.equal(created.status, 201, JSON.stringify(created.body));
  const { id, slug } = created.body;
  assert.equal(slug, 'survey-dashboard');
  assert.equal(created.body.demoUrl, null);
  assert.deepEqual(created.body.technologies.map((t) => t.name), ['Power BI', 'python']);

  assert.equal((await visitor.get(`/projects/${slug}`)).status, 404, 'drafts are hidden');
  assert.equal((await visitor.get('/projects?publishState=DRAFT')).status, 400, 'visitors cannot ask for drafts');

  const callsBefore = revalidations.length;
  const published = await admin.patch(`/admin/projects/${id}`, {
    publishState: 'PUBLISHED',
    images: [{ assetId: second.id, caption: 'Now first' }],
  });
  assert.equal(published.status, 200, JSON.stringify(published.body));
  assert.equal(published.body.title, 'Survey Dashboard');
  assert.equal(published.body.technologies.length, 2, 'unsent fields are untouched');
  assert.equal(revalidations.length, callsBefore + 1);
  assert.equal(revalidations.at(-1), `Bearer ${'r'.repeat(40)}`);
  assert.equal(await fileStatus(first.url), 404, 'the removed screenshot is deleted');
  assert.equal(await fileStatus(second.url), 200);

  assert.equal((await visitor.get(`/projects/${slug}`)).body.images[0].caption, 'Now first');
  assert.equal((await visitor.get('/projects?search=SURVEY')).body.meta.total, 1);
  assert.equal((await visitor.get('/projects?category=DATA_ANALYTICS')).body.meta.total, 1);
  assert.equal((await visitor.get('/projects?technology=power-bi')).body.meta.total, 1);
  assert.equal((await visitor.get('/projects?featured=true')).body.meta.total, 2);
  assert.equal((await visitor.get('/projects?limit=1&page=2')).body.data.length, 1);

  const ids = (await admin.get('/admin/projects')).body.data.map((project) => project.id).reverse();
  assert.equal((await admin.patch('/admin/projects/reorder', { ids })).status, 204);
  assert.equal((await visitor.get('/projects')).body.data[0].slug, slug);

  assert.equal((await admin.delete(`/admin/projects/${id}`)).status, 204);
  assert.equal((await visitor.get(`/projects/${slug}`)).status, 404);
  assert.equal(await fileStatus(thumbnail.url), 404);
  assert.equal(await fileStatus(second.url), 404);
});

test('project input is validated', async () => {
  const valid = { title: 'A', shortDescription: 'B', description: 'C', category: 'RESEARCH' };
  for (const bad of [
    { githubUrl: 'javascript:alert(1)' },
    { category: 'NOPE' },
    { title: '   ' },
    { unknown: 1 },
    { slug: 'Bad Slug' },
    { thumbnailId: '3f2b1c9e-1111-4111-8111-111111111111' },
    { publishState: 'LIVE' },
  ]) {
    assert.equal((await admin.post('/admin/projects', { ...valid, ...bad })).status, 400, JSON.stringify(bad));
  }
  const duplicate = { ...valid, slug: 'tobacco-commission-market-information-system' };
  assert.equal((await admin.post('/admin/projects', duplicate)).status, 409);
  const { id } = (await admin.get('/admin/projects')).body.data[0];
  assert.equal((await admin.patch(`/admin/projects/${id}`, { title: null })).status, 400);
  assert.equal((await admin.get('/admin/projects?sort=passwordHash')).status, 400);
});

test('uploads are checked by content, purpose and size', async () => {
  const send = (...args) => admin.post('/admin/media', form(...args));
  assert.equal((await send('PROFILE_PICTURE', Buffer.from('<svg onload="alert(1)"/>'), 'x.png')).status, 400);
  assert.equal((await send('PROFILE_PICTURE', Buffer.from('<script>'), 'x.jpg')).status, 400);
  assert.equal((await send('CV', PNG, 'cv.pdf')).status, 400);
  assert.equal((await send('PROFILE_PICTURE', PDF, 'a.png')).status, 400);
  assert.equal((await send('PROFILE_PICTURE', Buffer.concat([PNG, Buffer.alloc(6 * 1024 * 1024)]), 'a.png')).status, 400);
  assert.equal((await send('CV', Buffer.concat([PDF, Buffer.alloc(11 * 1024 * 1024)]), 'a.pdf')).status, 413);
  assert.equal(await fileStatus('/api/files/..%2F.env'), 404);
});

test('profile edits, CV replacement and links appear publicly', async () => {
  const cv = await upload('CV', PDF, 'Joseph Banda CV.pdf');
  const updated = await admin.patch('/admin/profile', {
    cvId: cv.id,
    linkedinUrl: 'https://www.linkedin.com/in/example',
    whatsapp: '+265 888 000 000',
  });
  assert.equal(updated.status, 200, JSON.stringify(updated.body));
  const shown = (await visitor.get('/profile')).body;
  assert.equal(shown.cv.originalName, 'Joseph Banda CV.pdf');
  assert.equal(shown.linkedinUrl, 'https://www.linkedin.com/in/example');

  const replacement = await upload('CV', PDF, 'new.pdf');
  await admin.patch('/admin/profile', { cvId: replacement.id });
  assert.equal(await fileStatus(cv.url), 404);
  assert.equal(await fileStatus(replacement.url), 200);

  assert.equal((await admin.patch('/admin/profile', { whatsapp: '' })).body.whatsapp, null);
  assert.equal((await admin.patch('/admin/profile', { fullName: '' })).status, 400);
  assert.equal((await admin.patch('/admin/profile', { phone: 'call me' })).status, 400);
});

test('settings are validated and saved', async () => {
  assert.equal((await admin.patch('/admin/settings', { accentColor: 'red;}' })).status, 400);
  assert.equal((await admin.patch('/admin/settings', { accentColor: '#0f766e', heroText: 'Hi' })).status, 200);
  assert.equal((await visitor.get('/settings')).body.accentColor, '#0f766e');
});

test('skills and categories: create, move, reorder, delete', async () => {
  const category = (await admin.post('/admin/skill-categories', { name: 'Languages' })).body;
  const a = (await admin.post('/admin/skills', { name: 'Chichewa', categoryId: category.id })).body;
  const b = (await admin.post('/admin/skills', { name: 'English', categoryId: category.id, proficiency: 'ADVANCED' })).body;
  assert.equal(a.proficiency, null);
  assert.equal((await admin.post('/admin/skills', { name: 'English', categoryId: category.id })).status, 409);
  assert.equal((await admin.patch('/admin/skills/reorder', { ids: [b.id, a.id] })).status, 204);
  const groups = (await visitor.get('/skills')).body;
  assert.deepEqual(groups.at(-1).skills.map((s) => s.name), ['English', 'Chichewa']);
  assert.equal((await admin.patch(`/admin/skills/${a.id}`, { categoryId: groups[0].id })).status, 200);
  assert.equal((await admin.patch('/admin/skill-categories/reorder', { ids: [category.id, ...groups.slice(0, 6).map((g) => g.id)] })).status, 204);
  assert.equal((await visitor.get('/skills')).body[0].name, 'Languages');
  assert.equal((await admin.delete(`/admin/skill-categories/${category.id}`)).status, 204);
  assert.equal((await admin.delete(`/admin/skills/${a.id}`)).status, 204);
  assert.equal((await visitor.get('/skills')).body.length, 6);
});

test('experience, research, education and certifications support full editing', async () => {
  const records = {
    experience: [{ title: 'Analyst', organization: 'Org', startDate: '2027-02-01', endDate: '' }, { endDate: '2027-05-01' }],
    research: [{ title: 'Study', role: 'Assistant' }, { period: '2027' }],
    education: [{ qualification: 'MSc', institution: 'Uni', startYear: 2028 }, { endYear: 2030 }],
    certifications: [{ title: 'Cert', assetId: (await upload('CERTIFICATE', PDF, 'c.pdf')).id }, { assetId: null }],
  };
  for (const [name, [create, change]] of Object.entries(records)) {
    const created = await admin.post(`/admin/${name}`, create);
    assert.equal(created.status, 201, `${name} ${JSON.stringify(created.body)}`);
    const path = `/admin/${name}/${created.body.id}`;
    const updated = await admin.patch(path, change);
    assert.equal(updated.status, 200, `${name} ${JSON.stringify(updated.body)}`);
    const all = (await visitor.get(`/${name}`)).body;
    assert.equal(all.at(-1).id, created.body.id, 'new records go last');
    assert.equal((await admin.patch(`/admin/${name}/reorder`, { ids: all.map((r) => r.id).reverse() })).status, 204);
    assert.equal((await visitor.get(`/${name}`)).body[0].id, created.body.id);
    assert.equal((await admin.get(`/admin/${name}?search=zzz-none`)).body.meta.total, 0);
    assert.equal((await admin.delete(path)).status, 204);
    assert.equal((await admin.get(path)).status, 404);
  }
  const { id } = (await admin.get('/admin/experience')).body.data[0];
  assert.equal((await admin.patch(`/admin/experience/${id}`, { endDate: '2020-01-01' })).status, 400);
});

test('contact messages are stored, emailed and managed', async () => {
  const message = { name: 'Ada', email: 'ada@example.com', subject: 'Hello', message: 'I would like to talk.', elapsedMs: 9000 };
  const sender = new Client('203.0.113.30');
  assert.equal((await sender.post('/contact', message)).status, 202);
  assert.equal((await sender.post('/contact', { ...message, companyWebsite: 'http://spam' })).status, 202);
  assert.equal((await sender.post('/contact', { ...message, elapsedMs: 100 })).status, 400);
  assert.equal((await sender.post('/contact', { ...message, email: 'nope' })).status, 400);
  assert.equal((await sender.post('/contact', { ...message, subject: 'a\r\nBcc: x@y.z' })).status, 400);
  assert.equal((await sender.post('/contact', message)).status, 429, 'sixth attempt in an hour is blocked');

  for (let i = 0; i < 40 && !emails.length; i++) await new Promise((resolve) => setTimeout(resolve, 100));
  assert.equal(emails.length, 1);
  assert.match(emails[0], /To: josebanda2705@gmail\.com/);
  assert.match(emails[0], /Reply-To: ada@example\.com/);
  await new Promise((resolve) => setTimeout(resolve, 300));

  const inbox = (await admin.get('/admin/messages?view=unread')).body;
  assert.equal(inbox.meta.total, 1, 'spam was not stored');
  const [{ id, emailStatus }] = inbox.data;
  assert.equal(emailStatus, 'SENT');
  assert.equal((await admin.patch(`/admin/messages/${id}`, { isRead: true, isArchived: true })).status, 200);
  assert.equal((await admin.get('/admin/messages')).body.meta.total, 0);
  assert.equal((await admin.get('/admin/messages?view=archived')).body.meta.total, 1);
  assert.equal((await admin.delete(`/admin/messages/${id}`)).status, 204);
});

test('dashboard reports totals', async () => {
  const { counts, recentUpdates } = (await admin.get('/admin/dashboard')).body;
  assert.equal(counts.projects, 2);
  assert.equal(counts.featuredProjects, 2);
  assert.equal(counts.skills, 36);
  assert.ok(recentUpdates.length > 0);
});

test('changing the password signs out other devices', async () => {
  const other = new Client('203.0.113.16');
  await other.login();
  assert.equal((await admin.post('/admin/auth/change-password', { currentPassword: 'bad', newPassword: 'a-new-long-password' })).status, 400);
  assert.equal((await admin.post('/admin/auth/change-password', { currentPassword: ADMIN.password, newPassword: 'short' })).status, 400);
  assert.equal((await admin.post('/admin/auth/change-password', { currentPassword: ADMIN.password, newPassword: 'a-new-long-password' })).status, 204);
  assert.equal((await admin.get('/admin/auth/me')).status, 200);
  assert.equal((await other.get('/admin/auth/me')).status, 401);
});

test('login attempts are rate limited', async () => {
  const client = new Client('203.0.113.17');
  const statuses = [];
  for (let i = 0; i < 6; i++) statuses.push((await client.login({ ...ADMIN, password: 'guess' })).status);
  assert.deepEqual(statuses, [401, 401, 401, 401, 401, 429]);
});
