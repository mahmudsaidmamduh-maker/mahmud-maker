import { $, el, api, rm, tarikh, waLink, butiran } from './common.js';

const STATUS = { baru: 'Baru', disahkan: 'Disahkan', selesai: 'Selesai', batal: 'Batal' };
const toSen = (v) => (v === '' ? null : Math.round(Number(v) * 100));
const toRm = (sen) => (sen == null ? '' : String(sen / 100));
let data;

function showLogin() {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  $('#panel').hidden = true;
  $('#login').hidden = false;
  $('#login input').focus();
}

async function load() {
  try {
    data = await api('GET', '/api/admin/data');
  } catch (e) {
    if (e.status === 401) return showLogin();
    $('#panel').hidden = false;
    $('#page-error').textContent = e.message;
    return;
  }
  $('#page-error').textContent = '';
  $('#login').hidden = true;
  $('#panel').hidden = false;
  render();
}

function render() {
  const { bookings, packages } = data;
  const live = bookings.filter((b) => b.status === 'disahkan' || b.status === 'selesai');
  const sum = (list, f) => list.reduce((n, b) => n + f(b), 0);
  const totals = [
    ['Tempahan baru', bookings.filter((b) => b.status === 'baru').length],
    ['Majlis akan datang', bookings.filter((b) => b.status === 'disahkan' && b.event_date >= data.today).length],
    ['Sudah dibayar', rm(sum(live, (b) => b.paid))],
    ['Baki belum terima', rm(sum(live, (b) => Math.max(0, (b.price ?? 0) - b.paid)))],
  ];
  $('#totals').replaceChildren(...totals.map(([k, v]) => el('div', {}, el('dt', { textContent: k }), el('dd', { textContent: v }))));

  const filter = $('#filter').value;
  const shown = bookings.filter((b) => !filter || b.status === filter || (filter === 'aktif' && ['baru', 'disahkan'].includes(b.status)));
  $('#bookings').replaceChildren(...(shown.length ? shown.map(bookingRow) : [el('p', { className: 'empty', textContent: 'Tiada tempahan di sini.' })]));

  $('#packages').replaceChildren(...(packages.length ? packages.map((p) => el('article', {},
    el('div', {}, el('h3', { textContent: p.name + (p.active ? '' : ' (disembunyikan)') }), butiran(p.description)),
    el('strong', { className: p.price == null ? 'price ask' : 'price', textContent: p.price == null ? 'Belum ada harga' : rm(p.price) }),
    el('button', { className: 'btn outline', textContent: 'Ubah', ariaLabel: `Ubah ${p.name}`, onclick: () => openDialog('package', p) }),
  )) : [el('p', { className: 'empty', textContent: 'Belum ada pakej.' })]));
  $('#package-names').replaceChildren(...packages.map((p) => el('option', { value: p.name })));
}

function bookingRow(b) {
  const clash = b.status !== 'batal' && data.bookings.some((o) => o.id !== b.id && o.event_date === b.event_date && o.status === 'disahkan');
  const due = b.price == null ? null : b.price - b.paid;
  const wa = waLink(b.phone, `Assalamualaikum ${b.name}, berkenaan tempahan qasidah pada ${tarikh(b.event_date)}.`);
  return el('article', { className: 'booking' },
    el('div', { className: 'when' }, el('strong', { textContent: tarikh(b.event_date) }), el('span', { textContent: b.event_time || 'Masa belum diisi' })),
    el('div', {},
      el('h3', {}, b.name + ' ', el('span', { className: `status ${b.status}`, textContent: STATUS[b.status] })),
      el('p', { textContent: [b.event_type, b.package_name].filter(Boolean).join(' · ') }),
      el('p', { textContent: b.location }),
      b.notes ? el('p', { className: 'note', textContent: b.notes }) : null,
      clash ? el('p', { className: 'error', textContent: 'Ada tempahan lain yang disahkan pada tarikh ini.' }) : null),
    el('div', { className: 'money' },
      el('strong', { textContent: b.price == null ? 'Belum ada harga' : rm(b.price) }),
      el('span', { textContent: due == null ? `Dibayar ${rm(b.paid)}` : due > 0 ? `Baki ${rm(due)}` : 'Bayaran penuh' })),
    el('div', { className: 'actions' },
      el('a', { className: 'btn outline', href: wa, target: '_blank', rel: 'noopener', textContent: 'WhatsApp', ariaLabel: `WhatsApp ${b.name}` }),
      el('button', { className: 'btn outline', textContent: 'Ubah', ariaLabel: `Ubah tempahan ${b.name}`, onclick: () => openDialog('booking', b) })));
}

