import type { BookingStatus, PaymentStatus } from '../api/types';
import type { Database } from './database';

export interface BookingRow {
  id: string;
  reference: string;
  status: BookingStatus;
  seat_total: number;
  discount: number;
  fee: number;
  total: number;
}

export interface PaymentRow {
  status: PaymentStatus;
  amount: number;
}

/** Queries about bookings. Keep SQL here, and out of the tests. */
export class BookingsDb {
  constructor(private readonly db: Database) {}

  async byReference(reference: string): Promise<BookingRow | undefined> {
    const rows = await this.db.query<BookingRow>(
      'select id, reference, status, seat_total, discount, fee, total from bookings where reference = $1',
      [reference],
    );
    return rows[0];
  }

  payments(bookingId: string): Promise<PaymentRow[]> {
    return this.db.query<PaymentRow>(
      'select status, amount from payments where booking_id = $1 order by created_at',
      [bookingId],
    );
  }

  /** The codes of the seats that this booking has bought, in order. */
  async soldSeats(bookingId: string): Promise<string[]> {
    const rows = await this.db.query<{ seat_code: string }>(
      'select seat_code from booking_seats where booking_id = $1 and active order by seat_code',
      [bookingId],
    );
    return rows.map((row) => row.seat_code);
  }
}
