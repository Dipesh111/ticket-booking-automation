import { randomUUID } from 'node:crypto';
import type { RegisterRequest } from '../api/types';

/** A valid registration with an email that nobody has used and a password made up on the spot. Override a field to test a rule. */
export function newCustomer(overrides: Partial<RegisterRequest> = {}): RegisterRequest {
  return {
    email: `auto-${randomUUID()}@example.com`,
    password: `Aa1-${randomUUID()}`,
    fullName: 'Auto Tester',
    phone: '9876543210',
    ...overrides,
  };
}
