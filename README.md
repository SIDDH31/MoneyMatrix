This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

Create `.env.local` from `.env.example` on first setup and set a private `AUTH_SECRET`. Use
`MONGODB_URI=mongodb://127.0.0.1:27017/moneymatrix` for local accounts. Keep your existing
configuration if you already have one.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

The dev command checks the default local MongoDB connection before starting Next.js.
It reuses a running database or starts one with persistent storage in `.mongodb_data/`.
Other database URLs and production deployments require a separately managed MongoDB.
If the local database stops while the app is running, restart the dev command or run
`npm run db:start` in a second terminal. Keep the database running while using the app.

## Local AI advisor

The default provider is local, even when NVIDIA or Gemini keys are present.
Open **Ask AI Advisor** after signing in. The panel shows the model status.
The first question may take longer while the model loads.

MoneyMatrix uses LifeSync's Qwen2.5 1.5B Instruct Q4_K_M weights and pinned
llama.cpp CPU image. It mounts only the GGUF file, read-only, into a separate
Docker Compose project. It does not access LifeSync accounts or require that
app to be running. The local model has no tools or database credentials.

On Windows the automatic path is `%LOCALAPPDATA%\LifeSync\daily\coach\qwen.gguf`.
Elsewhere set `LOCAL_AI_MODEL_PATH` in `.env.local` to the absolute path of
your GGUF file. When the model is present, `npm run dev` starts the advisor
in the background and can start Docker Desktop on Windows. Set
`LOCAL_AI_AUTOSTART=0` to disable automatic startup.

- `npm run ai:start` starts the local service or checks an existing instance.
- `npm run ai:stop` removes only the MoneyMatrix advisor container and its network.
  The service stays available after Next.js exits until stopped.
- For production, run the service on the same host before `npm start`.
  The model API listens on `127.0.0.1:18081` and is accessible to other local
  processes. Do not publish that port on a network.

Chat is read-only. Simple requests for dashboard figures are answered directly
from the app's calculations and marked **From your dashboard**. For other
questions the advisor receives recent messages and a calculated
summary including budget categories and goal names. Recorded monthly totals
are separate from planned amounts. One local generation runs at a time,
with a 2,000-character question limit and a 320-token response limit.
Check answers against the dashboard. If Docker is unavailable, chat will
report the outage and the rest of the app will still work.

Cloud providers require an explicit `AI_PROVIDER=nvidia`, `gemini` or `custom`
and corresponding credentials. These send messages and the summary off the
MoneyMatrix server. Local mode never falls back to them.

## Checks

Run `npm ci` to install dependencies. Use `npm test` for unit tests and
`npm run test:accounts` for duplicate sign-up, interrupted onboarding, retry and
transaction isolation checks against a disposable database. Run `npm run lint`
and `npm run build` before release.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
