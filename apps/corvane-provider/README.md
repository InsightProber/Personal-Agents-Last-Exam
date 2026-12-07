# Corvane provider portal

Self-contained PALE App package, version 1.0.0, Core API 1.2.0. Corvane is a fictional dental insurer; this App is the website it runs for clinics, seen from one practice's account. Every plan, member, claim and figure is synthetic, and procedures have plain names, not codes.

`src/contract.cjs` is the interface: the 22 operations, the 6 events, their error codes and every answer, reason and note text an operation returns. `tools.json` and `schemas/events.schema.json` are generated from it. `schemas/seed.schema.json` describes the data. Business logic lives in `src/`; `plugin.cjs` exports the standard hooks.

## Run locally

Requires Node.js 18 or newer and no package install. From the repository root:

```sh
node --test apps/corvane-provider/tests/business.test.cjs
node apps/corvane-provider/examples/run.cjs
npm run app:verify -- --app apps/corvane-provider
node apps/corvane-provider/tools/build-tools.cjs --check
```

Start the portal on the shared Web Host. It prints a link with an access token; a new run starts from `fixtures/minimal.json` at the time in `registry.json`:

```sh
node runtime/web/server.cjs --app corvane-provider \
  --registry apps/corvane-provider/registry.json \
  --run demo --state-dir .artifacts/corvane-provider/state --profile sandbox
```

`--profile scenario` allows the 16 reads only; `sandbox` allows all 22 operations. Infra loads other data into the same run with `env.load_seed` (with `virtual_now`; the account and people match `fixtures/binding.json`, so no binding is passed). `tests/fixtures/pages.seed.json` is the page-state seed used to build and test the pages; `tests/fixtures/README.md` says which record shows which state.

## Editing the interface

Change `src/contract.cjs`, then run `node tools/build-tools.cjs` in this folder and `node runtime/build-contracts.cjs` at the repository root. The business tests fail while `tools.json` or the event schema is out of date. Example scenes in `tests/fixtures/examples/` hold calls and their results on the page-state seed; `node tools/refresh-examples.cjs` rewrites the results from the implemented operations.

## Duplicate records

`contribution/dataset.json` sets `duplicate_records` to `allow`. Core treats two records whose bodies are equal once their `id` is removed as duplicates, and checks this after every write. The portal accepts the same claim, estimate request or message twice when the office sends it twice with different request IDs, and keeps both. With `reject`, the second, legitimate write would be refused. The delivered dataset itself contains no such duplicates.

## State and time

Money is integer cents. Business dates are `YYYY-MM-DD` in the seed's time zone (`America/Phoenix`); "today" is the date of the run's virtual clock there. Totals, service history, coverage status and estimate expiry are derived on every read and never stored. Writes carry `request_id` and `expected_version`; Core keeps receipts and the audit. Events arrive through `env.apply_event` at their `at` time, which moves the clock. `examples/scenario.json` posts a notice.

## Limits

A claim (`claims.submit`) or an estimate request (`estimates.request`) has 1 to 10 lines, like a paper claim form; more lines return `invalid_input` and nothing is stored. The proposal caps only the procedure lookup at 10 lines; the cap on claims and estimates is this package's addition.
