const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const project = path.resolve(__dirname, '..');

test('Vercel exports Express without opening a local listener or SQLite database', () => {
  const vercelConfig = JSON.parse(fs.readFileSync(path.join(project, 'vercel.json'), 'utf8'));
  assert.equal(vercelConfig.$schema, 'https://openapi.vercel.sh/vercel.json');

  const script = `
    const assert = require('node:assert/strict');
    const express = require('express');
    const { once } = require('node:events');
    const originalListen = express.application.listen;
    let listenCalls = 0;
    express.application.listen = function (...args) {
      listenCalls++;
      return originalListen.apply(this, args);
    };

    const app = require('./server');
    if (typeof app !== 'function') throw new Error('Express app was not exported.');
    if (listenCalls !== 0) throw new Error('Server started listening in Vercel.');
    if (require('./config/db') !== null) throw new Error('SQLite should be disabled in Vercel.');

    (async () => {
      const server = app.listen(0, '127.0.0.1');
      await once(server, 'listening');
      const base = 'http://127.0.0.1:' + server.address().port;

      try {
        const health = await fetch(base + '/api/health');
        assert.equal(health.status, 200);

        const lead = await fetch(base + '/api/leads', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: 'Test',
            whatsapp: '08123456789',
            projectType: 'Jendela aluminium',
            notes: '',
          }),
        });
        assert.equal(lead.status, 503);

        const asset = await fetch(base + '/assets/logo/santoso-favicon.png');
        assert.equal(asset.status, 200);
      } finally {
        await new Promise((resolve, reject) => {
          server.close(error => error ? reject(error) : resolve());
        });
      }
    })().catch(error => {
      console.error(error);
      process.exitCode = 1;
    });
  `;

  execFileSync(process.execPath, ['-e', script], {
    cwd: project,
    env: { ...process.env, VERCEL: '1' },
    stdio: 'pipe',
    timeout: 10000,
  });
});
