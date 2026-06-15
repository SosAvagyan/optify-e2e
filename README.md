# Optifly Flow — E2E Test Framework

End-to-end tests for the Optifly **Flow** board, built with **Playwright** +
**Cucumber (BDD)** using the **Page Object Model**.

Target under test:
`https://demo.optiflydev.com/schedules/3576/W25/flow`

## Stack

- [Playwright](https://playwright.dev/) (`playwright`) — browser automation
- [@cucumber/cucumber](https://github.com/cucumber/cucumber-js) — BDD/Gherkin runner
- Node's built-in `node:assert/strict` — assertions (no extra deps)

## Setup

```bash
npm install
npx playwright install chromium   # one-time browser download
cp .env.example .env              # then edit if needed
```

## Running

```bash
# Run the whole suite
npm test                              # every scenario (default profile)
npm run test:headed                   # same, but with a visible browser

# Run a SINGLE test case by its tag - the simple, scalable way.
# Works for ANY case with no per-test script, e.g. @tc01 ... @tc200:
npm test -- --tags @tc01
npm test -- --tags @tc03
```

> **Adding a new test case (e.g. TC-03):** create `features/tc03_*.feature`,
> tag its scenario(s) `@tc03`, and add any new steps under
> `features/step_definitions/`. New `.feature` files are auto-discovered - you do
> **not** need to register them or add a script in `package.json`. Just run
> `npm test -- --tags @tc03`.

HTML report is written to `reports/cucumber-report.html`.

### Useful env vars (see `.env.example`)

- `HEADLESS=false` — watch the browser.
- `SLOWMO=300` — slow actions down (ms) for debugging.

## What each test verifies

### TC-01 — Flow page loads with correct context (fully verified)

- The Flow board URL is loaded.
- The schedule title is **"Test Schedule"**.
- The **Flow** tab is active.
- Fleet group headers **"OF 21A"** and **"OF 320"** are visible.
- At least one sector is rendered on the timeline.

### TC-02 — Move a sector by 5 minutes

Confirmed app behavior: selecting a sector and pressing **←/→** opens a
confirmation modal ("Change Sectors Time across full season") stating the time
**"will be increased/decreased by 5 minutes"**, with **Cancel** / **Update**.

The default (non-destructive) scenarios:

- **Right nudge** → assert the modal says *increased by 5 minutes*, then **Cancel**.
- **Left nudge** → assert the modal says *decreased by 5 minutes*, then **Cancel**.
- **Cancel** → assert the sector time is unchanged.

These prove the exact 5-minute increment in both directions **without mutating**  
**the shared demo schedule**.

## Selector notes / maintenance

Confirmed against the live DOM (Angular app):

- **Login inputs** have accessible labels (`Username`/`Password`); `LoginPage`
uses `getByLabel(...)` with a stable id fallback (`#text-field-0/1`).
- **Login button**: `getByRole('button', { name: /login/i })`.
- **Fleet headers**: `.group-row__label` (text `OF 21A`, `OF 320`).

## Known environment caveat

The demo schedule (`3576`) is **shared**. Another active session editing it can
raise a *"schedule was updated … Please refresh"* modal. `FlowPage.open()` calls
`dismissConcurrencyWarning()` to handle it best-effort, but heavy concurrent
editing on the demo can still cause occasional flakiness — this reflects the
real TC-11 (concurrent-edit) behavior, not a framework bug.