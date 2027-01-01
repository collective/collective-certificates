import { setAuthOnResponse } from '@plone/react-router';
import type { BrowserContext } from '@playwright/test';
import { FRONTEND_URL } from './config';
import { loginToken } from './backend';

/**
 * Logs the browser in as the admin user, the way Aurora does after its
 * login form: `setAuthOnResponse` gives the cookies that the app sets for the
 * backend's JWT, whatever their names and number are in the installed version.
 * It signs them with the same secret as the app: `COOKIE_SECRET`, `default`
 * when unset.
 *
 * @param context - the browser context to log in
 */
export async function loginAs(context: BrowserContext): Promise<void> {
  const { headers } = await setAuthOnResponse(
    new Response(),
    await loginToken(),
  );
  await context.addCookies(
    headers.getSetCookie().map((header) => {
      // `<name>=<signed value>; Path=/; ...`: keep the name and the value.
      const [, name, value] = header.match(/^([^=]+)=([^;]*)/)!;
      return { name, value, url: FRONTEND_URL };
    }),
  );
}
