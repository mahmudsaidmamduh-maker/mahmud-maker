# mahmud-maker

Laman web untuk harga, tempahan dan rekod persembahan qasidah.

- **Laman awam (`/`)**: pakej, harga dan borang tempahan. Selepas dihantar, pelanggan boleh teruskan ke WhatsApp.
- **Admin (`/admin`)**: urus tempahan, bayaran, baki, pakej, harga dan tetapan.

## Jalankan

Perlukan [Node.js](https://nodejs.org) 22.13 atau lebih baharu. Tiada pakej lain perlu dipasang.

```sh
ADMIN_PASSWORD='kata-laluan-anda' npm start
```

Windows PowerShell:

```powershell
$env:ADMIN_PASSWORD='kata-laluan-anda'; npm start
```

Buka http://localhost:3000. Di `/admin`, isi **Tetapan** (nama kumpulan, nombor WhatsApp) dan **Pakej dan harga**.

## Tetapan pelayan

| Pemboleh ubah | Kegunaan |
| --- | --- |
| `ADMIN_PASSWORD` | Wajib, sekurang-kurangnya 10 aksara |
| `PORT` | Port pelayan (asal: 3000) |
| `DB_FILE` | Lokasi pangkalan data (asal: `data/qasidah.db`) |
| `SECURE_COOKIE` | Set `1` apabila laman menggunakan HTTPS |
| `TRUST_PROXY` | Set `1` hanya jika pelayan berada di belakang satu proksi pengehosan |

Pengehosan mesti menyokong Node.js dan **storan kekal** (persistent disk/volume), jika tidak rekod akan hilang apabila pelayan dimulakan semula. GitHub Pages tidak sesuai. Buat salinan folder `data/` secara berkala semasa pelayan dihentikan.

## Ujian

```sh
npm test
```
