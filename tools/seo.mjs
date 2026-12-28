// Search layer of the site: titles and descriptions for Google, share cards, structured data,
// sitemap.xml, robots.txt, llms.txt and clean links. build-pages.mjs calls it for every page.
// Rule: say only what the page itself shows. Nothing in here changes how a page looks.
import { writeFileSync, readFileSync, existsSync } from "node:fs";
import { createHash } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

export const SITE = "https://codeconstellation.in";
const FILMS_SINCE = "2026-12-28"; // when the website films went online
const INDEXNOW = "c7e41f0a9b3d4c62a5f8e17d20b96c34"; // public by design: proves to Bing that the site is ours
const EMAIL = "codeconstellation.business@gmail.com";
const ABOUT_US =
  "Code Constellation is a creative technology studio in Tamil Nadu, India, working worldwide. One team designs, builds and grows brands: brand identity, websites, 3D and motion, AI automation, CRM and search.";

/* ---------- What Google shows for each page ----------
   Project: [what it is, description, shorter name if the title gets too long]. The title becomes "AURELLE: jewellery website design | Code Constellation". */
const PROJECT = {
  aurelle: ["jewellery website design", "Jewellery website design for a diamond ring. One film runs from raw gold to the finished ring on a hand, and your scroll plays it."],
  "under-construction": ["3D fashion website", "A 3D fashion website for a work jacket, built like a house by 41 tiny builders. Scroll through 31 days on site and do seven of the jobs yourself."],
  poppio: ["soda branding and 3D website", "Brand identity, packaging and 3D website design for a tropical prebiotic soda, made from scratch: name, logo, four flavours and their can labels."],
  "seven-deserts": ["3D spice brand website", "A 3D website for a spice brand, told as seven deserts. Each one is a spoon of ground spice, big enough to fly through and draw in."],
  neige: ["hotel website design", "Hotel website design for an alpine resort inside a snow globe. Go through the glass, walk into the resort and end up back at the same window."],
  "somebody-lives-here": ["3D property website", "A 3D real estate website where a house is lowered onto its plot with the people still inside. Your scroll drives the crane. Too fast, and the soup spills."],
  "commit-city": ["your GitHub as a 3D city", "A 3D web app that turns a GitHub profile into a living city. Every repository is a building, and the busier the code, the busier the streets."],
  "the-morning-of": ["3D ring website", "A 3D jewellery website. Choose a date and a place, and it works out the real sunrise of that morning and sets it under a diamond."],
  "catalogue-concierge": ["AI for jewellers", "An AI sales assistant for jewellery shops. It answers questions with product cards, and the prices are worked out by code, not guessed."],
  solenne: ["yacht charter website design", "Yacht charter website design that starts under the water. Scroll up through the light, along the hull, over the deck and out to the bow."],
  "pull-the-thread": ["3D knitwear website", "A 3D website for a wool brand. One red thread becomes booties, a dinosaur, mittens, a scarf, a sweater and a blanket while you pull it."],
  aeris: ["residential tower website", "Real estate website design for a tower on its own island. The camera comes in from the sea, goes through one home and out to a pool 160 metres up."],
  "tesla-roadster": ["unofficial 3D car page", "An unofficial product page for the Tesla Roadster, built around a real-time 3D model visitors can open, rotate and scan in X-ray."],
  kesar: ["saffron brand website design", "Food brand website design for Kashmiri saffron. One film shows why it costs what it does, from a field at dawn to two grams sealed in crystal."],
  sidera: ["luxury watch website design", "Luxury watch website design. The dial is cut from a meteorite, so the site starts with the fall and ends on a wrist at golden hour."],
  "instant-lead-reply": ["AI for clinics", "AI automation that reads every clinic enquiry, replies in the lead's own language and tells the team who to call first. Built with n8n and a simple CRM."],
  attar: ["perfume website design", "Perfume website design, told through what goes into the bottle: petals, a copper still, one drop, and three bottles at the end."],
  kaamos: ["3D cabin website", "A website for a glass cabin under the northern lights. The first half is a film you scroll through, the second is a live 3D cabin you can walk around."],
  "pearl-pop": ["bubble tea brand and website", "A bubble tea brand and ordering website where the order form is the drink. Tap the bowls, watch the cup fill up, then seal it and send it."],
  aerie: ["penthouse website design", "Luxury real estate website design for one penthouse, 412 metres up. Start on wet stone at dusk and climb 88 floors, until the clouds are below you."],
  "audit-to-proposal": ["AI website audit", "An AI tool that reads a homepage and returns a one-page website audit, with a quote from the page behind every point it makes."],
  arca: ["canyon hotel website design", "Hotel website design for a canyon hotel that is not built yet. One scroll goes from bare dirt on day 1 to five lit suites on day 365."],
  vespera: ["villa branding and website", "Brand identity and real estate website design for nine terraced villas on Chennai's coast, made to sell the place before anyone visits."],
  "enquiry-to-site-visit": ["AI for real estate", "An AI sales assistant for real estate. It answers property enquiries with residences that fit the budget and books the site visit."],
  "pixel-worlds": ["3D villages in the browser", "Three small 3D villages made of tiny cubes, running in the browser. Walk around, change the weather, pet the cats and find nine golden lanterns."],
  cascada: ["rainforest villa website", "Hospitality website design for a small house beside a waterfall. Scroll through a year of building and watch one raw room become a suite."],
  "sanjai-portfolio": ["3D portfolio website", "A personal portfolio website where an AI-made 3D head floats in a live sky, keyed in real time in the browser with WebGL.", "Sanjai"],
  "breathe-out": ["interactive 3D website", "An interactive 3D world where you are the wind. Fly around a small island where windmills, sails, flags, balloons and kites wake up as you pass."],
};
const PAGE = {
  about: ["About Code Constellation | Creative technology studio, India", "Code Constellation is a creative technology studio founded by Sanjai K in Tamil Nadu, India. One team for brand, websites, 3D, AI automation and growth."],
  work: ["Work: 3D websites, brands and AI projects | Code Constellation", "Websites, brand identities, 3D worlds and AI automations by Code Constellation. Open the projects, from jewellery and hotels to property, food and clinics."],
  "3d-websites": ["3D website design and development studio | Code Constellation", "We design and build 3D websites for brands worldwide: live 3D scenes, products people can turn, and films that play as you scroll. See some we built."],
  privacy: ["Privacy | Code Constellation", "How Code Constellation handles your details: what the contact form saves, how visits are counted, and how to have your data corrected or deleted."],
};
/* The same seven services, in the same words, as the "This is our thing" section of the home page. */
const SERVICES = [
  ["Brand strategy", "We find the idea, the angle and the reasons people should care.", "brand strategy, pitch decks"],
  ["Brand identity", "A distinctive look, voice and personality that feel unmistakably yours.", "visual identity, logo design, brand guidelines"],
  ["Websites and products", "Websites, ecommerce and SaaS products, designed and engineered to feel clear and work smoothly.", "web design, web development, ecommerce, SaaS products"],
  ["AI and automation", "Useful AI agents, practical integrations and connected workflows that take repetitive tasks off your plate.", "AI agents, workflow automation"],
  ["3D and motion", "Dimensional product visuals, motion design and AI films that bring your brand story to life.", "3D visuals, motion design, AI films"],
  ["CRM and operations", "Customer journeys, revenue operations and the systems that keep your business moving.", "CRM systems, revenue operations"],
  ["Growth and search", "SEO, AI search, analytics and optimization. Understand what works, then make it work harder.", "SEO, AI search, analytics"],
];

