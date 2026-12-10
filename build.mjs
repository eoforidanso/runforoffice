// Builds the site into dist/. Run: node build.mjs
// SITE_URL is the address the site is served from (GitHub Pages sets it).
import { readFileSync, writeFileSync, rmSync, mkdirSync, cpSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";

const HOME = "https://votelauffer.com";
const url = (process.env.SITE_URL || HOME).replace(/\/+$/, "");
const read = f => readFileSync(new URL(f, import.meta.url), "utf8");
const out = new URL("dist/", import.meta.url);

rmSync(out, { recursive: true, force: true });
mkdirSync(out);

let html = read("index.html").replaceAll(HOME, url);
const files = {
  "styles.css": read("styles.css"),
  "settings.js": read("settings.js").replace(HOME, url),
  "site.js": read("site.js")
};

// A typing slip in settings.js should stop the build, not break the live site
const win = {};
new Function("window", files["settings.js"])(win);
for (const f of [win.SITE.heroPhoto, win.SITE.davidPhoto].filter(Boolean))
  if (!/^https?:/.test(f) && !existsSync(new URL(f, import.meta.url))) throw new Error(`settings.js names a missing photo: ${f}`);

// Version each file so visitors never see an old copy
for (const [name, text] of Object.entries(files)) {
  const tag = createHash("sha256").update(text).digest("hex").slice(0, 8);
  if (!html.includes(`"${name}"`)) throw new Error(`index.html does not use ${name}`);
  html = html.replace(`"${name}"`, `"${name}?v=${tag}"`);
  writeFileSync(new URL(name, out), text);
}
writeFileSync(new URL("index.html", out), html);
cpSync(new URL("favicon.svg", import.meta.url), new URL("favicon.svg", out));
cpSync(new URL("images/", import.meta.url), new URL("images/", out), { recursive: true });
console.log(`Built dist/ for ${url}`);
