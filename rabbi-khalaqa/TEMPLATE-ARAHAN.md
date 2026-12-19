# Templat Arahan — Video Lirik Qasidah / Nasyid (9:16)

Salin arahan di bawah, isi bahagian `[ ... ]`, dan hantar kepada Claude.
Padam baris yang tidak berkenaan.

---

Guna template `firqah-video` (HyperFrames) yang sedia ada. Edit video ini dalam
format menegak 1080x1920 (9:16). **Jangan tambah background baharu** — guna video asal.

BAHAN (dalam Google Drive):
- Folder: [pautan folder Google Drive]
- Video: [nama fail video, contoh VID-2026xxxx.mp4]
- Lirik: [nama fail / gambar lirik, atau tampal teks lirik di sini]
- Logo: [nama fail logo — kosongkan jika guna logo Al-Ahmadi sedia ada]

LANGKAH:
1. Transkripsi audio ([Arab / Melayu]) supaya masa lirik selari dengan lagu.
   Rujuk lirik yang diberi untuk ejaan yang betul.
2. Buang bahagian yang mengganggu dalam frame: [contoh: kain putih di atas /
   tiada]. Crop video supaya tidak nampak.
3. Letak lirik **di tengah** skrin, setiap perkataan muncul (pop) semasa dinyanyikan:
   - Baris 1: tulisan Arab berbaris (huruf tebal putih, outline gelap)
   - Baris 2: rumi [ya / tidak]
   - Baris 3: terjemahan Melayu [ya / tidak]
   - Kata kunci warna emas: [contoh: Allah, Muhammad ﷺ, al-Mukhtar]
4. Bila frasa diulang, lirik yang sama muncul semula mengikut nyanyian.
5. Logo di penjuru kiri atas sepanjang video.
6. Audio asal dikekalkan, loudness sekitar -16 LUFS. Tiada muzik / sound effect tambahan.
7. [Tambahan, jika mahu: intro tajuk 2–3 saat / end card "Tempah Sekarang" / lain-lain]

Jangan render akhir dahulu. Tunjukkan preview untuk disemak. Saya akan beritahu
saat yang lirik tidak selari (contoh: "saat ke-17 lirik tak sama").

---

## Untuk rujukan teknikal (cara template berfungsi)

| Fail | Fungsi |
|---|---|
| `buat-video.sh` | Sediakan video baharu: crop 9:16, buang bahagian atas, logo, durasi, transkripsi |
| `lirik.js` | **Satu-satunya fail lirik** — tukar ini untuk setiap video baharu |
| `index.html` | Reka letak & animasi (lirik di tengah, logo kiri atas) — biasanya tidak perlu diubah |
| `tools/transkrip.py` | Masa setiap perkataan -> `work/transkrip.txt` |

Aliran kerja:

```bash
cd firqah-video
./buat-video.sh <video.mp4> [logo.png] [potong_atas_%] [ar|ms] ["lirik rujukan"]
#   isi lirik.js guna masa dari work/transkrip.txt
npx hyperframes snapshot --at 5,15,30                  # semak gambar
npx hyperframes render -q draft -o work/preview.mp4    # preview
npx hyperframes render -o renders/akhir.mp4            # render akhir
```

Format satu baris dalam `lirik.js`:

```js
{ s: 14.3, e: 31.9,                                   // masa baris dipapar (saat)
  ar: [["سَأَلْتُكَ", 14.4], ["بِالْمُخْتَارِ", 17.9, 1]],  // [perkataan, saat dinyanyi, 1 = emas]
  again: [[0, 23.4], [1, 25.3]],                      // (pilihan) frasa diulang
  rm: "Saʾaltuka bil-Mukhtāri…",                      // rumi ("" = tiada)
  ms: "Aku memohon dengan keberkatan *al-Mukhtar*" }, // Melayu, *emas* ("" = tiada)
```
