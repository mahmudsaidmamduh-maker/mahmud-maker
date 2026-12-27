export const $ = (sel, root = document) => root.querySelector(sel);

// Bina elemen DOM. Teks sentiasa dimasukkan sebagai teks, bukan HTML.
export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children.filter((c) => c != null));
  return node;
}

export async function api(method, url, body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Tiada sambungan. Semak internet anda dan cuba lagi.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error || 'Ralat. Sila cuba lagi.'), { status: res.status });
  return data;
}

export const rm = (sen) =>
  'RM' + (sen / 100).toLocaleString('en-MY', { minimumFractionDigits: sen % 100 ? 2 : 0, maximumFractionDigits: 2 });

const MONTHS = ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogos', 'Sep', 'Okt', 'Nov', 'Dis'];
export function tarikh(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export const waLink = (number, message) => `https://wa.me/${number}?text=${encodeURIComponent(message)}`;

// Setiap baris penerangan pakej menjadi satu butiran senarai.
export const butiran = (text) =>
  el('ul', { className: 'items' }, ...text.split('\n').filter((l) => l.trim()).map((l) => el('li', { textContent: l.trim() })));