/* ---------- small helpers ---------- */
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const plain = (s) => s.replace(/<[^>]*>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
const ld = (graph) => `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": graph }).replace(/</g, "\\u003c")}</script>`;
const urlOf = (rel) => `${SITE}/${rel.replace(/\.html$/, "").replace(/^index$/, "")}`;

/* ---------- When did a page really change? ----------
   page-dates.json remembers a fingerprint of the words and pictures of every page. Only when those
   change does the page get a new date, for the sitemap and for Google. Nobody has to keep dates by hand. */
const DATES_FILE = join(dirname(fileURLToPath(import.meta.url)), "page-dates.json");
const DATES = existsSync(DATES_FILE) ? JSON.parse(readFileSync(DATES_FILE, "utf8")) : {};
const print = (data) => createHash("sha1").update(data).digest("hex").slice(0, 10);
const today = () => new Date(Date.now() + 5.5 * 3600e3).toISOString().slice(0, 10); // the day in India
function dateOf(rel, html) {
  const main = (/<main[\s\S]*<\/main>/.exec(html) || [html])[0];
  const pictures = [...main.matchAll(/\bsrc="([^"?]+)/g)].map((m) => m[1].split("/").pop());
  const mark = print(plain(main) + pictures.join());
  if (!DATES[rel] || DATES[rel].mark !== mark) DATES[rel] = { mark, date: today() };
  return DATES[rel].date;
}

