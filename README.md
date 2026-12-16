# www.czekaj.us

The homepage lives in `index.html`, `style.css` and `site.js`. The build copies
the public files into `dist/` for Cloudflare Workers Static Assets.

## Local preview

Use Node 26.12 or later in the 26.x line and run `npm ci` once.

- `npm run dev` builds the site and starts the local Workers runtime at
  [127.0.0.1:8787](http://127.0.0.1:8787/).
- For a phone on the same Wi-Fi, run `npm run dev -- --host <computer-LAN-IP>`
  with your computer’s private IPv4 address. Open the printed URL on the phone.
- After editing the source, run `npm run build` and refresh. Use Ctrl+C to stop the server.

## Checks

- `npm test` builds the site and checks asset delivery, share metadata and missing paths locally.
- `npm run check:workers` runs the same tests followed by a Wrangler dry run
  for `www-czekaj-us`. It leaves the live site and DNS untouched.

## Deploy on push

Connect the existing `www-czekaj-us` Worker to GitHub in **Settings → Builds**.
Use the following settings once the Wrangler project is on the production branch.

| Setting               | Value                  |
| --------------------- | ---------------------- |
| Repository            | `czekaj/www.czekaj.us` |
| Production branch     | `master`               |
| Root directory        | Repository root        |
| Build command         | `npm test`             |
| Deploy command        | `npx wrangler deploy`  |
| Non-production builds | Off                    |

Each push to `master` builds and tests the site before Wrangler uploads `dist/`.
The Git connection and branch triggers live in Cloudflare Workers Builds.
Check the current GitHub Pages publishing branch before merging changes there.

`wrangler.json` leaves custom domains and routes under dashboard control.
It disables the public `workers.dev` address and preview URLs. Manage the
site hostname under **Settings → Domains & Routes**. The existing `CNAME`
stays in the repository and is excluded from the Worker.
