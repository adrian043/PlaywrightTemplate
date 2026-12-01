# Playwright Template

A starter for UI + API + DB test automation with Playwright and TypeScript. It is a stripped-down copy of a
real project: the structure, config, fixtures and helpers are kept, and the application-specific
code is replaced by one small example per layer.

## Quick start

```bash
npm install
npx playwright install chromium
cp .env.example .env        # then fill it in
npm run typecheck
npx playwright test --project=api
```

The example specs target placeholder URLs and selectors, so they will not pass until you adapt them.

## Structure

```
playwright.config.ts   projects: ui, api, db (independent - no dependencies between them)
globalSetup.ts         logs in once for UI runs and saves .auth/admin.json
globalTeardown.ts      removes the saved session
pages/                 one page object per screen (locators private, actions public)
models/                typed shapes of the data tests create
utilities/             commonMethods, grid helper, API helpers, test-data loader
src/db/                MySQL and PostgreSQL clients and config
test-data/ui|api/      JSON data; API data is per environment (dev.json, ...)
tests/fixtures/        auth fixture (logged-in page + cleanup), DB fixtures
tests/ui|api|db/       specs
tests/helpers/         shared setup code that creates prerequisite data
```

## Conventions

- **Page objects:** specs never touch locators. Copy `pages/example-page.ts` for each new screen.
- **Fixtures:** UI specs import `test` from `tests/fixtures/auth.ts`, which gives a logged-in `page` and a `cleanup(fn)` helper.
  Register cleanup right after creating data so it runs even when the test fails.
- **Unique names:** build test data with `commonMethods.uniqueNumber()` so runs do not collide.
- **Known server bugs in API data:** add `"skip": "<reason>"` to an entry in `test-data/api/<env>.json` and
  call `test.skip(!!data.x.skip, data.x.skip)` in the spec. Delete the field to run the test again.
- **Environment data:** add a file per environment under `test-data/api/` and select it with `API_ENV`.

## Environment variables

See [.env.example](.env.example). `.env` is gitignored.

| Variable | Purpose |
| --- | --- |
| `BASE_URL` | Application base URL, with a trailing slash |
| `ADMIN_USERNAME`, `ADMIN_PASSWORD` | Login used by `globalSetup` |
| `HEADED` | `true` = visible, maximized browser; otherwise headless (as in CI) |
| `SLOW_MOTION` | Milliseconds between browser actions |
| `API_ENV` | Which `test-data/api/<env>.json` to load (default `dev`) |
| `MYSQL_*`, `DB_*`, `POSTGRES_PORT`, `TIMEOUT` | Database tests |

## Running

```bash
npx playwright test --project=ui     # UI only
npx playwright test --project=api    # API only
npx playwright test --project=db     # DB only
npx playwright test                  # everything
npm run allure:report                # build the Allure report
```

To watch a UI run: set `HEADED=true` in `.env` (the CLI `--headed` flag alone does not change the
viewport or the global-setup browser).

## Starting a new project from this template

1. Copy the folder, delete `.git`, run `git init`.
2. Change the `name` in `package.json`.
3. Fill in `.env`, then adapt `pages/login-page.ts` and `utilities/commonMethods.ts`
   (`authorize`, `confirmPopup`) to your application. Everything else builds on those.
4. Replace `pages/example-page.ts`, `models/example-model.ts` and the example specs and test data.
5. Delete what you do not need (for example `src/db`, `tests/db` and the `db` project, if there is no database layer).
6. Set the CI/CD variables in GitLab.
