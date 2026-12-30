import type { Locator, Page } from '@playwright/test';

/**
 * Base of all page objects. A page object knows where things are and how to use them.
 * It offers locators for the test to check, and holds no checks itself.
 */
export abstract class BasePage {
  readonly title: Locator;
  readonly userName: Locator;

  constructor(protected readonly page: Page) {
    this.title = this.byId('page-title');
    this.userName = this.byId('nav-user');
  }

  protected byId(testId: string): Locator {
    return this.page.getByTestId(testId);
  }
}
