import assert from 'node:assert/strict';
import {after, before, test} from 'node:test';
import {startServer} from './server-helper.js';

let srv;
before(async () => { srv = await startServer(); });
after(async () => { await srv.stop(); });

test('POST /api/bookings rejects oversized payload (>64KB) with 413', async () => {
  const oversizedTitle = 'A'.repeat(100_000);
  const res = await srv.api('/api/bookings', {
    method: 'POST',
    body: JSON.stringify({
      roomId: 1,
      owner: 'Nam',
      title: oversizedTitle,
      date: '2099-09-01',
      startTime: '09:00',
      endTime: '10:00',
    }),
  });
  assert.equal(res.status, 413);
  assert.equal(typeof res.body.error, 'string');

  const list = (await srv.api('/api/bookings?owner=Nam')).body;
  assert.equal(list.some((b) => b.date === '2099-09-01'), false);
});
