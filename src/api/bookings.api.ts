import { randomUUID } from 'node:crypto';
import { ApiClient } from './api-client';
import type { Booking, PageOf, Payment, PaymentMethod, PaymentResult } from './types';

interface PayOptions {
  method?: PaymentMethod;
  simulate?: PaymentResult;
  /** Send the same key twice to test that a repeat never charges twice. */
  idempotencyKey?: string;
}

export class BookingsApi extends ApiClient {
  hold(showId: string, seats: string[]) {
    return this.send<Booking>('POST', '/bookings', { body: { showId, seats } });
  }

  get(bookingId: string) {
    return this.send<Booking>('GET', `/bookings/${bookingId}`);
  }

  list(size = 50) {
    return this.send<PageOf<Booking>>('GET', '/bookings', { query: { size } });
  }

  release(bookingId: string) {
    return this.send<Booking>('POST', `/bookings/${bookingId}/release`);
  }

  pay(
    bookingId: string,
    { method = 'UPI', simulate = 'SUCCESS', idempotencyKey = randomUUID() }: PayOptions = {},
  ) {
    return this.send<Payment>('POST', `/bookings/${bookingId}/payments`, {
      body: { method, simulate },
      headers: { 'Idempotency-Key': idempotencyKey },
    });
  }

  cancel(bookingId: string) {
    return this.send<Booking>('POST', `/bookings/${bookingId}/cancel`);
  }
}
