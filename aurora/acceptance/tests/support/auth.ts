import { createCookie } from 'react-router';
import type { BrowserContext } from '@playwright/test';
import { FRONTEND_URL } from './config';
import { loginToken } from './backend';

/**
 * Logs the browser in as the admin user, the way Aurora does after its
 * login form: the backend's JWT goes into the `auth_seven` cookie, signed
 * with react-router's `createCookie` (the same code as `@plone/react-router`
 * uses, with the same secret as the app: `COOKIE_SECRET`, `default` when
 * unset).
 *
 * @param context - the browser context to log in
 */
export async function loginAs(context: BrowserContext): Promise<void> {
  const token = await loginToken();
  const cookie = createCookie('auth_seven', {
    secrets: [process.env.COOKIE_SECRET || 'default'],
    httpOnly: true,
    sameSite: 'lax',
  });
  // `serialize` answers `auth_seven=<signed value>; Path=/; ...`: keep the value.
  const header = await cookie.serialize(token);
  const value = header.split(';')[0].slice('auth_seven='.length);
  await context.addCookies([{ name: 'auth_seven', value, url: FRONTEND_URL }]);
}
