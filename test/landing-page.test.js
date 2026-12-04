const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const { spawn } = require('node:child_process');
const { once } = require('node:events');

const project = path.resolve(__dirname, '..');

async function unusedPort() {
  const listener = net.createServer();
  await new Promise((resolve, reject) => listener.once('error', reject).listen(0, '127.0.0.1', resolve));
  const port = listener.address().port;
  await new Promise(resolve => listener.close(resolve));
  return port;
}

test('landing page runs without login or admin routes', async (t) => {
  const isolated = fs.mkdtempSync(path.join(os.tmpdir(), 'santoso-landing-test-'));
  let server;
  let output = '';

  t.after(async () => {
    if (server && server.exitCode === null) {
      const exited = once(server, 'exit');
      server.kill();
      await exited;
    }
    fs.rmSync(isolated, { recursive: true, force: true });
  });

  for (const entry of ['app', 'config', 'server.js']) {
    fs.cpSync(path.join(project, entry), path.join(isolated, entry), { recursive: true });
  }
  fs.mkdirSync(path.join(isolated, 'public'), { recursive: true });
  fs.copyFileSync(path.join(project, 'public', 'index.html'), path.join(isolated, 'public', 'index.html'));

  const port = await unusedPort();
  const base = `http://127.0.0.1:${port}`;
  const env = {
    ...process.env,
    NODE_ENV: 'test',
    NODE_PATH: path.join(project, 'node_modules'),
    PORT: String(port),
  };
  delete env.SESSION_SECRET;

  server = spawn(process.execPath, ['server.js'], { cwd: isolated, env, stdio: ['ignore', 'pipe', 'pipe'] });
  server.stdout.on('data', data => { output += data; });
  server.stderr.on('data', data => { output += data; });

  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (server.exitCode !== null) throw new Error(`Server stopped: ${output}`);
    try {
      const response = await fetch(`${base}/api/health`);
      if (response.ok) {
        ready = true;
        break;
      }
    } catch (error) {
      if (!(error instanceof TypeError)) throw error;
    }
    await new Promise(resolve => setTimeout(resolve, 50));
  }
  assert.equal(ready, true, `Server not ready: ${output}`);

  const landingPage = await fetch(base);
  assert.equal(landingPage.status, 200);
  assert.match(await landingPage.text(), /Santoso Aluminium \| Pintu &amp; Jendela Aluminium/);
  assert.equal(landingPage.headers.get('set-cookie'), null);

  for (const url of ['/admin', '/admin/login', '/admin.html', '/api/admin/dashboard', '/api/auth/login', '/api/leads']) {
    const response = await fetch(`${base}${url}`, { redirect: 'manual' });
    assert.equal(response.status, 404, url);
  }

  const invalidLead = await fetch(`${base}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  });
  assert.equal(invalidLead.status, 400);

  const lead = await fetch(`${base}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Pelanggan',
      whatsapp: '08123456789',
      projectType: 'Jendela aluminium',
      notes: '',
    }),
  });
  assert.equal(lead.status, 201);
  assert.equal((await lead.json()).success, true);
});
