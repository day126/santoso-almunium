const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const project = path.resolve(__dirname, '..');
const publicDir = path.join(project, 'public');

test('project case galleries reference existing portfolio images', () => {
  const detailPage = fs.readFileSync(path.join(publicDir, 'studi-kasus.html'), 'utf8');
  const imagePaths = Array.from(detailPage.matchAll(/\{ src: '([^']+)'/g), match => match[1]);

  assert.equal(imagePaths.length, 12);
  assert.match(detailPage, /project\.images\.map/);
  assert.match(detailPage, /related-projects/);

  for (const imagePath of imagePaths) {
    assert.ok(imagePath.startsWith('/assets/'), `Unexpected image path: ${imagePath}`);
    assert.ok(fs.existsSync(path.join(publicDir, imagePath.slice(1))), `Missing image: ${imagePath}`);
  }
});

test('landing page branding and mobile navigation assets are wired', () => {
  const landingPage = fs.readFileSync(path.join(publicDir, 'index.html'), 'utf8');
  const stylesheetPath = path.join(publicDir, 'css', 'site.css');

  assert.match(landingPage, /href="\/css\/site\.css"/);
  assert.match(landingPage, /santoso-favicon\.png/);
  assert.match(landingPage, /mobile-nav-toggle/);
  assert.doesNotMatch(landingPage, /Company profile PT\.WIGULI/);
  assert.ok(fs.existsSync(stylesheetPath));
  assert.ok(fs.existsSync(path.join(publicDir, 'assets', 'logo', 'santoso-icon-transparent.png')));
  assert.ok(fs.existsSync(path.join(publicDir, 'assets', 'logo', 'santoso-wordmark-transparent.png')));
});
