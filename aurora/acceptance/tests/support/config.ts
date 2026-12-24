/**
 * The addresses and the admin account of the acceptance run. The demo
 * backend is the one `make start` runs in `backend/` (port 8080); the
 * frontend is the Aurora dev server (port 3100).
 */
export const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:8080/Plone';
export const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3100';

export const ADMIN = { login: 'admin', password: 'admin' };

/** The `Authorization` header of the admin user, for the REST API. */
export const ADMIN_AUTH = `Basic ${Buffer.from(`${ADMIN.login}:${ADMIN.password}`).toString('base64')}`;

/** The demo content the acceptance tests read. The tests never change it. */
export const TEMPLATE_PATH = '/starfleet-academy-certificate';
export const CERTIFICATE_PATH = '/starfleet-academy-certificate-jean-luc-picard';

/** The UID of a certificate that does not exist: a well-formed one. */
export const UNKNOWN_UID = '00000000000000000000000000000000';

/** Prefix of every throwaway item the tests create, so a leftover is easy to spot. */
export const TEST_PREFIX = 'acc-';
