import assert from 'node:assert/strict';
import {afterEach, beforeEach, test} from 'node:test';
import {startTestServer} from './support/app-server.js';

let app;

beforeEach(async () => {
  app = await startTestServer();
});

afterEach(async () => {
  await app.stop();
});

test('từ chối hủy lại lịch đã ở trạng thái cancelled (scope single)', async () => {
  const createRes = await app.book({date: '2099-07-01', title: 'Lịch hủy lần hai'});
  assert.equal(createRes.status, 201);

  const target = (await app.listBookings()).find((item) => item.title === 'Lịch hủy lần hai');
  assert.ok(target);

  const firstCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(secondCancel.status, 409);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');
});

test('từ chối hủy các buổi còn lại khi buổi được chọn đã ở trạng thái cancelled (scope following)', async () => {
  const createRes = await app.book({
    date: '2099-07-08',
    title: 'Chuỗi hủy lặp lại',
    repeatWeekly: true,
    weeks: 3,
  });
  assert.equal(createRes.status, 201);

  const seriesBookings = (await app.listBookings()).filter((item) => item.title === 'Chuỗi hủy lặp lại');
  assert.equal(seriesBookings.length, 3);

  const target = seriesBookings[0];
  const firstCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
  assert.equal(firstCancel.status, 200);

  const secondCancel = await app.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'following'});
  assert.equal(secondCancel.status, 409);

  const saved = (await app.listBookings()).find((item) => item.id === target.id);
  assert.equal(saved.status, 'cancelled');
});
