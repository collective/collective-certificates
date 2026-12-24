import type { BrowserContext } from '@playwright/test';
import { FRONTEND_URL } from './config';
import { loginToken } from './backend';

/**
 * Logs the browser in as the admin user, the way Volto does after its
 * login form: the backend's JWT goes into the `auth_token` cookie, which
 * Volto reads to send the token with its requests.
 *
 * @param context - the browser context to log in
 */
export async function loginAs(context: BrowserContext): Promise<void> {
  const token = await loginToken();
  await context.addCookies([{ name: 'auth_token', value: token, url: FRONTEND_URL }]);
}
