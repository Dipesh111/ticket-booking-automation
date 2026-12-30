import { env } from '../config/env';
import { ApiClient } from './api-client';

/** Changes the app for everybody, so use it only in tests/serial. */
export class TestToolsApi extends ApiClient {
  private readonly headers = { 'X-Test-Key': env.testKey };

  /** Deletes all data, loads the sample data, puts the clock back and turns every practice bug off. */
  reset() {
    return this.send('POST', '/test/reset', { headers: this.headers });
  }

  advanceClock(minutes: number) {
    return this.send('POST', '/test/clock/advance', { headers: this.headers, body: { minutes } });
  }

  setHoldSeconds(seconds: number) {
    return this.send('PUT', '/test/hold', { headers: this.headers, body: { seconds } });
  }

  /** The complete list of bugs that should be on, for example ['BUG-01']. */
  setBugs(ids: string[]) {
    return this.send('PUT', '/test/bugs', { headers: this.headers, body: { ids } });
  }
}
