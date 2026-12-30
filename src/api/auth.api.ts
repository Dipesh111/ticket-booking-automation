import { ApiClient } from './api-client';
import type { RegisterRequest, Session, User } from './types';

export class AuthApi extends ApiClient {
  register(customer: RegisterRequest) {
    return this.send<Session>('POST', '/auth/register', { body: customer });
  }

  login(email: string, password: string) {
    return this.send<Session>('POST', '/auth/login', { body: { email, password } });
  }

  me() {
    return this.send<User>('GET', '/auth/me');
  }
}
