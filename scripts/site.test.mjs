import assert from "node:assert/strict";
import { test } from "node:test";
import { createPreview } from "./preview.mjs";

test("Workers serves the public page, its assets and the shared social image", async (t) => {
  const preview = createPreview();
  t.after(() => preview.dispose());
  const request = (path) => preview.dispatchFetch("http://localhost" + path);
  const page = await request("/");
  assert.equal(page.status, 200);
  const html = await page.text();
  const image = html.match(/property="og:image"\s+content="([^"]+)"/)?.[1];
  const twitter = html.match(/name="twitter:image"\s+content="([^"]+)"/)?.[1];
  assert.ok(image);
  assert.equal(twitter, image);
  assert.equal(new URL(image).origin, "https://www.czekaj.us");

  const css = await (await request("/style.css")).text();
  const paths = new Set([
    "/style.css",
    "/site.js",
    "/robots.txt",
    "/sitemap.xml",
    new URL(image).pathname,
  ]);
  for (const [, file] of (html + css).matchAll(/"(assets\/[^"]+)"/g)) {
    paths.add("/" + file);
  }
  for (const path of paths) {
    const response = await request(path);
    assert.equal(response.status, 200, path);
    assert.ok((await response.arrayBuffer()).byteLength > 0, path);
  }

  for (const path of [
    "/missing",
    "/CNAME",
    "/package.json",
    "/scripts/build.mjs",
  ]) {
    assert.equal((await request(path)).status, 404, path);
  }
});
