import { randomUUID } from 'node:crypto';
import { sampleEvents } from '@/data/sample-data';
import { expect, test } from '@/fixtures/test';

test.describe('Saved bookings', { tag: '@db' }, () => {
  test(
    'DB-03: paying five times with one key saves one payment',
    { tag: '@PAY-3' },
    async ({ customer, eventsApi, freeSeats, bookingsDb }) => {
      const show = await eventsApi.nextShow(sampleEvents.dhol);
      const seats = await freeSeats(show.id, 1);
      const booking = (await customer.bookings.hold(show.id, seats)).data(201);

      const idempotencyKey = randomUUID();
      const answers = await Promise.all(
        Array.from({ length: 5 }, () => customer.bookings.pay(booking.id, { idempotencyKey })),
      );

      expect(answers.map((answer) => answer.status)).toEqual([200, 200, 200, 200, 200]);
      expect(await bookingsDb.payments(booking.id)).toEqual([{ status: 'SUCCESS', amount: booking.total }]);
      expect(await bookingsDb.soldSeats(booking.id)).toEqual(seats);
    },
  );
});