/* The questions and answers that stand on a page, for Google and AI assistants. */
const questions = (html) =>
  [...html.matchAll(/<summary>([\s\S]*?)<\/summary>\s*<div class="faq-body">([\s\S]*?)<\/div>/g)].map((m) => ({ "@type": "Question", name: plain(m[1]), acceptedAnswer: { "@type": "Answer", text: plain(m[2]) } }));

const STUDIO = { "@id": `${SITE}/#studio` };
const studioShort = { "@type": "Organization", ...STUDIO, name: "Code Constellation", url: `${SITE}/`, logo: `${SITE}/assets/share/icon-512.png` };
const FOUNDER = {
  "@type": "Person",
  "@id": `${SITE}/about#sanjai`,
  name: "Sanjai K",
  jobTitle: "Founder and CEO",
  worksFor: STUDIO,
  sameAs: ["https://www.linkedin.com/in/sanjaikumar1322/", "https://www.instagram.com/sanjai.builds/"],
};
const studioFull = {
  "@type": "Organization",
  ...STUDIO,
  name: "Code Constellation",
  url: `${SITE}/`,
  logo: { "@type": "ImageObject", url: `${SITE}/assets/share/icon-512.png`, width: 512, height: 512 },
  image: `${SITE}/assets/share/home.jpg`,
  slogan: "From idea to orbit.",
  description: ABOUT_US,
  email: EMAIL,
  sameAs: ["https://www.instagram.com/codeconstellation/", "https://www.linkedin.com/company/code-constellations/"],
  contactPoint: { "@type": "ContactPoint", contactType: "sales", email: EMAIL, url: `${SITE}/contact` },
  address: { "@type": "PostalAddress", addressRegion: "Tamil Nadu", addressCountry: "IN" },
  areaServed: "Worldwide",
  founder: { "@id": FOUNDER["@id"] },
  knowsAbout: SERVICES.flatMap(([, , words]) => words.split(", ")),
  hasOfferCatalog: {
    "@type": "OfferCatalog",
    name: "Services",
    itemListElement: SERVICES.map(([name, description, words]) => ({ "@type": "Offer", itemOffered: { "@type": "Service", name, description, serviceType: words, provider: STUDIO, areaServed: "Worldwide" } })),
  },
};
const crumbs = (...steps) => ({
  "@type": "BreadcrumbList",
  itemListElement: steps.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
});
const webPage = (type, url, name, description, image, dateModified, more = {}) => ({
  "@type": type,
  "@id": `${url}#page`,
  url,
  name,
  description,
  inLanguage: "en",
  isPartOf: { "@id": `${SITE}/#website` },
  primaryImageOfPage: { "@type": "ImageObject", url: image },
  dateModified,
  ...more,
});
const shareCard = (url, title, description, image) => `<link rel="canonical" href="${url}" />
    <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="Code Constellation" />
    <meta property="og:url" content="${url}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(description)}" />
    <meta property="og:image" content="${image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${esc(title)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(description)}" />
    <meta name="twitter:image" content="${image}" />`;
const ICONS = `<link rel="icon" type="image/png" sizes="96x96" href="/assets/share/icon-96.png" />
    <link rel="apple-touch-icon" href="/assets/share/icon-180.png" />`;
const ICON_LINE = '    <link rel="icon" href="';

