import { sampleEvents } from '@/data/sample-data';
import { expect, test } from '@/fixtures/test';

test.describe('Time limits', { tag: '@clock' }, () => {
  // The clock belongs to the whole app, so every test here puts it back, even when it fails.
  test.afterEach(async ({ testTools }) => {
    (await testTools.reset()).data();
  });

  test(
    'SER-01: hold ends after 5 minutes and the seat is free again',
    { tag: '@SEA-8' },
    async ({ customer, eventsApi, freeSeats, testTools }) => {
      const show = await eventsApi.nextShow(sampleEvents.dhol);
      const [seat] = (await freeSeats(show.id, 1)) as [string];
      const booking = (await customer.bookings.hold(show.id, [seat])).data(201);

      (await testTools.advanceClock(5)).data();

      const payment = await customer.bookings.pay(booking.id);
      expect(payment.status).toBe(410);
      expect(payment.problem.code).toBe('HOLD_EXPIRED');

      // The app ends old holds in the background, so ask again until it has.
      await expect
        .poll(async () => (await customer.bookings.get(booking.id)).data().status, { timeout: 10_000 })
        .toBe('EXPIRED');

      const seats = (await eventsApi.seatMap(show.id)).data().rows.flatMap((row) => row.seats);
      expect(seats.find(({ code }) => code === seat)?.status).toBe('AVAILABLE');
    },
  );
});
