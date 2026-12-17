import { copyFile, mkdir, readdir, rm } from "node:fs/promises";

// Only these public files belong in the Workers upload and local preview.
const files = [
  "index.html",
  "style.css",
  "site.js",
  "sitemap.xml",
  "robots.txt",
  "fdbe2c4bdf5af2c1df020c863b36cb06.txt", // IndexNow ownership verification
  "assets/lc.svg",
  "assets/czekaj.mp3",
  "assets/lucas_czekaj.jpg",
  "assets/lucas-czekaj-midnight.jpg",
  "assets/golden-gate.webp",
  "assets/las-vegas.webp",
  "assets/fonts/inter.woff2",
  "assets/fonts/mono.woff2",
  "assets/fonts/Inter-LICENSE.txt",
  "assets/fonts/JetBrainsMono-LICENSE.txt",
];
for (const entry of await readdir("assets/projects", { withFileTypes: true })) {
  if (entry.isFile() && /^[a-z0-9-]+\.webp$/.test(entry.name)) {
    files.push(`assets/projects/${entry.name}`);
  }
}

await rm("dist", { recursive: true, force: true });
await mkdir("dist/assets/fonts", { recursive: true });
await mkdir("dist/assets/projects", { recursive: true });
for (const file of files) {
  await copyFile(file, `dist/${file}`);
}
console.log("Static site ready in dist/");
