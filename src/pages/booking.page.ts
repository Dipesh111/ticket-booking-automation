import { BasePage } from './base.page';

export class BookingPage extends BasePage {
  readonly status = this.byId('booking-status');
  readonly reference = this.byId('booking-reference');
  readonly seats = this.byId('booking-seats');
  readonly qrCode = this.byId('booking-qr');

  async open(bookingId: string): Promise<void> {
    await this.page.goto(`/bookings/${bookingId}`);
  }
}