/* A page that is online but not shown yet: search engines are told to leave it out, and no list names it. */
export function makeSeo({ DIST, PROJECTS, TEAM, hidden = [] }) {
  const sharePicture = (name) => `${SITE}/assets/share/${existsSync(join(DIST, "assets/share", `${name}.jpg`)) ? name : "home"}.jpg`;
  const bySlug = Object.fromEntries(PROJECTS.map((p) => [p.slug, p]));
  const missing = PROJECTS.filter((p) => !PROJECT[p.slug]).map((p) => p.slug);
  if (missing.length) console.warn(`seo.mjs: add a search title and description for ${missing.join(", ")}`);
  const what = (p) => (PROJECT[p.slug] || [p.category.toLowerCase(), p.lead])[0];
  const pictures = {}; // page address -> its pictures, for the sitemap

  const dates = {}; // page address -> the day its words or pictures last changed

  function projectGraph(p, url, title, description) {
    const s = p.story || {};
    const film = (s.blocks || []).find((b) => b[0] === "film");
    const at = (file) => `${SITE}/assets/work/${p.slug}/${file}`;
    const files = [];
    if (s.hero) files.push(at(`${s.hero[0]}.webp`));
    (s.blocks || []).forEach((b) => (b[0] === "pair" ? files.push(at(`${b[1][0]}.webp`), at(`${b[2][0]}.webp`)) : files.push(at(`${b[1]}.webp`))));
    pictures[url] = [`${SITE}/assets/${p.image}.webp`, ...files];
    return [
      webPage("WebPage", url, title, description, sharePicture(p.slug), dates[url], { mainEntity: { "@id": `${url}#project` } }),
      crumbs(["Home", `${SITE}/`], ["Work", `${SITE}/work`], [p.name, url]),
      {
        "@type": "CreativeWork",
        "@id": `${url}#project`,
        name: p.name,
        description: p.overview,
        disambiguatingDescription: s.note,
        genre: p.category,
        about: s.sector,
        keywords: (s.tags || []).join(", "),
        creator: STUDIO,
        dateCreated: "2026",
        image: [`${SITE}/assets/${p.image}.webp`, ...files.slice(0, 3)],
        ...(p.live ? { sameAs: p.live } : {}),
        ...(film
          ? { video: { "@type": "VideoObject", name: `${p.name}: the website film`, description: film[4], thumbnailUrl: at(`${film[1]}.webp`), contentUrl: at(`${film[1]}.mp4`), uploadDate: `${FILMS_SINCE}T00:00:00+05:30` } }
          : {}),
      },
      studioShort,
    ];
  }

  /* ---------- every generated page passes through here ---------- */
  function page(rel, html) {
    const path = rel.replace(/\.html$/, "");
    if (path === "404") return html.replace(ICON_LINE, `    <meta name="robots" content="noindex" />\n    ${ICONS}\n${ICON_LINE}`);
    const url = urlOf(rel);
    const ownTitle = plain(html.match(/<title>([^<]*)<\/title>/)[1]);
    const ownLead = plain(html.match(/<meta name="description" content="([^"]*)"/)[1]);
    const slug = path.startsWith("work/") ? path.slice(5) : "";
    const p = bySlug[slug];
    const [title, description] = p ? (PROJECT[slug] ? [`${PROJECT[slug][2] || p.name}: ${PROJECT[slug][0]} | Code Constellation`, PROJECT[slug][1]] : [ownTitle, ownLead]) : PAGE[path] || [ownTitle, ownLead];
    const image = sharePicture(p ? slug : path);
    const isHidden = hidden.includes(path);
    if (!isHidden) dates[url] = dateOf(rel, html);
    let graph;
    if (p) graph = projectGraph(p, url, title, description);
    else if (path === "work")
      graph = [
        webPage("CollectionPage", url, title, description, image, dates[url], {
          mainEntity: { "@type": "ItemList", numberOfItems: PROJECTS.length, itemListElement: PROJECTS.map((q, i) => ({ "@type": "ListItem", position: i + 1, name: `${q.name}: ${what(q)}`, url: `${SITE}/work/${q.slug}` })) },
        }),
        crumbs(["Home", `${SITE}/`], ["Work", url]),
        studioShort,
      ];
    else if (path === "about")
      graph = [
        webPage("AboutPage", url, title, description, image, dates[url], { mainEntity: STUDIO }),
        crumbs(["Home", `${SITE}/`], ["About", url]),
        { ...studioFull, employee: (TEAM || []).filter((m) => !/^Sanjai/.test(m.name)).map((m) => ({ "@type": "Person", name: m.name, jobTitle: m.role })) },
        FOUNDER,
      ];
    else if (path === "3d-websites")
      graph = [
        webPage("WebPage", url, title, description, image, dates[url], { mainEntity: { "@id": `${url}#service` } }),
        crumbs(["Home", `${SITE}/`], ["3D websites", url]),
        { "@type": "Service", "@id": `${url}#service`, name: "3D website design and development", serviceType: "3D website design", description, url, provider: STUDIO, areaServed: "Worldwide" },
        {
          "@type": "ItemList",
          name: "3D websites by Code Constellation",
          itemListElement: [...html.matchAll(/<li class="project-card"[\s\S]*?href="work\/([a-z0-9-]+)\.html"/g)].map(([, one], i) => ({ "@type": "ListItem", position: i + 1, name: `${bySlug[one].name}: ${what(bySlug[one])}`, url: `${SITE}/work/${one}` })),
        },
        { "@type": "FAQPage", "@id": `${url}#faq`, isPartOf: { "@id": `${url}#page` }, mainEntity: questions(html) },
        studioShort,
      ];
    else graph = [webPage("WebPage", url, title, description, image, dates[url]), studioShort];
    pictures[url] ||= [];
    const card = shareCard(url, p ? ownTitle : title, p ? p.lead : description, image);
    return html
      .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`)
      .replace(/<meta name="description" content="[^"]*"/, `<meta name="description" content="${esc(description)}"`)
      .replace(ICON_LINE, `    ${isHidden ? card.replace(/(<meta name="robots" content=")[^"]*/, "$1noindex") : card}\n    ${ld(graph)}\n    ${ICONS}\n${ICON_LINE}`);
  }

  /* ---------- the home page is written by hand; its tags sit between two markers ---------- */
  function home() {
    const file = join(DIST, "index.html");
    const html = readFileSync(file, "utf8");
    const start = "<!-- search:start (generated by tools/seo.mjs) -->";
    const end = "<!-- search:end -->";
    const a = html.indexOf(start);
    const z = html.indexOf(end);
    if (a < 0 || z < 0) throw new Error("search markers missing in index.html");
    const url = `${SITE}/`;
    const title = plain(html.match(/<title>([^<]*)<\/title>/)[1]);
    const description = plain(html.match(/<meta\s+name="description"\s+content="([^"]*)"/)[1]);
    const image = sharePicture("home");
    dates[url] = dateOf("index.html", html);
    faq = questions(html).map((q) => [q.name, q.acceptedAnswer.text]);
    const graph = [
      studioFull,
      FOUNDER,
      { "@type": "WebSite", "@id": `${SITE}/#website`, url, name: "Code Constellation", description: ABOUT_US, inLanguage: "en", publisher: STUDIO },
      webPage("WebPage", url, title, description, image, dates[url], { about: STUDIO }),
      { "@type": "FAQPage", "@id": `${url}#faq`, isPartOf: { "@id": `${url}#page` }, mainEntity: questions(html) },
    ];
    pictures[url] = [image];
    writeFileSync(file, `${html.slice(0, a + start.length)}\n    ${shareCard(url, "Code Constellation | From idea to orbit.", description, image)}\n    ${ld(graph)}\n    ${ICONS}\n    ${html.slice(z)}`);
  }
  let faq = [];

  /* ---------- the files that search engines and AI assistants read ---------- */
  function files() {
    const pages = [`${SITE}/`, `${SITE}/work`, `${SITE}/about`, ...(hidden.includes("3d-websites") ? [] : [`${SITE}/3d-websites`]), ...PROJECTS.map((p) => `${SITE}/work/${p.slug}`), `${SITE}/privacy`];
    writeFileSync(
      join(DIST, "sitemap.xml"),
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${pages
        .map((u) => `  <url><loc>${u}</loc><lastmod>${dates[u]}</lastmod>${(pictures[u] || []).map((i) => `<image:image><image:loc>${i}</image:loc></image:image>`).join("")}</url>`)
        .join("\n")}\n</urlset>\n`,
    );
    writeFileSync(
      join(DIST, "robots.txt"),
      `# Search engines and AI assistants are welcome to read and quote this site.
User-agent: *
Allow: /

User-agent: Googlebot
User-agent: Bingbot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: GPTBot
User-agent: PerplexityBot
User-agent: Perplexity-User
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: ClaudeBot
User-agent: Google-Extended
User-agent: Applebot
User-agent: Applebot-Extended
User-agent: meta-externalagent
User-agent: Amazonbot
User-agent: CCBot
Allow: /

Sitemap: ${SITE}/sitemap.xml
`,
    );
    const row = (p) => `- [${p.name}](${SITE}/work/${p.slug}): ${(PROJECT[p.slug] || ["", p.lead])[1]}${p.live ? ` Live: ${p.live}` : ""}`;
    const isLab = (p) => p.label === "Lab";
    writeFileSync(
      join(DIST, "llms.txt"),
      `# Code Constellation

> ${ABOUT_US}

- Name: Code Constellation
- Type: creative technology studio
- Tagline: From idea to orbit.
- Founder and CEO: Sanjai K
- Based in: Tamil Nadu, India. Clients: worldwide.
- Pillars: Build. Brand. Grow.
- How work starts: one focused project, then a monthly retainer if it helps.
- Contact: ${EMAIL}
- The projects listed here are self-initiated or lab work, and the brands in them are made up unless a page says otherwise.

## Pages

- [Home](${SITE}/): the studio, its services and common questions
- [Work](${SITE}/work): all ${PROJECTS.length} projects
- [About](${SITE}/about): mission, values, how we work and the team
${hidden.includes("3d-websites") ? "" : `- [3D websites](${SITE}/3d-websites): live 3D and film websites, how we build them and common questions\n`}- [Privacy](${SITE}/privacy): what the contact form saves and how visits are counted

## Services

${SERVICES.map(([n, d, w]) => `- ${n}: ${d} (${w})`).join("\n")}

## Websites and brands

${PROJECTS.filter((p) => !isLab(p)).map(row).join("\n")}

## Lab: AI automation, 3D and experiments

${PROJECTS.filter(isLab).map(row).join("\n")}

## Questions and answers

${faq.map(([q, t]) => `### ${q}\n\n${t}`).join("\n\n")}
`,
    );
    writeFileSync(join(DIST, `${INDEXNOW}.txt`), INDEXNOW);
    writeFileSync(DATES_FILE, `{\n${Object.keys(DATES).sort().map((k) => `  ${JSON.stringify(k)}: ${JSON.stringify(DATES[k])}`).join(",\n")}\n}\n`);
  }

  /* ---------- on Vercel the pages live at /work, not /work.html: point every link straight there ---------- */
  function cleanLinks(rels) {
    let n = 0;
    // /services and /contact are the homepage at that place: see "rewrites" in vercel.json and PLACES in site.js.
    const neat = (path) => path.replace(/\.html$/, "").replace(/\/index$/, "/");
    const spot = (path, hash) => (path === "/" && /^#(services|contact)$/.test(hash) ? `/${hash.slice(1)}` : path + (hash === "#top" ? "" : hash));
    // Every file gets a fingerprint of its content. Browsers may keep it for a year (vercel.json), and
    // the moment a file changes it has a new address, so nobody ever sees an old one.
    const prints = new Map();
    const stamp = (address, rel) => {
      const bare = address.split("?")[0];
      const path = decodeURIComponent(new URL(bare, `${SITE}/${rel}`).pathname);
      if (!prints.has(path)) prints.set(path, existsSync(join(DIST, path)) ? print(readFileSync(join(DIST, path))) : "");
      return prints.get(path) ? `${bare}?v=${prints.get(path)}` : address;
    };
    for (const rel of rels) {
      const file = join(DIST, rel);
      const own = neat(`/${rel}`);
      const html = readFileSync(file, "utf8")
        .replace(/\b(href|data-href)="([^"#?:]*?)\.html(#[^"]*)?"/g, (m, attr, path, hash = "") => {
          n += 1;
          return `${attr}="${spot(neat(new URL(`${path}.html`, `${SITE}/${rel}`).pathname), hash)}"`;
        })
        .replace(/\bhref="(#top|#services|#contact)"/g, (m, hash) => {
          if (rel === "404.html") return m; // shown at any address
          n += 1;
          return `href="${spot(own, hash)}"`;
        })
        .replace(/\b(src|href|poster|data-poster|data-later)="(?!https?:|data:)([^"#]+?\.(?:css|js|svg|png|jpg|webp|avif)(?:\?[^"]*)?)"/g, (m, attr, address) => `${attr}="${stamp(address, rel)}"`)
        .replace(/\bsrcset="([^"]+)"/g, (m, list) => `srcset="${list.split(",").map((one) => one.trim().split(/\s+/)).map(([address, ...size]) => [stamp(address, rel), ...size].join(" ")).join(", ")}"`);
      writeFileSync(file, html);
    }
    console.log(`clean links: ${n} in ${rels.length} pages`);
  }
  /* ---------- when a new version goes live: tell Bing and the other IndexNow engines what changed today ---------- */
  async function announce() {
    const fresh = Object.keys(dates).filter((url) => dates[url] === today());
    if (!fresh.length) return console.log("IndexNow: no page changed today");
    try {
      const answer = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: new URL(SITE).host, key: INDEXNOW, keyLocation: `${SITE}/${INDEXNOW}.txt`, urlList: fresh }),
        signal: AbortSignal.timeout(8000),
      });
      console.log(`IndexNow: ${fresh.length} pages, answer ${answer.status}`);
    } catch (error) {
      console.log(`IndexNow: not reached (${error.message}). The site goes live all the same.`);
    }
  }
  return { page, home, files, cleanLinks, announce };
}
