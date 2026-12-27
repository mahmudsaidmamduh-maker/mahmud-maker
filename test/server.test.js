import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../server.js';

const password = 'ujian-kata-laluan';
const booking = { name: 'Ali', phone: '012-345 6789', event_type: 'Kahwin', event_date: '2099-01-02', event_time: '', location: 'Shah Alam', notes: '', package_id: 1 };

async function start(t) {
  const server = createApp({ dbFile: ':memory:', password }).listen(0);
  await once(server, 'listening');
  t.after(() => { server.closeAllConnections(); server.close(); });
  let cookie = '';
  return async (method, url, body) => {
    const res = await fetch(`http://127.0.0.1:${server.address().port}${url}`, {
      method, headers: { cookie, ...(body && { 'Content-Type': 'application/json' }) }, body: body && JSON.stringify(body),
    });
    if (res.headers.has('set-cookie')) cookie = res.headers.get('set-cookie').split(';')[0];
    return { status: res.status, body: await res.json() };
  };
}

test('kata laluan admin wajib', () => {
  assert.throws(() => createApp({ dbFile: ':memory:' }));
  assert.throws(() => createApp({ dbFile: ':memory:', password: 'pendek' }));
});

test('laluan admin perlukan log masuk', async (t) => {
  const call = await start(t);
  for (const [m, u] of [['GET', '/api/admin/data'], ['DELETE', '/api/admin/packages/1'], ['PUT', '/api/admin/settings'], ['POST', '/api/admin/bookings']]) {
    assert.equal((await call(m, u)).status, 401);
  }
  assert.equal((await call('POST', '/api/login', { password: 'salah' })).status, 401);
});

test('tempahan awam direkod dengan harga pakej, bukan harga daripada pelanggan', async (t) => {
  const call = await start(t);
  await call('POST', '/api/login', { password });
  await call('PUT', '/api/admin/packages/1', { name: 'Kahwin', description: '', price: 80050, active: true });
  assert.equal((await call('POST', '/api/bookings', { ...booking, price: 1, paid: 80050, status: 'selesai' })).status, 200);
  const [b] = (await call('GET', '/api/admin/data')).body.bookings;
  assert.equal(b.price, 80050);
  assert.equal(b.paid, 0);
  assert.equal(b.status, 'baru');
  assert.equal(b.phone, '60123456789');

  assert.equal((await call('PUT', `/api/admin/bookings/${b.id}`, { ...b, paid: 20000, status: 'disahkan' })).status, 200);
  assert.equal((await call('GET', '/api/admin/data')).body.bookings[0].paid, 20000);
  assert.equal((await call('DELETE', `/api/admin/bookings/${b.id}`)).status, 200);
  assert.equal((await call('DELETE', `/api/admin/bookings/${b.id}`)).status, 404);
});

test('tolak data tempahan yang tidak sah', async (t) => {
  const call = await start(t);
  for (const change of [{ name: '' }, { phone: 'abc' }, { event_date: '2099-02-30' }, { event_date: '2020-01-01' }, { event_time: '25:00' }, { package_id: 99 }]) {
    assert.equal((await call('POST', '/api/bookings', { ...booking, ...change })).status, 400, JSON.stringify(change));
  }
});

test('pakej tersembunyi tidak dipaparkan', async (t) => {
  const call = await start(t);
  await call('POST', '/api/login', { password });
  await call('PUT', '/api/admin/packages/1', { name: 'X', description: '', price: null, active: false });
  assert.ok(!(await call('GET', '/api/site')).body.packages.some((p) => p.id === 1));
});

test('log keluar menamatkan sesi dan log masuk dihadkan', async (t) => {
  const call = await start(t);
  await call('POST', '/api/login', { password });
  assert.equal((await call('POST', '/api/admin/logout')).status, 200);
  assert.equal((await call('GET', '/api/admin/data')).status, 401);
  for (let i = 0; i < 8; i++) await call('POST', '/api/login', { password: 'salah' });
  assert.equal((await call('POST', '/api/login', { password })).status, 429);
});
