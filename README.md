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
- `npm run check:workers` runs the build and a Cloudflare deployment dry run for
  `www-czekaj-us`. It leaves the live site and DNS untouched.

The current hosting files, including `CNAME`, remain in place. Only `dist/`
is intended for Workers. Keep the social image URL in both sets of metadata
in sync when changing the preview artwork.
