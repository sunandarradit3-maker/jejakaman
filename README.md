# JejakAman

Prototipe statis portal bantuan investigasi digital yang berfokus pada:

- intake dan triase laporan kasus;
- pencatatan barang bukti digital;
- penghitungan hash SHA-256 file secara lokal;
- timeline dan status penanganan;
- generator pencarian OSINT dari sumber publik;
- ekspor laporan ke JSON.

## Menjalankan lokal

```bash
python3 -m http.server 8080
```

Buka `http://localhost:8080`.

## Batasan penting

Ini adalah demo frontend. Data disimpan di `localStorage`, tidak memiliki autentikasi sungguhan, database, enkripsi server, audit log immutable, atau integrasi resmi dengan kepolisian. Jangan gunakan untuk data kasus nyata sebelum backend dan kontrol keamanan produksi dibangun serta ditinjau secara hukum.
