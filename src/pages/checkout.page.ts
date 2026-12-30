import type { PaymentMethod, PaymentResult } from '../api/types';
import { BasePage } from './base.page';

export class CheckoutPage extends BasePage {
  readonly seats = this.byId('checkout-seats');
  readonly fee = this.byId('price-fee');
  readonly total = this.byId('price-total');
  readonly timer = this.byId('hold-timer');
  readonly paymentError = this.byId('payment-error');

  async open(bookingId: string): Promise<void> {
    await this.page.goto(`/checkout/${bookingId}`);
  }

  async pay(method: PaymentMethod = 'UPI', result: PaymentResult = 'SUCCESS'): Promise<void> {
    await this.byId(`method-${method}`).click();
    await this.byId(`simulate-${result}`).click();
    await this.byId('pay').click();
  }
}