const editing = {};
function openDialog(kind, item) {
  const dialog = $(`#${kind}-dialog`);
  const form = $('form', dialog);
  editing[kind] = item?.id;
  form.reset();
  $('.error', form).textContent = '';
  $('[data-delete]', form).hidden = !item;
  for (const input of form.elements) {
    if (!input.name) continue;
    if (input.type === 'checkbox') input.checked = item ? Boolean(item[input.name]) : true;
    else if (item) input.value = ['price', 'paid'].includes(input.name) ? toRm(item[input.name]) : item[input.name];
  }
  dialog.showModal();
}

for (const kind of ['booking', 'package']) {
  const dialog = $(`#${kind}-dialog`);
  const form = $('form', dialog);
  const url = () => `/api/admin/${kind}s${editing[kind] ? '/' + editing[kind] : ''}`;
  const run = async (method, body) => {
    const buttons = form.querySelectorAll('button');
    buttons.forEach((b) => { b.disabled = true; });
    try {
      await api(method, url(), body);
      dialog.close();
      await load();
    } catch (e) {
      if (e.status === 401) showLogin();
      else $('.error', form).textContent = e.message;
    } finally {
      buttons.forEach((b) => { b.disabled = false; });
    }
  };
  form.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const body = Object.fromEntries(new FormData(form));
    body.price = toSen(body.price);
    if (kind === 'booking') body.paid = toSen(body.paid) ?? 0;
    else body.active = form.elements.active.checked;
    run(editing[kind] ? 'PUT' : 'POST', body);
  });
  $('[data-close]', form).onclick = () => dialog.close();
  $('[data-delete]', form).onclick = () => { if (confirm('Padam rekod ini? Ia tidak boleh dikembalikan.')) run('DELETE'); };
  $(`#add-${kind}`).onclick = () => openDialog(kind);
}

function showTab(name) {
  for (const b of document.querySelectorAll('[data-tab]')) {
    b.toggleAttribute('aria-current', b.dataset.tab === name);
    $(`#tab-${b.dataset.tab}`).hidden = b.dataset.tab !== name;
  }
  if (name === 'settings' && data) {
    for (const [k, v] of Object.entries(data.settings)) $('#settings').elements[k].value = v;
    $('#saved').textContent = '';
  }
}
document.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => showTab(b.dataset.tab); });
$('#filter').onchange = render;

$('#settings').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.target;
  $('.error', form).textContent = $('#saved').textContent = '';
  try {
    await api('PUT', '/api/admin/settings', Object.fromEntries(new FormData(form)));
    await load();
    $('#saved').textContent = 'Tetapan disimpan.';
  } catch (e) {
    if (e.status === 401) showLogin();
    else $('.error', form).textContent = e.message;
  }
});

$('#login').addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const form = ev.target;
  $('.error', form).textContent = '';
  try {
    await api('POST', '/api/login', { password: form.elements.password.value });
    form.reset();
    await load();
  } catch (e) {
    $('.error', form).textContent = e.message;
  }
});
$('#logout').onclick = async () => {
  try {
    await api('POST', '/api/admin/logout');
  } catch (e) {
    if (e.status !== 401) { $('#page-error').textContent = e.message; return; }
  }
  location.reload();
};

showTab('bookings');
load();
