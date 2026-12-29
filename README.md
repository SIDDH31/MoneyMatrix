This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Create `.env.local` from `.env.example` on first setup and set a private `AUTH_SECRET`. Use
`MONGODB_URI=mongodb://127.0.0.1:27017/moneymatrix` for local accounts. Keep your existing
configuration if you already have one.

When running a production build, set `AUTH_URL` to the site's origin, including
the scheme and port if applicable. For local `npm start` this is usually
`http://localhost:3000`. Use a generated `AUTH_SECRET` and keep it consistent
across restarts. The development database listens on loopback.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

The dev command checks the default local MongoDB connection before starting Next.js.
It reuses a running database or starts one with persistent storage in `.mongodb_data/`.
Other database URLs and production deployments require a separately managed MongoDB.
If the local database stops while the app is running, restart the dev command or run
`npm run db:start` in a second terminal. Keep the database running while using the app.

## Cloud AI

The server uses Google Gemini 3.5 Flash-Lite by default. Set `GEMINI_API_KEY`
in the hosting service's secret manager or in `.env.local` for development.
Use `AI_PROVIDER=gemini` and leave `AI_MODEL` unset for the tested model.
End users do not need provider accounts, keys, Docker or a model download.
If the key is absent, signed-in users can still ask for dashboard figures.

Direct lookups run in MoneyMatrix. General questions require an adult profile
and confirmation before each send. Only the current question and general instructions
go to the provider. No profile, transaction history, earlier chat, or financial
snapshot is forwarded. Questions containing numbers or likely identifiers are
blocked. Filters cannot detect all personal information. Never enter private data.
Limits are 5 approved attempts per minute and 50 per UTC day per account.
Set project-level spending limits and monitor usage on the provider side.

Read [Google's terms](https://ai.google.dev/gemini-api/terms) before launch.
Offer this service only to adults in supported regions. Use paid service where
required, including the EEA, Switzerland and UK. The adult check is self-reported.
Check applicable privacy, age assurance and data retention requirements before
opening registrations. The provider's own data policies apply.

## Using the dashboard

Transactions record cash flow. The history includes all dates and displays 40
entries per page. Filters apply across the full history. Monthly cards use all
entries in the current UTC calendar month, regardless of the selected page.

Update bank balances and outstanding debts in Settings, and other holdings in
Investments. These balances determine net worth. Logging an expense or a goal
contribution leaves account balances unchanged. Goals complete when the saved
amount reaches the target. Withdrawals can reopen them.

## Checks

Run `npm ci` to install dependencies. Use `npm test` for unit tests and
`npm run test:accounts` for duplicate sign-up, interrupted onboarding, retries,
balances, pagination and transaction isolation checks against a disposable database.

Run `npx playwright install chromium` once, then `npm run verify` to run lint,
unit tests, account checks, the production build and the browser check in sequence.
To repeat just the browser check after building, run `npm run test:site`.
To use installed Google Chrome instead, set `$env:TEST_BROWSER_CHANNEL='chrome'`
in PowerShell. The script runs the production build on a temporary loopback port
with a fresh database and session secret. It covers registration, sign-in,
onboarding, balance edits, goal contributions and withdrawals, asset removal,
transaction filters, student mode, mobile navigation, news and public pages.
The default advisor check tests dashboard lookups and the consent step without calling Google. Setting `TEST_LIVE_AI=1` and exporting `GEMINI_API_KEY` also tests one public educational question against Gemini.

## Deployment checklist

1. Choose a Node.js host with a server runtime for Auth.js, server actions and
   API routes. The app was tested with Node 24. Use `npm ci` with dev dependencies
   during the build, then `npm run build` and `npm start`. Next reads the host's
   `PORT`. Run `npm run verify` in a separate test environment before rollout.
2. Provision persistent MongoDB reachable from the app server. Set `MONGODB_URI`
   with the database name and a database user able to create indexes and read
   and write the app's collections. Configure backups. Local accounts and data
   stay on the laptop unless you explicitly migrate them. Keep production separate
   from test data. Skip `db:seed` on production.
3. Set `AUTH_URL` to the public HTTPS origin. Generate a new `AUTH_SECRET` once
   using `openssl rand -base64 32` and store it in the host's secret settings.
   Keep the values consistent across replicas. Keep environment files, database
   directories and model weights out of the release.
4. Set `GEMINI_API_KEY` server-side and verify a general question in staging.
   If migrating, remove the old local provider setting and model overrides.
5. Configure HTTPS and request limits at the hosting gateway. Preserve the
   public host and scheme. Keep authenticated responses private and allow
   streaming on `/api/chat`. Test registration, login, setup, a transaction,
   student mode, sign-out and the advisor with a staging account. Restart the
   server and confirm that the account and records persist before going live.
