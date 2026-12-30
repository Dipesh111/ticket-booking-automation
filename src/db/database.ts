import pg from 'pg';
import { env } from '../config/env';

// The driver gives amounts of money (PostgreSQL type 1700, numeric) as text.
// Numbers are easier to compare with the API's answers.
pg.types.setTypeParser(1700, Number);

/** A read-only connection. Tests create data through the app, and use the database only to check it. */
export class Database {
  private readonly pool = new pg.Pool({
    ...env.db,
    max: 2,
    connectionTimeoutMillis: 5_000,
    options: '-c default_transaction_read_only=on',
  });

  /** Always pass values as $1, $2 and so on. Never build them into the SQL text. */
  async query<Row extends pg.QueryResultRow>(sql: string, values: unknown[] = []): Promise<Row[]> {
    return (await this.pool.query<Row>(sql, values)).rows;
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}
