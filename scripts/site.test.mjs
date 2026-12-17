import assert from "node:assert/strict";
import { readdir, readFile } from "node:fs/promises";
import { test } from "node:test";
import { createPreview } from "./preview.mjs";

const home = "https://www.czekaj.us/";

test("Workers serves the public page, its assets and the shared social image", async (t) => {
  const preview = createPreview();
  t.after(() => preview.dispose());
  const request = (path) => preview.dispatchFetch("http://localhost" + path);
  const page = await request("/");
  assert.equal(page.status, 200);
  assert.doesNotMatch(page.headers.get("x-robots-tag") ?? "", /noindex|none/i);
  const html = await page.text();
  const image = html.match(/property="og:image"\s+content="([^"]+)"/)?.[1];
  const twitter = html.match(/name="twitter:image"\s+content="([^"]+)"/)?.[1];
  assert.ok(image);
  assert.equal(twitter, image);
  assert.equal(new URL(image).origin, new URL(home).origin);

  const keys = (await readdir("dist")).filter((file) =>
    /^[a-f0-9]{32}\.txt$/.test(file),
  );
  assert.equal(keys.length, 1, "Expected one IndexNow verification file");
  const verification = await request("/" + keys[0]);
  assert.equal(verification.status, 200);
  assert.match(verification.headers.get("content-type"), /^text\/plain/);
  assert.equal(await verification.text(), keys[0].slice(0, -4));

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
    if (path.endsWith(".mp3")) {
      assert.match(response.headers.get("content-type"), /^audio\/mpeg/);
    }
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

test("Search, social previews and the sitemap identify the same profile", async () => {
  const html = await readFile("dist/index.html", "utf8");
  const robots = await readFile("dist/robots.txt", "utf8");
  const sitemap = await readFile("dist/sitemap.xml", "utf8");
  assert.match(robots, /User-agent: \*\s+Allow: \/\s*$/im);
  assert.doesNotMatch(robots, /^Disallow:[ \t]*\/[ \t]*$/im);
  assert.ok(robots.includes("Sitemap: " + home + "sitemap.xml"));
  const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)];
  assert.deepEqual(urls.map((match) => match[1]), [home]);
  assert.equal(html.match(/rel="canonical"\s+href="([^"]+)"/)?.[1], home);

  const tags = html.matchAll(
    /<meta\s+(?:name|property)="([^"]+)"\s+content="([^"]+)"/g,
  );
  const meta = Object.fromEntries([...tags].map(([, key, value]) => [key, value]));
  assert.doesNotMatch(meta.robots, /noindex|nosnippet|none/i);
  assert.equal(meta["og:url"], home);
  const data = html.match(/<script type="application\/ld\+json">([^<]+)<\/script>/);
  assert.ok(data, "Missing JSON-LD profile");
  const graph = JSON.parse(data[1])["@graph"];
  const site = graph.find((node) => node["@type"] === "WebSite");
  const profile = graph.find((node) => node["@type"] === "ProfilePage");
  assert.equal(profile.isPartOf["@id"], site["@id"]);
  assert.equal(profile.url, home);
  assert.equal(site.url, home);
  const person = profile.mainEntity;
  assert.equal(person["@type"], "Person");
  assert.equal(person.name, meta.author);
  assert.equal(person.alternateName, meta["twitter:creator"]);
  assert.equal(profile.name, html.match(/<title>([^<]+)<\/title>/)[1]);
  assert.equal(profile.description, meta.description);
  for (const key of ["og", "twitter"]) {
    assert.equal(meta[key + ":title"], profile.name);
    assert.equal(meta[key + ":description"], profile.description);
  }

  // Check the static HTML a crawler gets, without requesting any project sites.
  const cards = [...html.matchAll(/<li class="(project|tool)" id="([^"]+)">([\s\S]*?)<\/li>/g)];
  assert.ok(cards.some(([, kind]) => kind === "project"));
  assert.ok(cards.some(([, kind]) => kind === "tool"));
  assert.equal(cards.length, html.match(/class="(?:project|tool)"/g).length);
  assert.equal(new Set(cards.map(([, , id]) => id)).size, cards.length);
  assert.equal(cards.length, profile.mentions.length);
  for (const [, kind, id, card] of cards) {
    const work = profile.mentions.find((item) => item["@id"] === home + "#" + id);
    assert.ok(work, "Missing project data for " + id);
    const [, href, name] = card.match(/<h3>\s*<a\s+href="([^"]+)"[^>]*>([^<]+)/);
    const url = new URL(href);
    url.search = "";
    assert.equal(work.name, name.trim());
    assert.equal(work.creator["@id"], person["@id"]);
    if (kind === "tool") {
      assert.equal(work["@type"], "SoftwareSourceCode");
      assert.equal(work.codeRepository, url.href);
      assert.match(url.href, /^https:\/\/github\.com\/[^/]+\/[^/]+$/);
      continue;
    }
    assert.equal(work.url, url.href);
    const repo = card.match(/class="source"\s+href="([^"]+)"/)?.[1];
    assert.equal(work.hasPart?.codeRepository, repo);
  }
});
