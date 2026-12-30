import { sampleEvents } from '@/data/sample-data';
import { expect, test } from '@/fixtures/test';

test.describe('Hold seats', { tag: '@seats' }, () => {
  test(
    'API-14: holds none of the seats when one of them is taken',
    { tag: ['@smoke', '@SEA-4'] },
    async ({ createCustomer, eventsApi, freeSeats }) => {
      const show = await eventsApi.nextShow(sampleEvents.dhol);
      const [taken, wanted] = (await freeSeats(show.id, 2)) as [string, string];
      const first = await createCustomer();
      const second = await createCustomer();
      (await first.bookings.hold(show.id, [taken])).data(201);

      const result = await second.bookings.hold(show.id, [taken, wanted]);

      expect(result.status).toBe(409);
      expect(result.problem.code).toBe('SEATS_TAKEN');
      expect(result.problem.detail).toContain(taken);

      const seats = (await eventsApi.seatMap(show.id)).data().rows.flatMap((row) => row.seats);
      expect(seats.find((seat) => seat.code === wanted)?.status).toBe('AVAILABLE');
    },
  );
});
