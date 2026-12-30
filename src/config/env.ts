import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const missing: string[] = [];

function optional(name: string, fallback: string): string {
  return process.env[name]?.trim() || fallback;
}

/** For passwords and keys. They never have a default, so their values never get into the code. */
function secret(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) missing.push(name);
  return value ?? '';
}

/** Every setting in one place. Tests and page objects never read process.env themselves. */
export const env = {
  baseUrl: optional('BASE_URL', 'http://localhost:3000'),
  db: {
    host: optional('DB_HOST', 'localhost'),
    port: Number(optional('DB_PORT', '5432')),
    database: optional('DB_NAME', 'ticketbooking'),
    user: optional('DB_USER', 'ticketbooking'),
    password: secret('DB_PASSWORD'),
    // host: secret('DB_HOST'),
    // port: Number(secret('DB_PORT')),
    // database: secret('DB_NAME'),
    // user: secret('DB_USER'),
  },
  samplePassword: secret('SAMPLE_PASSWORD'),
  testKey: secret('TEST_KEY'),
} as const;

if (missing.length > 0) {
  throw new Error(
    `Missing secrets: ${missing.join(', ')}. ` +
      'On your computer, copy .env.example to .env and fill them in. In GitHub, add them as repository secrets.',
  );
}
