import { sampleEvents } from '@/data/sample-data';
import { expect, test } from '@/fixtures/test';
import { rupees } from '@/pages/money';

const FEE_PER_SEAT = 30;

test.describe('Book tickets', { tag: '@booking' }, () => {
  test(
    'E2E-01: customer books two seats and the booking is saved',
    { tag: ['@smoke', '@PAY-1', '@PRI-1'] },
    async ({
      customer,
      eventsApi,
      freeSeats,
      loginPage,
      seatsPage,
      checkoutPage,
      bookingPage,
      bookingsDb,
    }) => {
      const show = await eventsApi.nextShow(sampleEvents.strings);
      const seats = await freeSeats(show.id, 2, 'GOLD');
      const gold = (await eventsApi.seatMap(show.id)).data().rows.find((row) => row.tier === 'GOLD')!;
      const seatTotal = gold.price * 2;
      const total = seatTotal + FEE_PER_SEAT * 2;

      await test.step('UI: sign in', async () => {
        await loginPage.open();
        await loginPage.signIn(customer.email, customer.password);
        await expect(loginPage.userName).toHaveText(customer.session.user.fullName);
      });

      await test.step('UI: choose seats', async () => {
        await seatsPage.open(show.id);
        await seatsPage.choose(seats);
        await expect(seatsPage.seatTotal).toHaveText(rupees(seatTotal));
        await seatsPage.continueToPayment();
      });

      await test.step('UI: pay', async () => {
        await expect(checkoutPage.seats).toHaveText(seats.join(', '));
        await expect(checkoutPage.total).toHaveText(rupees(total));
        await checkoutPage.pay('UPI');
      });

      await test.step('UI: see the ticket', async () => {
        await expect(bookingPage.title).toHaveText('Your seats are booked');
        await expect(bookingPage.status).toHaveText('Confirmed');
        await expect(bookingPage.qrCode).toBeVisible();
      });

      await test.step('DB: one payment and the right seats are saved', async () => {
        const booking = await bookingsDb.byReference(await bookingPage.reference.innerText());
        expect(booking).toMatchObject({ status: 'CONFIRMED', seat_total: seatTotal, total });
        expect(await bookingsDb.payments(booking!.id)).toEqual([{ status: 'SUCCESS', amount: total }]);
        expect(await bookingsDb.soldSeats(booking!.id)).toEqual(seats);
      });
    },
  );
});
