import { Miniflare } from "miniflare";
import { parseArgs } from "node:util";
import config from "../wrangler.json" with { type: "json" };

export function createPreview(host = "127.0.0.1", port = 0) {
  return new Miniflare({
    host,
    port,
    cf: false,
    enableDevRegistry: false,
    workers: [
      {
        config: {
          name: config.name,
          compatibilityDate: config.compatibility_date,
          assets: config.assets,
        },
        // Miniflare requires a script even when static assets handle every request.
        legacy: { serviceWorkerScript: 'addEventListener("fetch", () => {})' },
      },
    ],
  });
}

if (import.meta.main) {
  const { values } = parseArgs({
    options: {
      host: { type: "string", default: "127.0.0.1" },
      port: { type: "string", default: "8787" },
    },
  });
  const port = Number(values.port);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error("Use a port between 1 and 65535.");
  }
  const preview = createPreview(values.host, port);
  await preview.ready;
  console.log(`Local preview: http://${values.host}:${port}/`);
}
