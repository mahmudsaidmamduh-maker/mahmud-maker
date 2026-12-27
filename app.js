'use strict';
{
  // Ubah nombor dan pakej di sini. (Nombor juga ada dalam index.html.)
  const WHATSAPP = '60134167565';
  const PAKEJ = [
    { nama: 'Package A', harga: 'RM2,600', masa: '2 hours', minit: 120, sesuai: 'Maulid dan haflah qasidah',
      sebab: 'Masa yang cukup untuk bacaan kitab maulid, burdah dan qasidah penuh.' },
    { nama: 'Package B', harga: 'RM2,200', masa: '1.5 hours', minit: 90, sesuai: 'Walimatulurus dan resepsi',
      sebab: 'Mengiringi ketibaan tetamu, perarakan pengantin dan santapan.' },
    { nama: 'Package C', harga: 'RM1,800', masa: '1 hour', minit: 60, sesuai: 'Majlis rasmi dan korporat',
      sebab: 'Satu slot persembahan yang mudah dimuatkan dalam atur cara majlis.' },
    { nama: 'Package Aqiqah', harga: 'RM1,500', masa: '1 hour', minit: 60, sesuai: 'Aqiqah dan cukur jambul',
      sebab: 'Selawat dan marhaban bersama keluarga untuk meraikan cahaya mata.' },
  ];

  const $ = (id) => document.getElementById(id);
  const pilihan = $('pakej-pilihan');
  document.querySelector('.packs').innerHTML = PAKEJ.map((p, i) => `
    <article>
      <div class="top">
        <h3>${p.nama}</h3>
        <p class="price">${p.harga}</p>
        <p>${p.masa} performance</p>
        <div class="bar"><i style="width:${p.minit / 1.2}%"></i></div>
      </div>
      <div class="fit">
        <p>Dicadangkan untuk</p>
        <h4>${p.sesuai}</h4>
        <p>${p.sebab}</p>
        <a class="btn" href="#tempah" data-i="${i + 1}">Pilih ${p.nama}</a>
      </div>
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
