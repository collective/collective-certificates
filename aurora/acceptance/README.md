# Playwright acceptance tests

End-to-end acceptance tests of the Aurora frontend, driven by
[Playwright](https://playwright.dev/) and run against the demo backend
(`../backend`, port 8080) and the Aurora dev server (port 3100).
The Volto frontend has a suite of the same tests in `volto/acceptance`.

They live in `tests/` and are configured through `../playwright.config.ts`.
The tests run one at a time (`workers: 1`).

## What is covered

- `tests/certificate-view.spec.ts`: the view of an issued certificate
  (holder, event, verification link, download link, PDF served).
- `tests/template-view.spec.ts`: the view of a certificate template for a
  Manager (title, sample certificate, images, edit action, CSV template download).
- `tests/verify.spec.ts`: the verification page `/verify/<uid>` for a valid
  certificate (name, SHA-256 fingerprint) and for an unknown one.
- `tests/designer.spec.ts`: the blueprint widget of the template edit form and
  the designer (open, select, properties, move buttons, drag and drop, discard).
- `tests/sample-data.spec.ts`: the sample data widget (a value typed in the form
  is kept there).
- Every page above is also checked with axe-core for the WCAG 2.0 and 2.1
  levels A and AA (`support/accessibility.ts`).

The demo certificate and template are read-only for the tests. The designer and
the sample data tests work on a throwaway copy of the template (`acc-*`), made
through the REST API in `beforeAll` and deleted in `afterAll`. The tests never
save a form: they check that the backend still has the blueprint and sample
data it had.

## Layout

- `tests/support/config.ts`: the addresses (`BACKEND_URL`, `FRONTEND_URL`),
  the admin account and the demo paths.
- `tests/support/backend.ts`: the REST helpers (`api`, `getItem`, `createItem`,
  `deleteItem`, `cloneTemplate`, `loginToken`).
- `tests/support/auth.ts`: `loginAs(context)`, which sets Aurora's `auth_seven`
  cookie. The value is the backend's JWT, signed with react-router's
  `createCookie` as `@plone/react-router` does, using `COOKIE_SECRET`
  (`default` when unset, as in the dev server).
- `tests/support/navigation.ts`: `openPage(page, url)`, which waits for the
  app to hydrate before the tests click.
- `tests/support/accessibility.ts`: `expectNoAccessibilityViolations(page)`.

## Configuration

- `BACKEND_URL` (default `http://localhost:8080/Plone`): the demo backend.
- `FRONTEND_URL` (default `http://localhost:3100`): the Aurora frontend.
- `COOKIE_SECRET`: the secret of the frontend, when it is not `default`.

The backend must have the demo content: `make create-site` in `../backend`.

## Running locally

Run these from the `aurora` folder. The first time, install the browser:

```bash
make install-acceptance
```

Start the demo backend in `../backend` (`make start`), then the Aurora dev
server in its own terminal, and run the tests:

```bash
PLONE_API_PATH=http://localhost:8080/Plone pnpm dev
pnpm exec playwright test --ui
```

To run them headless, use `pnpm exec playwright test` (or
`make ci-acceptance-test`). Each run writes its report and traces under
`acceptance/results`, which is ignored by git.
