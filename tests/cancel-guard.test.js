import assert from 'node:assert/strict';
import {test} from 'node:test';
import {startTestServer} from './support/app-server.js';

test('từ chối hủy lại lịch đã ở trạng thái cancelled (scope single)', async () => {
  const app = await startTestServer();
  try {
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
  } finally {
    await app.stop();
  }
});

test('từ chối hủy các buổi còn lại khi buổi được chọn đã ở trạng thái cancelled (scope following)', async () => {
  const app = await startTestServer();
  try {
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
  } finally {
    await app.stop();
  }
});

test('cho phép hủy lịch khi thời điểm hiện tại trước giờ bắt đầu (200)', async () => {
  const timedApp = await startTestServer({MOCK_NOW: '2026-12-20T08:59:00+07:00'});
  try {
    const createRes = await timedApp.book({
      date: '2026-12-20',
      startTime: '09:00',
      endTime: '10:00',
      title: 'Hủy trước giờ bắt đầu',
    });
    assert.equal(createRes.status, 201);

    const target = (await timedApp.listBookings()).find((item) => item.title === 'Hủy trước giờ bắt đầu');
    assert.ok(target);

    const cancelRes = await timedApp.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
    assert.equal(cancelRes.status, 200);

    const saved = (await timedApp.listBookings()).find((item) => item.id === target.id);
    assert.equal(saved.status, 'cancelled');
  } finally {
    await timedApp.stop();
  }
});

test('từ chối hủy lịch khi thời điểm hiện tại đúng bằng giờ bắt đầu (409)', async () => {
  const timedApp = await startTestServer({MOCK_NOW: '2026-12-20T09:00:00+07:00'});
  try {
    const createRes = await timedApp.book({
      date: '2026-12-20',
      startTime: '09:00',
      endTime: '10:00',
      title: 'Hủy đúng giờ bắt đầu',
    });
    assert.equal(createRes.status, 201);

    const target = (await timedApp.listBookings()).find((item) => item.title === 'Hủy đúng giờ bắt đầu');
    assert.ok(target);

    const cancelRes = await timedApp.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
    assert.equal(cancelRes.status, 409);

    const saved = (await timedApp.listBookings()).find((item) => item.id === target.id);
    assert.equal(saved.status, 'booked');
  } finally {
    await timedApp.stop();
  }
});

test('từ chối hủy lịch khi thời điểm hiện tại sau giờ bắt đầu (409)', async () => {
  const timedApp = await startTestServer({MOCK_NOW: '2026-12-20T09:30:00+07:00'});
  try {
    const createRes = await timedApp.book({
      date: '2026-12-20',
      startTime: '09:00',
      endTime: '10:00',
      title: 'Hủy sau giờ bắt đầu',
    });
    assert.equal(createRes.status, 201);

    const target = (await timedApp.listBookings()).find((item) => item.title === 'Hủy sau giờ bắt đầu');
    assert.ok(target);

    const cancelRes = await timedApp.api(`/api/bookings/${target.id}/cancel`, 'PATCH', {scope: 'single'});
    assert.equal(cancelRes.status, 409);

    const saved = (await timedApp.listBookings()).find((item) => item.id === target.id);
    assert.equal(saved.status, 'booked');
  } finally {
    await timedApp.stop();
  }
});

test('từ chối hủy các buổi còn lại (scope following) khi buổi được chọn đã bắt đầu (409)', async () => {
  const timedApp = await startTestServer({MOCK_NOW: '2026-12-20T09:15:00+07:00'});
  try {
    const createRes = await timedApp.book({
      date: '2026-12-20',
      startTime: '09:00',
      endTime: '10:00',
      title: 'Chuỗi đã bắt đầu',
      repeatWeekly: true,
      weeks: 3,
    });
    assert.equal(createRes.status, 201);

    const seriesBookings = (await timedApp.listBookings()).filter((item) => item.title === 'Chuỗi đã bắt đầu');
    assert.equal(seriesBookings.length, 3);

    const cancelRes = await timedApp.api(`/api/bookings/${seriesBookings[0].id}/cancel`, 'PATCH', {
      scope: 'following',
    });
    assert.equal(cancelRes.status, 409);

    const afterBookings = (await timedApp.listBookings()).filter((item) => item.title === 'Chuỗi đã bắt đầu');
    assert.deepEqual(
      afterBookings.map((item) => item.status),
      ['booked', 'booked', 'booked'],
    );
  } finally {
    await timedApp.stop();
  }
});

test('hủy các buổi còn lại (scope following) khi buổi được chọn chưa bắt đầu chỉ hủy từ buổi đó trở đi (200)', async () => {
  const timedApp = await startTestServer({MOCK_NOW: '2026-12-21T10:00:00+07:00'});
  try {
    const createRes = await timedApp.book({
      date: '2026-12-20',
      startTime: '09:00',
      endTime: '10:00',
      title: 'Chuỗi chưa bắt đầu từ tuần 2',
      repeatWeekly: true,
      weeks: 3,
    });
    assert.equal(createRes.status, 201);

    const seriesBookings = (await timedApp.listBookings()).filter(
      (item) => item.title === 'Chuỗi chưa bắt đầu từ tuần 2',
    );
    assert.equal(seriesBookings.length, 3);

    const cancelRes = await timedApp.api(`/api/bookings/${seriesBookings[1].id}/cancel`, 'PATCH', {
      scope: 'following',
    });
    assert.equal(cancelRes.status, 200);

    const afterBookings = (await timedApp.listBookings()).filter(
      (item) => item.title === 'Chuỗi chưa bắt đầu từ tuần 2',
    );
    assert.deepEqual(
      afterBookings.map((item) => item.status),
      ['booked', 'cancelled', 'cancelled'],
    );
  } finally {
    await timedApp.stop();
  }
});
