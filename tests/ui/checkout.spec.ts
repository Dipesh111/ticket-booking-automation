import { sampleEvents } from '@/data/sample-data';
import { expect, test } from '@/fixtures/test';
import { BookingPage } from '@/pages/booking.page';
import { CheckoutPage } from '@/pages/checkout.page';

test.describe('Checkout page', { tag: '@payment' }, () => {
  test(
    'UI-15: declined payment shows an error and allows a retry',
    { tag: '@PAY-2' },
    async ({ customer, signedInPage, eventsApi, freeSeats }) => {
      // The page objects use the page that is already signed in as this customer.
      const checkoutPage = new CheckoutPage(signedInPage);
      const bookingPage = new BookingPage(signedInPage);

      // Hold the seat through the API, because the seat map is not what this test checks.
      const show = await eventsApi.nextShow(sampleEvents.dhol);
      const booking = (await customer.bookings.hold(show.id, await freeSeats(show.id, 1))).data(201);
      await checkoutPage.open(booking.id);

      await checkoutPage.pay('CARD', 'DECLINED');
      await expect(checkoutPage.paymentError).toContainText('Payment declined');

      await checkoutPage.pay('CARD', 'SUCCESS');
      await expect(bookingPage.status).toHaveText('Confirmed');
      await expect(bookingPage.reference).toHaveText(booking.reference);
    },
  );
});
