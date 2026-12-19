// ================================================================
// LIRIK — satu-satunya fail yang perlu ditukar untuk video baharu
// ================================================================
// Setiap baris (cue):
//   s, e   : masa mula & tamat baris dipaparkan (saat dalam video)
//   ar     : perkataan Arab -> ["perkataan", saat_dinyanyikan, 1 jika kata kunci (emas)]
//   again  : (pilihan) frasa diulang -> [[indeks_perkataan, saat], ...]
//   rm     : baris rumi (kosongkan "" jika tidak mahu)
//   ms     : terjemahan Melayu; *perkataan* = warna emas ("" jika tidak mahu)
// Tip: jalankan ./buat-video.sh untuk dapatkan masa setiap perkataan
//      dalam work/transkrip.txt, kemudian salin masanya ke sini.
window.LIRIK = [
  { s: 0.0, e: 3.2, ar: [["عَلَيْهِ", 0.0], ["صَلَاةُ", 0.08], ["اللهِ", 0.16, 1], ["تَسْلِيمُ", 0.3], ["رَحْمَانِ", 0.9, 1]],
    rm: "ʿAlaihi ṣalātullāhi taslīmu Raḥmāni",
    ms: "Ke atas Baginda *ﷺ* limpahan rahmah daripada *Allah* dan kesejahteraan daripada Tuhan Yang *Maha Pengasih*" },
  { s: 3.2, e: 14.2, ar: [["وَمِنْ", 3.4], ["بَعْدِهِ", 4.8], ["يَغْشَاكَ", 6.8], ["مَا", 11.0], ["قُلْتُ", 11.6], ["مُشْفِقًا", 12.7, 1]],
    rm: "Wa min baʿdihi yaghshāka mā qultu mushfiqā",
    ms: "Dan selepas itu, semoga ia *sentiasa menyelubungimu* selama aku mengucapkannya dalam keadaan *bimbang*" },
  // sung at 14.4 / 17.9, then repeated around 23–27 (re-pops)
  { s: 14.3, e: 31.9, ar: [["سَأَلْتُكَ", 14.4], ["بِالْمُخْتَارِ", 17.9, 1]], again: [[0, 23.4], [1, 25.3]],
    rm: "Saʾaltuka bil-Mukhtāri…",
    ms: "Aku memohon kepada-Mu dengan keberkatan *al-Mukhtar* (Nabi yang Terpilih *ﷺ*)…" },
  { s: 32.0, e: 39.6, ar: [["سَأَلْتُكَ", 32.2], ["بِالْمُخْتَارِ", 33.6, 1], ["عَفْوًا", 35.2, 1], ["عَنِ", 36.8], ["الْجَانِي", 37.5]],
    rm: "Saʾaltuka bil-Mukhtāri ʿafwan ʿanil-jānī",
    ms: "Aku memohon dengan keberkatan *al-Mukhtar ﷺ*, *keampunan* bagi pelaku dosa ini" },
  { s: 39.7, e: 45.3, ar: [["لَا", 39.8], ["إِلٰهَ", 40.5], ["إِلَّا", 42.3], ["اللهُ", 43.9, 1]], rm: "Lā ilāha illallāh", ms: "Tiada Tuhan melainkan *Allah*" },
  { s: 45.4, e: 50.4, ar: [["لَا", 45.5], ["إِلٰهَ", 46.2], ["إِلَّا", 47.9], ["اللهُ", 49.2, 1]], rm: "Lā ilāha illallāh", ms: "Tiada Tuhan melainkan *Allah*" },
  { s: 50.5, e: 61.0, ar: [["مُحَمَّدٌ", 50.6, 1], ["رَسُولُ", 53.8], ["اللهِ", 54.6, 1]], rm: "Muḥammadur Rasūlullāh", ms: "Nabi *Muhammad ﷺ* pesuruh *Allah*" },
  { s: 61.1, e: 73.2, ar: [["لَا", 61.2], ["إِلٰهَ", 62.5], ["إِلَّا", 63.9], ["اللهُ", 65.2, 1]], again: [[0, 66.1], [1, 67.6], [2, 68.9], [3, 70.5]], rm: "Lā ilāha illallāh", ms: "Tiada Tuhan melainkan *Allah*" },
  { s: 73.3, e: 83.4, ar: [["مُحَمَّدٌ", 73.4, 1], ["رَسُولُ", 74.8], ["اللهِ", 76.2, 1]], rm: "Muḥammadur Rasūlullāh", ms: "Nabi *Muhammad ﷺ* pesuruh *Allah*" },
];
