import type { APIRequestContext } from '@playwright/test';
import type { ApiProblem } from './types';

interface SendOptions {
  body?: unknown;
  headers?: Record<string, string>;
  query?: Record<string, string | number>;
}

/** An answer from the API. Reading it as the wrong kind fails with the real answer in the message. */
export class ApiResult<T> {
  constructor(
    readonly status: number,
    private readonly text: string,
    private readonly call: string,
  ) {}

  /** The body of a successful answer. */
  data(expectedStatus = 200): T {
    if (this.status !== expectedStatus) {
      throw new Error(`${this.call} answered ${this.status} instead of ${expectedStatus}: ${this.text}`);
    }
    return JSON.parse(this.text) as T;
  }

  /** The body of an error answer. */
  get problem(): ApiProblem {
    if (this.status < 400) {
      throw new Error(`${this.call} answered ${this.status}, but an error was expected: ${this.text}`);
    }
    return JSON.parse(this.text) as ApiProblem;
  }
}

/** Base of all API clients. A client holds no checks: it sends a request and returns whatever came back. */
export abstract class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly token?: string,
  ) {}

  protected async send<T>(
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    { body, headers, query }: SendOptions = {},
  ): Promise<ApiResult<T>> {
    const response = await this.request.fetch(`/api/v1${path}`, {
      method,
      data: body,
      params: query,
      headers: { ...(this.token && { Authorization: `Bearer ${this.token}` }), ...headers },
    });
    return new ApiResult<T>(response.status(), await response.text(), `${method} ${path}`);
  }
}
