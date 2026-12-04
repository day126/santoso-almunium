const db = require('../../config/db');

function getHealth(req, res) {
  res.json({
    status: 'ok',
    message: 'Santoso Aluminium API is running',
    timestamp: new Date().toISOString(),
  });
}

function createLead(req, res) {
  const { name, whatsapp, projectType, notes } = req.body || {};

  if (!name || !whatsapp || !projectType) {
    return res.status(400).json({
      success: false,
      message: 'Nama, WhatsApp, dan jenis kebutuhan wajib diisi.',
    });
  }

  if (!db) {
    return res.status(503).json({
      success: false,
      message: 'Penyimpanan formulir belum dikonfigurasi untuk deployment ini.',
    });
  }

  const insert = db.prepare(`
    INSERT INTO leads (name, whatsapp, project_type, notes, created_at)
    VALUES (?, ?, ?, ?, datetime('now'))
  `);

  const result = insert.run(
    String(name).trim(),
    String(whatsapp).trim(),
    String(projectType).trim(),
    String(notes || '').trim()
  );

  return res.status(201).json({
    success: true,
    message: 'Permintaan estimasi Anda berhasil dikirim.',
    id: result.lastInsertRowid,
  });
}

module.exports = {
  getHealth,
  createLead,
};
