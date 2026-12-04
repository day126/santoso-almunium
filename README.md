# Santoso Aluminium Landing Page

Landing page Santoso Aluminium dengan formulir permintaan informasi produk.

## Menjalankan lokal

```powershell
npm install
npm start
```

Buka `http://localhost:3000`.

Formulir kontak membuka WhatsApp dengan pesan permintaan yang sudah terisi.
Klien tetap perlu menekan tombol **Kirim** di WhatsApp. Permintaan juga
disimpan oleh `POST /api/leads` ke database SQLite lokal (`data/santoso.db`).
Tidak ada halaman login atau dashboard admin.

## API

- `GET /api/health`
- `POST /api/leads`
