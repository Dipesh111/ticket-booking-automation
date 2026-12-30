# Ticket Booking Automation

UI, API and database tests for the [ticket-booking](https://github.com/Dipesh111/ticket-booking) app, with Playwright and TypeScript.

## Set up

You need Node 22 or newer, and the app running (`docker compose up -d` in the `ticket-booking` folder).

1. Install the libraries and the browser:

   ```
   npm ci
   npx playwright install chromium
   ```

2. Copy `.env.example` to `.env` and fill in the secrets below.
3. Check that it works: `npm run test:smoke`

## Secrets

No password or key is written in the code. A run stops at once and names the ones that are missing.

| Name              | What it is                                |
| ----------------- | ----------------------------------------- |
| `DB_PASSWORD`     | Password of the app's PostgreSQL database |
| `SAMPLE_PASSWORD` | Password of the app's sample accounts     |
| `TEST_KEY`        | Key for the app's test tools              |

- **On your computer** they are in `.env`, which Git ignores. Never put a value in `.env.example`.
- **In GitHub Actions** they are repository secrets with the same names, under **Settings > Secrets and variables > Actions**.
- **In a test**, read them from `env` in `@/config/env`. Test customers get a new random password each time.
- **Sign in to sample accounts through the API**, not by typing in the page. Typed text shows up in reports.

## Run

| Command                             | What it runs                                           |
| ----------------------------------- | ------------------------------------------------------ |
| `npm test`                          | API, DB, UI and end-to-end tests, in parallel          |
| `npm run test:api`                  | One layer. Also `test:db`, `test:ui` and `test:e2e`    |
| `npm run test:serial`               | Tests that change the app for everybody, one at a time |
| `npm run test:smoke`                | Only tests tagged `@smoke`                             |
| `npx playwright test --grep @SEA-4` | Tests for one requirement                              |
| `npx playwright test --ui`          | Playwright's window, to watch and debug tests          |
| `npm run report`                    | The last HTML report                                   |
| `npm run report:allure`             | The last Allure report. Run `npm test` first           |
| `npm run check`                     | Types, lint and formatting. CI runs this too           |

**`npm run test:serial` deletes all data in the app** and loads the sample data again. Do not run it while other tests are running.

The browser is visible on your computer and hidden in CI. To hide it for one run in PowerShell: `$env:CI=1; npm test; $env:CI=$null`.

## Structure

```
src/
  config/     Settings, and the check that the app is running
  api/        One client per area of the API
  pages/      One page object per screen
  db/         Read-only database queries
  data/       Test data
  fixtures/   What a test can ask for: customer, seatsPage, bookingsDb...
tests/
  api/  db/  ui/  e2e/   Run in parallel
  serial/                Run alone: data reset, clock, practice bugs
```

Each folder has one reference test to copy from:

| Test                             | Shows how to                                                       |
| -------------------------------- | ------------------------------------------------------------------ |
| `tests/api/hold-seats.spec.ts`   | Use two customers and check an error code                          |
| `tests/db/bookings.spec.ts`      | Act through the API, then check what was saved                     |
| `tests/ui/checkout.spec.ts`      | Start signed in, prepare data through the API and use page objects |
| `tests/e2e/book-tickets.spec.ts` | Follow a full journey through UI and database                      |
| `tests/serial/clock.spec.ts`     | Move the clock, wait with `expect.poll` and reset afterwards       |

## Add a test

1. Choose the folder. Prefer `api`. Use `ui` for what the user sees, and `db` for what only the database can show.
2. Import `test` and `expect` from `@/fixtures/test`, not from `@playwright/test`.
3. Ask for what you need in the test's arguments. Playwright creates it before the test and cleans it up afterwards.
4. Start the title with the test case ID, and tag the requirement:

```ts
import { expect, test } from '@/fixtures/test';

test('DB-01: password is stored as a hash', { tag: '@db' }, async ({ customer, database }) => {
  const rows = await database.query<{ password_hash: string }>(
    'select password_hash from users where email = $1',
    [customer.email],
  );
  expect(rows[0]?.password_hash).toMatch(/^\$2/);
});
```

| You need               | Do this                                                                           |
| ---------------------- | --------------------------------------------------------------------------------- |
| Another API call       | Add a method to the client in `src/api`, or a new client that extends `ApiClient` |
| Another screen         | Add a class in `src/pages` that extends `BasePage`                                |
| Another query          | Add it to a class in `src/db`                                                     |
| Any of these in a test | Register it in `src/fixtures/test.ts`                                             |

## Rules

- **Each test makes its own data.** Use `customer`, or `createCustomer()` for several. Their seats are freed after the test.
- **Get seats from `freeSeats`.** It gives each parallel worker its own seats, so tests never fight over one.
- **Never change shared things in parallel tests.** Resetting data, moving the clock and switching bugs belong in `tests/serial`. Put data back with `testTools.reset()` in `afterEach`.
- **No fixed waits.** `await expect(locator)...` retries by itself. For the API or the database, use `expect.poll`.
- **Check error codes, not error texts.** Codes such as `SEATS_TAKEN` are stable.
- **Page objects and clients hold no checks.** Checks belong in tests.
- **The database is read-only.** Create data through the API, so the app's own rules apply.

A ticket scanned at the gate cannot be cancelled, so its seat stays sold. If a show runs out of free seats, reset the app's data.

## In GitHub Actions

`.github/workflows/tests.yml` starts a fresh copy of the app and runs everything on each push to `main` and on each pull request. The HTML report is attached to the run. It has no traces, because they hold login tokens and passwords. To get a trace, run the failed test on your computer.

A failed test runs once more, but one that passes only the second time still fails the build. GitHub does not give secrets to pull requests from forks, so those runs stop with "Missing secrets".
