// Checks everything a search engine, an AI assistant or a link preview reads on this site.
// node tools/build-pages.mjs && node tools/check-search.mjs     (exit code 1 when something must be fixed)
import { readFileSync, existsSync, readdirSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";
import { SITE } from "./seo.mjs";

const HERE = dirname(fileURLToPath(import.meta.url));
const DIST = join(HERE, "..", "dist");
const pages = ["index.html", "work.html", "about.html", "3d-websites.html", "privacy.html", ...readdirSync(join(DIST, "work")).filter((f) => f.endsWith(".html")).sort().map((f) => `work/${f}`)];
const must = [];
const unseen = [];
const note = [];
const words = (s) => s.replace(/<(script|style|svg)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();
const attr = (tag, name) => (new RegExp(`\\s${name}="([^"]*)"`).exec(tag) || [])[1];
const seen = { title: new Map(), description: new Map() };
const linked = new Set();
const addressOf = (rel) => `/${rel.replace(/\.html$/, "").replace(/^index$/, "")}`;
const known = new Set([...pages.map(addressOf), "/services", "/contact"]);
const sitemap = readFileSync(join(DIST, "sitemap.xml"), "utf8");
const seo = readFileSync(join(HERE, "seo.mjs"), "utf8");
const list = seo.slice(seo.indexOf("const PROJECT = {"), seo.indexOf("const PAGE = {"));

for (const rel of pages) {
  const html = readFileSync(join(DIST, rel), "utf8");
  const where = addressOf(rel);
  const bad = (what) => must.push(`${where}: ${what}`);
  const main = (/<main[\s\S]*<\/main>/.exec(html) || [""])[0];

  // what Google shows
  const title = words((/<title>([^<]*)/.exec(html) || ["", ""])[1]);
  const description = words((/<meta\s+name="description"\s+content="([^"]*)"/.exec(html) || ["", ""])[1]);
  if (!title || title.length > 65) bad(`title is ${title.length} characters: "${title}"`);
  if (description.length < 110 || description.length > 165) bad(`description is ${description.length} characters`);
  for (const [kind, value] of [["title", title], ["description", description]]) {
    if (seen[kind].has(value)) bad(`same ${kind} as ${seen[kind].get(value)}`);
    seen[kind].set(value, where);
  }
  if (attr((/<link rel="canonical"[^>]*>/.exec(html) || [""])[0], "href") !== `${SITE}${where}`) bad("canonical address is wrong or missing");
  const hidden = /<meta name="robots" content="noindex"/.test(html); // online, but not shown yet
  if (hidden) unseen.push(where);
  if (sitemap.includes(`<loc>${SITE}${where}</loc>`) === hidden) bad(hidden ? "hidden page stands in sitemap.xml" : "missing in sitemap.xml");
  if (rel.startsWith("work/")) {
    const slug = rel.slice(5, -5);
    if (!new RegExp(`\\n  "?${slug}"?: \\[`).test(list)) bad("no search title and description in tools/seo.mjs");
    if (!existsSync(join(DIST, "assets/share", `${slug}.jpg`))) bad("no share picture: run python3 tools/pictures.py");
  }

  // the order of the headings
  const heads = [...html.matchAll(/<h([1-6])[^>]*>([\s\S]*?)<\/h\1>/g)].map((m) => [Number(m[1]), words(m[2])]);
  if (heads.filter(([n]) => n === 1).length !== 1) bad("needs exactly one h1");
  heads.forEach(([n, text], i) => {
    if (!text) bad(`empty h${n}`);
    if (i && n > heads[i - 1][0] + 1) bad(`heading jumps from h${heads[i - 1][0]} to h${n} at "${text.slice(0, 40)}"`);
  });

  // pictures, files and links
  for (const [tag] of html.matchAll(/<img\s[^>]*>/g)) {
    if (attr(tag, "alt") === undefined) bad(`picture without alt text: ${attr(tag, "src")}`);
    if (!attr(tag, "width") || !attr(tag, "height")) bad(`picture without a size: ${attr(tag, "src")}`);
  }
  const local = (address) => posix.normalize(address.startsWith("/") ? address : posix.join(posix.dirname(`/${rel}`), address));
  for (const m of html.matchAll(/\s(?:src|poster|data-poster|data-later)="([^"#]+)"/g)) {
    if (!/^(https?:|data:)/.test(m[1]) && !existsSync(join(DIST, local(m[1].split("?")[0])))) bad(`file not found: ${m[1]}`);
  }
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const one of m[1].split(",")) {
      const file = one.trim().split(/\s/)[0].split("?")[0];
      if (!existsSync(join(DIST, local(file)))) bad(`file not found: ${file}`);
    }
  }
  for (const m of html.matchAll(/<a\s[^>]*href="([^"]+)"/g)) {
    if (/^(https?:|mailto:|#)/.test(m[1])) continue;
    const to = local(m[1].split("#")[0]).replace(/\.html$/, "").replace(/\/index$/, "/");
    linked.add(to);
    if (!known.has(to)) bad(`link leads nowhere: ${m[1]}`);
  }

  // structured data and previews
  const data = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
  if (data.length !== 1) bad(`${data.length} blocks of structured data`);
  data.forEach((m) => {
    try {
      JSON.parse(m[1]);
    } catch {
      bad("structured data does not parse");
    }
  });
  for (const name of ["og:title", "og:description", "og:image", "og:url"]) if (!html.includes(`property="${name}"`)) bad(`missing ${name}`);
  for (const name of ["robots", "twitter:card", "twitter:image"]) if (!html.includes(`name="${name}"`)) bad(`missing ${name}`);

  // the house rules, on the words people can read
  const text = `${title} ${description} ${words(main)}`;
  if (/[\u2013\u2014]/.test(text)) bad("long dash in the text");
  const banned = /\b(revolutionary|cutting-edge|next-level|game-changing|synergy|world-class|passionate about)\b/i.exec(text);
  if (banned) bad(`banned word: ${banned[0]}`);
  if (/(\+91|\b[6-9]\d{4}[ -]?\d{5}\b)/.test(text)) bad("looks like a phone number");
  if (words(main).split(" ").length < 150) note.push(`${where}: only ${words(main).split(" ").length} words`);
}
for (const rel of pages) if (rel !== "index.html" && !unseen.includes(addressOf(rel)) && !linked.has(addressOf(rel))) must.push(`${addressOf(rel)}: no other page links to it`);
for (const file of ["robots.txt", "llms.txt", "favicon.ico", "assets/share/home.jpg", "assets/share/icon-512.png"]) if (!existsSync(join(DIST, file))) must.push(`missing file: ${file}`);

console.log(`${pages.length} pages checked${unseen.length ? `, online but hidden from search: ${unseen.join(", ")}` : ""}`);
console.log(must.length ? `Fix these ${must.length}:\n  ${must.join("\n  ")}` : "Nothing to fix.");
if (note.length) console.log(`Worth a look:\n  ${note.join("\n  ")}`);
process.exitCode = must.length ? 1 : 0;
