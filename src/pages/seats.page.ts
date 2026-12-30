import { BasePage } from './base.page';

export class SeatsPage extends BasePage {
  readonly seatTotal = this.byId('seat-total');
  readonly error = this.byId('seat-error');

  async open(showId: string): Promise<void> {
    await this.page.goto(`/shows/${showId}/seats`);
  }

  /** Its data-status attribute is AVAILABLE, HELD, SOLD or YOURS. */
  seat(code: string) {
    return this.byId(`seat-${code}`);
  }

  async choose(codes: string[]): Promise<void> {
    for (const code of codes) {
      await this.seat(code).click();
    }
  }

  async continueToPayment(): Promise<void> {
    await this.byId('continue-to-payment').click();
  }
}
