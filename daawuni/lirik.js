// ================================================================
// LIRIK — Daʿūnī Daʿūnī (bermula dari 0:46 video asal)
// ================================================================
// Setiap baris (cue):
//   s, e   : masa mula & tamat baris dipaparkan (saat dalam video)
//   ar     : perkataan Arab -> ["perkataan", saat_dinyanyikan, 1 jika kata kunci (emas)]
//   again  : (pilihan) frasa diulang -> [[indeks_perkataan, saat], ...]
//   rm     : baris rumi (kosongkan "" jika tidak mahu)
//   ms     : terjemahan Melayu; *perkataan* = warna emas ("" jika tidak mahu)
// Masa diambil dari transkripsi work/ (whisper medium, setiap bahagian).

window.LIRIK = [
  // ---- Taʿallam bukāya (×2) ----
  { s: 0.0, e: 20.5,
    ar: [["تَعَلَّمْ", 0.05], ["بُكَايَ", 1.9, 1], ["وَنُحْ", 4.6], ["يَا", 6.8], ["حَمَامُ", 7.6, 1]],
    again: [[0, 11.2], [1, 12.6], [2, 15.4], [3, 17.6], [4, 18.3]],
    rm: "Taʿallam bukāya wa nuḥ yā ḥamām",
    ms: "Pelajarilah tangisanku dan merataplah, wahai *merpati*" },
  { s: 20.6, e: 33.0,
    ar: [["وَخُذْ", 20.8], ["مِنْ", 21.6], ["شُجُونِي", 23.4], ["دُرُوسَ", 26.0], ["الْغَرَامْ", 28.7, 1]],
    rm: "Wa khudh min shujūnī durūsa-l-gharām",
    ms: "Dan ambillah daripada dukaku pelajaran *cinta*" },

  // ---- Daʿūnī daʿūnī (×2) ----
  { s: 42.0, e: 62.5,
    ar: [["دَعُونِي", 42.4], ["دَعُونِي", 44.4], ["أُنَاجِي", 47.2], ["حَبِيبِي", 49.6, 1]],
    again: [[0, 52.4], [1, 54.9], [2, 57.8], [3, 60.0]],
    rm: "Daʿūnī daʿūnī unājī ḥabībī",
    ms: "Biarkan aku, biarkan aku bermunajat kepada *kekasihku*" },
  { s: 62.6, e: 84.3,
    ar: [["وَلَا", 62.9], ["تَعْذِلُونِي", 63.6], ["فَعَذْلِي", 67.8], ["حَرَامْ", 70.5, 1]],
    again: [[0, 73.0], [1, 75.2], [2, 78.2], [3, 81.1]],
    rm: "Wa lā taʿdhilūnī fa ʿadhlī ḥarām",
    ms: "Jangan kalian cela aku, kerana mencelaku itu *haram*" },
];
