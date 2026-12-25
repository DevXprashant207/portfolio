# Prashant Thakur Portfolio

## Local development

The frontend and API run as separate processes during development:

1. Copy `.env.example` to `.env` and set `GITHUB_TOKEN`. The Node API reads this server-only file; never add a token to frontend variables or commit it.
2. Run `npm run api:dev` in one terminal.
3. Run `npm run dev` in a second terminal and open the Vite URL.

The GitHub token is read only by `server/github-site.mjs`. Create a fine-grained token restricted to public data, with no additional repository or user permissions. The API returns public contributions, public repository metadata, public profile counts, and public events only. It does not request `read:user`, so private and internal contribution counts are not included.

## Production

Run `npm run build`, then `npm start`. The Node server serves the built `dist` directory and the same-origin `/api/github` and `/api/writing` endpoints. The repository also includes Vercel serverless API routes and a multi-stage [Dockerfile](Dockerfile). See the [deployment guide](deploy/DEPLOYMENT.md) for `prashantdev.site`.

GitHub responses are cached for 30 minutes by default. The last successful public response is written atomically to `.cache/github-public.json`; in production, set `GITHUB_CACHE_FILE` to a durable mounted-volume path to retain it across restarts. Requests are timed out and rate-limited. If refresh fails, the server returns the last successful response with a stale marker. The browser also keeps a per-browser last-success fallback. Without `GITHUB_TOKEN` and without a prior cache, the portfolio remains usable and links directly to the public GitHub profile.

`PORT` defaults to `4179`. `GITHUB_USERNAME`, `MEDIUM_USERNAME`, `GITHUB_CACHE_TTL_SECONDS`, and `GITHUB_CACHE_FILE` can be overridden through server environment variables.

## Checks

Run `npm test` for server smoke checks and `npm run build` for TypeScript and production bundle validation.
