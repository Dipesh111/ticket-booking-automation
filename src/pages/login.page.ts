import { BasePage } from './base.page';

export class LoginPage extends BasePage {
  readonly error = this.byId('login-error');

  async open(): Promise<void> {
    await this.page.goto('/login');
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.byId('input-email').fill(email);
    await this.byId('input-password').fill(password);
    await this.byId('login-submit').click();
  }
}
