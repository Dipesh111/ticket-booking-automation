import { request } from '@playwright/test';
import { Database } from '../db/database';
import { env } from './env';

/** Stops the run at once, with a clear reason, when the app or its database cannot be reached. */
export default async function globalSetup(): Promise<void> {
  const api = await request.newContext({ baseURL: env.baseUrl });
  try {
    const response = await api.get('/api/v1/config', { timeout: 10_000 }).catch(() => undefined);
    if (!response?.ok()) {
      throw new Error(
        `The app does not answer at ${env.baseUrl}. Start it with "docker compose up -d" in the ticket-booking folder.`,
      );
    }
    const config = (await response.json()) as { testMode: boolean };
    if (!config.testMode) {
      throw new Error(`${env.baseUrl} is not in test mode. These tests create data, so they stop here.`);
    }
  } finally {
    await api.dispose();
  }

  const db = new Database();
  try {
    await db.query('select 1');
  } catch (cause) {
    throw new Error(
      `Cannot connect to PostgreSQL at ${env.db.host}:${env.db.port}. Check the DB_ settings.`,
      {
        cause,
      },
    );
  } finally {
    await db.close();
  }
}
