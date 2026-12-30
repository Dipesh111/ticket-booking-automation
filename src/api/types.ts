export type Role = 'CUSTOMER' | 'ORGANISER' | 'GATE' | 'ADMIN';
export type Tier = 'PREMIUM' | 'GOLD' | 'SILVER';
export type SeatStatus = 'AVAILABLE' | 'HELD' | 'SOLD' | 'YOURS';
export type BookingStatus = 'HELD' | 'CONFIRMED' | 'EXPIRED' | 'CANCELLED' | 'REFUNDED';
export type PaymentStatus = 'PENDING' | 'SUCCESS' | 'FAILED';
export type PaymentMethod = 'UPI' | 'CARD' | 'NET_BANKING';
export type PaymentResult = 'SUCCESS' | 'DECLINED' | 'TIMEOUT' | 'DUPLICATE_CALLBACK';

/** The body of every error answer. "code" is stable, so check that and not the text. */
export interface ApiProblem {
  status: number;
  code: string;
  detail: string;
  fields?: Record<string, string>;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
  phone?: string;
}

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone: string | null;
  role: Role;
}

export interface Session {
  token: string;
  expiresAt: string;
  user: User;
}

export interface PageOf<T> {
  items: T[];
  page: number;
  size: number;
  totalItems: number;
  totalPages: number;
}

export interface EventCard {
  id: string;
  title: string;
  city: string;
  fromPrice: number;
  soldOut: boolean;
}

export interface Show {
  id: string;
  startsAt: string;
  availableSeats: number;
  soldOut: boolean;
}

export interface EventDetail {
  id: string;
  title: string;
  shows: Show[];
}

export interface Seat {
  code: string;
  number: number;
  status: SeatStatus;
}

export interface SeatRow {
  row: string;
  tier: Tier;
  price: number;
  seats: Seat[];
}

export interface SeatMap {
  showId: string;
  eventTitle: string;
  maxSeats: number;
  rows: SeatRow[];
}

export interface Payment {
  id: string;
  amount: number;
  method: PaymentMethod;
  status: PaymentStatus;
}

export interface Booking {
  id: string;
  reference: string;
  status: BookingStatus;
  showId: string;
  seats: { code: string; tier: Tier; price: number }[];
  seatTotal: number;
  discount: number;
  couponCode: string | null;
  fee: number;
  total: number;
  holdSecondsLeft: number;
  ticketCode: string | null;
  payments: Payment[];
  refunds: { amount: number; reason: 'CANCELLED' | 'LATE_PAYMENT'; status: 'PENDING' | 'COMPLETED' }[];
}
