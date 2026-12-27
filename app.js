'use strict';
{
  // Ubah nombor dan pakej di sini. (Nombor juga ada dalam index.html.)
  const WHATSAPP = '60134167565';
  const PAKEJ = [
    { nama: 'Package Aqiqah', harga: 'RM1,500', masa: '1 hour', cadangan: 'Paling jimat' },
    { nama: 'Package C', harga: 'RM1,800', masa: '1 hour', cadangan: 'Ringkas dan padat' },
    { nama: 'Package B', harga: 'RM2,200', masa: '1.5 hours', cadangan: 'Cadangan kami', pilihan: true },
    { nama: 'Package A', harga: 'RM2,600', masa: '2 hours', cadangan: 'Masa paling panjang' },
  ];

  const $ = (id) => document.getElementById(id);
  const pilihan = $('pakej-pilihan');
  document.querySelector('.packs').innerHTML = PAKEJ.map((p, i) => `
    <article${p.pilihan ? ' class="best"' : ''}>
      <p class="tag">${p.cadangan}</p>
      <h3>${p.nama}</h3>
      <ul><li>${p.masa} performance</li><li>6-7 members</li><li>Full instruments</li><li>PA System included</li></ul>
      <p class="price">${p.harga}</p>
      <p>Boleh berunding</p>
      <a class="btn" href="#tempah" data-i="${i + 1}">Pilih ${p.nama}</a>
    </article>`).join('');
  for (const p of PAKEJ) pilihan.add(new Option(`${p.nama} (${p.harga})`));

  const d = new Date();
  $('tarikh').min = [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-');

  const kemasKini = () => {
    const isi = (id) => $(id).value.trim();
    const baris = [
      ['Nama', isi('nama')], ['Pakej', isi('pakej-pilihan')], ['Majlis', isi('majlis')],
      ['Tarikh', isi('tarikh').split('-').reverse().join('/')], ['Masa', isi('masa')],
      ['Lokasi', isi('lokasi')], ['Catatan', isi('catatan')],
    ].filter(([, v]) => v).map(([k, v]) => `${k}: ${v}`);
    const mesej = ['Assalamualaikum Encik Irfan, saya ingin menempah persembahan qasidah.', '', ...baris].join('\n');
    $('hantar').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mesej)}`;
  };
  $('borang').addEventListener('input', kemasKini);
  $('borang').addEventListener('submit', (e) => e.preventDefault());
  $('hantar').addEventListener('click', (e) => {
    kemasKini();
    if (!$('borang').reportValidity()) e.preventDefault();
  });
  document.querySelector('.packs').addEventListener('click', (e) => {
    const i = e.target.dataset.i;
    if (i) { pilihan.selectedIndex = i; pilihan.dispatchEvent(new Event('input', { bubbles: true })); }
  });
}
