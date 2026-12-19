// ================================================================
// LIRIK — Rabbī Khalaqa Ṭāhā min Nūr
// ================================================================
// Setiap baris (cue):
//   s, e   : masa mula & tamat baris dipaparkan (saat dalam video)
//   ar     : perkataan Arab -> ["perkataan", saat_dinyanyikan, 1 jika kata kunci (emas)]
//   again  : (pilihan) frasa diulang -> [[indeks_perkataan, saat], ...]
//   rm     : baris rumi (kosongkan "" jika tidak mahu)
//   ms     : terjemahan Melayu; *perkataan* = warna emas ("" jika tidak mahu)
// Masa diambil dari work/transkrip-medium.txt.

const A = ["رَبِّي", "خَلَقَ", "طٰهَ", "مِنْ", "نُورٍ"];
const A_RM = "Rabbī khalaqa Ṭāhā min nūr";
const A_MS = "Tuhanku menciptakan *Taha* (Nabi Muhammad *ﷺ*) daripada *cahaya*";
const B_RM = "Fīhi-ḥtirām";
const B_MS = "Padanya penuh *kemuliaan*";
const C_RM = "Nādāhu aqbil yā Mukhtār";
const C_MS = "Allah menyerunya: Marilah wahai *al-Mukhtar* (Nabi yang Terpilih)";
const D_RM = "Anta-l-amīn, anta-l-amīn";
const D_MS = "Engkaulah yang *amanah*, engkaulah yang *amanah*";
const E_RM = "Lammā-rtaqā al-baita-l-maʿmūr";
const E_MS = "Tatkala Baginda naik ke *Baitul Makmur*";
const F_RM = "Ṣallā imām, ṣallā imām";
const F_MS = "Baginda solat sebagai *imam*, solat sebagai *imam*";

const a = (t) => [[A[0], t[0], 1], [A[1], t[1]], [A[2], t[2], 1], [A[3], t[3]], [A[4], t[4], 1]];
const b = (t) => [["فِيهِ", t[0]], ["احْتِرَامْ", t[1], 1]];
const c = (t) => [["نَادَاهُ", t[0]], ["أَقْبِلْ", t[1]], ["يَا", t[2]], ["مُخْتَارْ", t[3], 1]];
const d = (t) => [["أَنْتَ", t[0]], ["الْأَمِينْ", t[1], 1], ["أَنْتَ", t[2]], ["الْأَمِينْ", t[3], 1]];
const e = (t) => [["لَمَّا", t[0]], ["ارْتَقَى", t[1]], ["الْبَيْتَ", t[2], 1], ["الْمَعْمُورْ", t[3], 1]];
const f = (t) => [["صَلَّى", t[0]], ["إِمَامْ", t[1], 1], ["صَلَّى", t[2]], ["إِمَامْ", t[3], 1]];

window.LIRIK = [
  // ---- Rangkap 1: Rabbī khalaqa (×2) ----
  { s: 3.8, e: 11.9, ar: a([4.0, 5.4, 6.8, 8.6, 9.0]), rm: A_RM, ms: A_MS },
  { s: 12.0, e: 22.1, ar: b([12.1, 13.6]), again: [[0, 17.3], [1, 18.4]], rm: B_RM, ms: B_MS },
  { s: 22.2, e: 32.2, ar: a([22.3, 24.2, 27.6, 29.1, 29.8]), rm: A_RM, ms: A_MS },
  { s: 32.3, e: 42.2, ar: b([32.4, 33.5]), again: [[0, 37.6], [1, 38.3]], rm: B_RM, ms: B_MS },

  // ---- Nādāhu aqbil ----
  { s: 42.3, e: 51.9, ar: c([42.4, 44.1, 47.7, 48.7]), rm: C_RM, ms: C_MS },
  { s: 52.0, e: 61.0, ar: d([52.1, 53.3, 56.6, 58.0]), rm: D_RM, ms: D_MS },

  // ---- Lammā-rtaqā (×2) ----
  { s: 61.1, e: 71.5, ar: e([61.2, 63.2, 66.7, 68.1]), rm: E_RM, ms: E_MS },
  { s: 71.6, e: 80.9, ar: f([71.7, 73.6, 76.6, 78.5]), rm: F_RM, ms: F_MS },
  { s: 81.0, e: 91.6, ar: e([81.1, 83.1, 86.9, 88.4]), rm: E_RM, ms: E_MS },
  { s: 91.7, e: 105.8, ar: f([91.8, 93.6, 97.0, 99.3]), rm: F_RM, ms: F_MS },

  // ---- Wa qad danā ----
  { s: 105.9, e: 112.0, ar: [["وَقَدْ", 106.0], ["دَنَا", 106.7, 1], ["مِنْ", 107.4], ["رَبِّهِ", 108.0, 1]],
    rm: "Wa qad danā min Rabbihi", ms: "Dan Baginda telah *dekat* dengan *Tuhannya*" },
  { s: 112.1, e: 123.4, ar: [["الْبَاهِي", 112.1, 1], ["الْجَلِيلْ", 113.4, 1]], again: [[0, 118.6], [1, 119.9]],
    rm: "Al-bāhil-jalīl", ms: "Yang *bercahaya* lagi *mulia*" },

  // ---- Ulangan: Rabbī khalaqa + Nādāhu ----
  { s: 123.5, e: 132.1, ar: a([124.4, 125.8, 127.2, 128.5, 129.3]), rm: A_RM, ms: A_MS },
  { s: 132.2, e: 142.0, ar: b([132.3, 133.9]), again: [[0, 137.4], [1, 138.6]], rm: B_RM, ms: B_MS },
  { s: 142.1, e: 152.5, ar: c([142.1, 143.2, 147.1, 147.9]), rm: C_RM, ms: C_MS },
  { s: 152.6, e: 161.9, ar: d([152.7, 154.3, 157.4, 159.6]), rm: D_RM, ms: D_MS },
];

// Video baharu (VID 381393, hitam-putih) bermula 1.09 s lebih awal daripada rakaman asal
// yang digunakan untuk transkripsi -> anjak semua masa. Tukar ke 0 jika guna rakaman asal.
const OFFSET = 1.09;
window.LIRIK.forEach((c) => {
  c.s += OFFSET; c.e += OFFSET;
  c.ar.forEach((w) => (w[1] += OFFSET));
  if (c.again) c.again.forEach((g) => (g[1] += OFFSET));
});
