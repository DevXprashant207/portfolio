# Production deployment: prashantdev.site

The app is prepared for the existing Vercel DNS target and also includes a portable Node container. Vercel serves the Vite `dist` output and runs `/api/github` and `/api/writing` as Node functions. The local and container server serves the same routes on port `4179`.

## Host requirements

- A Linux host or container platform that can run the included Dockerfile.
- A persistent volume mounted at `/app/data` for the GitHub cache.
- A server secret named `GITHUB_TOKEN`.
- DNS control for `prashantdev.site` and `www.prashantdev.site`.

## Vercel (current DNS target)

1. Import the `DevXprashant207/portfolio_` repository into the Vercel project already attached to this domain. Keep the root directory at the repository root, Node.js at 22.x, build command `npm run build`, and output directory `dist`. The included `vercel.json` sets these build values.
2. Create a new fine-grained personal access token for public data only, then add it in Vercel Project Settings → Environment Variables as a **Secret** for Production under the key `GITHUB_TOKEN`. Add it to Preview only if previews should make live GitHub requests. Keep `GITHUB_USERNAME=DevXprashant207` and `MEDIUM_USERNAME=pt264doc` as regular server variables if overriding the defaults.
3. Deploy the project and verify `/`, `/api/github`, `/api/writing`, and the resume PDF. The serverless API uses platform memory and `/tmp` for cache fallback; public API responses also carry CDN cache headers. The browser keeps a last-success cache.
4. In Vercel Domains, attach both `prashantdev.site` and `www.prashantdev.site`, make the apex `https://prashantdev.site` canonical, and redirect `www` to the apex. The current DNS resolves to Vercel, but the apex currently redirects to `www`; change that project-level redirect so the canonical link, sitemap, and deployed URL agree.

## Build and run on a Linux host

1. If moving away from Vercel, point the apex domain's A/AAAA records at the host. Point `www` to the apex with a CNAME, or configure both names to reach the same proxy.
2. Build from the repository root:

   ```sh
   docker build -t prashant-portfolio:latest .
   ```

3. Create a persistent Docker volume and run the app. Supply `GITHUB_TOKEN` through the host's secret manager; do not put it in an image, frontend variable, or committed file.

   ```sh
   docker volume create prashant-portfolio-cache
   docker run -d \
     --name prashant-portfolio \
     --restart unless-stopped \
     --env PORT=4179 \
     --env GITHUB_USERNAME=DevXprashant207 \
     --env MEDIUM_USERNAME=pt264doc \
     --env GITHUB_CACHE_FILE=/app/data/github-public.json \
     --env GITHUB_TOKEN="$GITHUB_TOKEN" \
     --mount source=prashant-portfolio-cache,target=/app/data \
     --publish 127.0.0.1:4179:4179 \
     prashant-portfolio:latest
   ```

4. Terminate HTTPS at the host or reverse proxy and route both domains to `127.0.0.1:4179`. Redirect `www.prashantdev.site` to the canonical `https://prashantdev.site` URL. Provision a valid certificate for both names before enabling the redirect.
5. Verify `/healthz`, `/`, `/api/github`, `/api/writing`, and the resume PDF after deployment. Set the platform health check to `/healthz`.

The reverse proxy must preserve the `Host` header and forward `X-Forwarded-Proto`. The Node server does not trust forwarded client IP headers for rate limiting.

## GitHub token

1. In GitHub, open **Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token**.
2. Name it `prashantdev.site portfolio`, set an expiry (30 days is a good starting point), and choose the `DevXprashant207` personal account as resource owner.
3. Keep account and organization permissions at **No permissions**. Keep repository permissions at **No permissions**; GitHub fine-grained tokens receive read-only access to public repositories by default. If GitHub shows the required default `Metadata: Read-only`, leave that read-only permission in place. Do not grant `Contents`, `Issues`, `Pull requests`, `Administration`, or write access.
4. Generate and copy the token once. In Vercel **Project → Settings → Environment Variables**, create `GITHUB_TOKEN`, paste the token as its value, select type **Secret**, and target **Production**. Save and redeploy so the function receives it. Do not paste the token into chat, source files, build arguments, or a `VITE_*` variable.
5. After deployment, check `/api/github` and confirm the response contains public data. Rotate the token before it expires. If a token has been pasted into chat or another shared place, revoke it and create a replacement before configuring Vercel.

The application never sends the token to the browser. Public activity is cached for 30 minutes, with stale server cache and browser cache fallbacks when GitHub is unavailable. If the secret is absent, the site still loads and the activity panel links to the public profile. GitHub’s GraphQL guidance says fine-grained tokens have read access to public repositories by default; no broader private-account scope is needed for this public-only integration ([GitHub GraphQL authentication](https://docs.github.com/en/graphql/guides/forming-calls-with-graphql)). Vercel Secret values are write-only after saving and changes require a redeployment ([Vercel environment variable docs](https://vercel.com/docs/environment-variables/sensitive-environment-variables), [Vercel deployment docs](https://vercel.com/docs/environment-variables/managing-environment-variables)).

## Platform notes

For a container platform, use the Dockerfile, listen on the assigned `PORT`, mount durable storage at `/app/data`, and attach `prashantdev.site` and `www.prashantdev.site` to the service. For a static-only platform, this Node API must be deployed as a same-origin proxy or adapter; publishing `dist` alone does not provide the GitHub integration.
