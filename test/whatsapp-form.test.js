const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const script = fs.readFileSync(path.join(__dirname, '..', 'public', 'js', 'app.js'), 'utf8');

function setupForm(fields) {
  const handlers = {};
  const alerts = [];
  const opened = [];
  const classes = new Set(['hidden']);
  const banner = {
    classList: {
      add: (...names) => names.forEach(name => classes.add(name)),
      remove: (...names) => names.forEach(name => classes.delete(name)),
    },
    textContent: '',
  };
  const submitBtn = { innerHTML: 'Kirim', textContent: '', disabled: false };
  const projectTypeField = {
    selectedOptions: fields.projectType
      ? [{ textContent: fields.projectTypeLabel || fields.projectType }]
      : [],
  };
  const form = {
    elements: { namedItem: () => projectTypeField },
    addEventListener: (name, handler) => { handlers[name] = handler; },
    reset() { this.wasReset = true; },
  };
  const document = {
    addEventListener: (_name, handler) => handler(),
    getElementById: id => ({
      'rab-form': form,
      'form-success-banner': banner,
      'submit-btn': submitBtn,
    })[id] || null,
  };
  const context = {
    document,
    FormData: class {
      get(name) { return fields[name] || ''; }
    },
    window: {
      alert: message => alerts.push(message),
      open: (url, target) => {
        opened.push({ url, target });
        return {};
      },
    },
    fetch: async () => ({
      status: 201,
      json: async () => ({ success: true, message: 'Berhasil' }),
    }),
    console,
  };

  vm.runInNewContext(script, context);
  return { handlers, alerts, opened, banner, form };
}

test('form opens WhatsApp with a formatted request and submits its lead', async () => {
  const state = setupForm({
    name: 'Ayu',
    whatsapp: '081234567890',
    projectType: 'sun-room',
    projectTypeLabel: 'Sun room',
    notes: 'Lokasi Pekalongan',
  });
  let prevented = false;

  await state.handlers.submit({ preventDefault: () => { prevented = true; } });

  assert.equal(prevented, true);
  assert.equal(state.opened.length, 1);
  assert.equal(state.opened[0].target, '_blank');
  const url = new URL(state.opened[0].url);
  assert.equal(url.origin, 'https://wa.me');
  assert.equal(url.pathname, '/62895377124889');
  assert.match(url.searchParams.get('text'), /\*Nama:\* Ayu/);
  assert.match(url.searchParams.get('text'), /\*WA Klien:\* 081234567890/);
  assert.match(url.searchParams.get('text'), /\*Jenis:\* Sun room/);
  assert.match(url.searchParams.get('text'), /\*Catatan:\* Lokasi Pekalongan/);
  assert.equal(state.form.wasReset, true);
  assert.match(state.banner.textContent, /Tekan Kirim di WhatsApp/);
});

test('form validates required values before opening WhatsApp', async () => {
  const state = setupForm({});

  await state.handlers.submit({ preventDefault() {} });

  assert.equal(state.form.noValidate, true);
  assert.equal(state.alerts.length, 1);
  assert.equal(state.opened.length, 0);
  assert.equal(state.form.wasReset, undefined);
});
