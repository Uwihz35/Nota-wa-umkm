# NotaWA UMKM — Booking & Nota WhatsApp

Aplikasi web mobile-first untuk UMKM jasa: catat booking, buat nota, kirim ke WhatsApp, dan rekap omzet. Data tersimpan di browser (`localStorage`) dan bisa dipakai tanpa server.

## Fitur

- **Mode Demo Instan**: Servis AC, Laundry Kiloan & Satuan, Bengkel Motor / Mobil, Jasa Umum / Custom
- Profil usaha, katalog layanan, order/booking, nota instan (`INV-YYYYMMDD-XXX`)
- Kirim nota ke WhatsApp (`wa.me`), salin teks, cetak / simpan PDF
- Rekap omzet, filter status, cari order, tandai lunas, export CSV (pemisah `;` + UTF-8 BOM)

## Menjalankan

```bash
npm install
npm run dev
```

Build produksi:

```bash
npm run build
npm run preview
```

## Dokumen pemilik

- [docs/paket-jualan.md](docs/paket-jualan.md) — paket harga, copywriting, template chat
- [docs/panduan-pakai.txt](docs/panduan-pakai.txt) — panduan pakai singkat

## Catatan data

Profil, katalog, dan order hanya tersimpan di browser perangkat. Export CSV secara rutin sebagai cadangan.
