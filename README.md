# Ne yesem?

Personal meal recommender. See `CLAUDE.md`.

## Run locally
1. `cp .env.example .env.local` and fill in a Postgres URL and the first admin's username/password.
2. `npm install && npm run dev`, then log in with the admin credentials (this creates the admin account).

## Deploy (Vercel, free)
1. Import the repo in Vercel.
2. Add the Neon Postgres integration (sets `DATABASE_URL`).
3. Set `ADMIN_USERNAME` and `ADMIN_PASSWORD`, deploy, log in once, then change the password in Profile.

`npm test` runs the engine and recipe checks. `npm run verify-nutrition` checks the nutrition table against USDA.
