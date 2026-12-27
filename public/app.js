import { $, el, api, rm, tarikh, waLink, butiran } from './common.js';

const form = $('#booking');
const select = form.elements.package_id;
let site;

const harga = (p) => (p.price == null ? 'Hubungi kami' : rm(p.price));

try {
  site = await api('GET', '/api/site');
  document.title = $('#site-name').textContent = site.settings.name;
  $('#site-about').textContent = site.settings.about;
  if (site.settings.whatsapp) {
    $('#wa').href = waLink(site.settings.whatsapp, 'Assalamualaikum, saya ingin bertanya tentang persembahan qasidah.');
    $('#wa').textContent = `WhatsApp +${site.settings.whatsapp}${site.settings.contact ? ` (${site.settings.contact})` : ''}`;
    $('#wa').hidden = false;
  }
  if (site.settings.pa_system) {
    $('#pa').append(butiran(site.settings.pa_system));
    $('#pa').hidden = false;
  }
  form.elements.event_date.min = site.today;
  select.append(el('option', { value: '', textContent: 'Pilih pakej' }));
  for (const p of site.packages) select.append(el('option', { value: p.id, textContent: `${p.name} (${harga(p)})` }));
  $('#packages').replaceChildren(...(site.packages.length ? site.packages.map((p) =>
    el('article', {},
      el('div', {}, el('h3', { textContent: p.name }), butiran(p.description)),
      el('strong', { className: p.price == null ? 'price ask' : 'price', textContent: harga(p) }),
      el('a', { className: 'btn outline', href: '#tempah', textContent: 'Pilih', ariaLabel: `Pilih ${p.name}`, onclick: () => { select.value = p.id; } }),
    )) : [el('p', { textContent: 'Belum ada pakej disenaraikan.' })]));
} catch (e) {
  $('#packages').replaceChildren(el('p', { className: 'error', textContent: e.message }));
}

form.addEventListener('submit', async (ev) => {
  ev.preventDefault();
  const button = $('button', form);
  const b = Object.fromEntries(new FormData(form));
  $('.error', form).textContent = '';
  button.disabled = true;
  try {
    const { id } = await api('POST', '/api/bookings', b);
    const message = [
      `Assalamualaikum, saya ingin menempah persembahan qasidah (rujukan #${id}).`, '',
      `Nama: ${b.name}`, `Telefon: ${b.phone}`, `Pakej: ${select.selectedOptions[0].textContent}`,
      `Majlis: ${b.event_type}`, `Tarikh: ${tarikh(b.event_date)}${b.event_time ? ', ' + b.event_time : ''}`,
      `Lokasi: ${b.location}`, ...(b.notes ? [`Catatan: ${b.notes}`] : []),
    ].join('\n');
    const wa = site?.settings.whatsapp;
    const done = $('#done');
    done.replaceChildren(
      el('h3', { textContent: `Tempahan diterima (rujukan #${id})` }),
      el('p', { textContent: 'Tarikh anda belum disahkan sehingga kami menghubungi anda.' }),
      wa ? el('a', { className: 'btn', href: waLink(wa, message), target: '_blank', rel: 'noopener', textContent: 'Hantar juga melalui WhatsApp' }) : null,
    );
    form.hidden = true;
    done.hidden = false;
    done.focus();
  } catch (e) {
    $('.error', form).textContent = e.message;
  } finally {
    button.disabled = false;
  }
});
