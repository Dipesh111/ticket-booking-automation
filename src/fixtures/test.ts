import { test as base, type Page } from '@playwright/test';
import { AuthApi } from '../api/auth.api';
import { BookingsApi } from '../api/bookings.api';
import { EventsApi } from '../api/events.api';
import { TestToolsApi } from '../api/test-tools.api';
import type { Session, Tier } from '../api/types';
import { newCustomer } from '../data/new-customer';
import { BookingsDb } from '../db/bookings.db';
import { Database } from '../db/database';
import { BookingPage } from '../pages/booking.page';
import { CheckoutPage } from '../pages/checkout.page';
import { LoginPage } from '../pages/login.page';
import { SeatsPage } from '../pages/seats.page';

/** A customer who was registered for one test, with an API client that is signed in as them. */
export interface Customer {
  email: string;
  password: string;
  session: Session;
  bookings: BookingsApi;
}

type FreeSeats = (showId: string, count: number, tier?: Tier) => Promise<string[]>;

interface TestFixtures {
  authApi: AuthApi;
  eventsApi: EventsApi;
  testTools: TestToolsApi;
  createCustomer: () => Promise<Customer>;
  customer: Customer;
  freeSeats: FreeSeats;
  bookingsDb: BookingsDb;
  signedInPage: Page;
  loginPage: LoginPage;
  seatsPage: SeatsPage;
  checkoutPage: CheckoutPage;
  bookingPage: BookingPage;
}

interface WorkerFixtures {
  database: Database;
}

export const test = base.extend<TestFixtures, WorkerFixtures>({
  // ---------- API ----------
  authApi: async ({ request }, use) => use(new AuthApi(request)),
  eventsApi: async ({ request }, use) => use(new EventsApi(request)),
  testTools: async ({ request }, use) => use(new TestToolsApi(request)),

  /** Makes as many customers as a test needs. Afterwards it frees every seat they still have. */
  createCustomer: async ({ request, authApi }, use) => {
    const created: Customer[] = [];
    await use(async () => {
      const details = newCustomer();
      const session = (await authApi.register(details)).data(201);
      const customer = {
        email: details.email,
        password: details.password,
        session,
        bookings: new BookingsApi(request, session.token),
      };
      created.push(customer);
      return customer;
    });
    for (const { bookings } of created) {
      const mine = await bookings.list();
      // After a data reset the customer is gone, and so are the bookings.
      if (mine.status !== 200) continue;
      for (const booking of mine.data().items) {
        if (booking.status === 'HELD') await bookings.release(booking.id);
        if (booking.status === 'CONFIRMED') await bookings.cancel(booking.id);
      }
    }
  },
  customer: async ({ createCustomer }, use) => use(await createCustomer()),

  /** Finds free seats that no other test takes: each parallel worker has its own seat number in every row. */
  freeSeats: async ({ eventsApi }, use, testInfo) => {
    const column = testInfo.parallelIndex + 1;
    await use(async (showId, count, tier) => {
      const map = (await eventsApi.seatMap(showId)).data();
      const free = map.rows
        .filter((row) => !tier || row.tier === tier)
        .flatMap((row) => row.seats)
        .filter((seat) => seat.number === column && seat.status === 'AVAILABLE')
        .map((seat) => seat.code);
      if (free.length < count) {
        throw new Error(
          `Worker ${column} needs ${count} free seats but found ${free.length}. ` +
            'Reset the data, choose another show, or use 14 workers or fewer.',
        );
      }
      return free.slice(0, count);
    });
  },

  // ---------- Database ----------
  database: [
    async ({}, use) => {
      const database = new Database();
      await use(database);
      await database.close();
    },
    { scope: 'worker' },
  ],
  bookingsDb: async ({ database }, use) => use(new BookingsDb(database)),

  // ---------- UI ----------
  /** The page, already signed in as "customer". Use it when signing in is not what you are testing. */
  signedInPage: async ({ page, customer }, use) => {
    await page.goto('/login');
    await page.evaluate(
      (session) => localStorage.setItem('ticketbooking.session', session),
      JSON.stringify(customer.session),
    );
    await use(page);
  },
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  seatsPage: async ({ page }, use) => use(new SeatsPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  bookingPage: async ({ page }, use) => use(new BookingPage(page)),
});

export { expect } from '@playwright/test';
