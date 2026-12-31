// Generates the static About page, case-study pages and 404 page into dist/.
// The site stays buildless at runtime; run `node tools/build-pages.mjs` after
// editing content here. Only verified project facts belong in PROJECTS.
import { writeFileSync, mkdirSync, readFileSync, existsSync, openSync, readSync, closeSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { makeSeo } from "./seo.mjs"; // titles, share cards, structured data, sitemap, llms.txt

const DIST = join(dirname(fileURLToPath(import.meta.url)), "..", "dist");
const V = "61";
const EMAIL = "codeconstellation.business@gmail.com";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ------------------------------------------------------------------ */
/* Projects — verified content only. Unknowns are marked as awaiting.  */
/* ------------------------------------------------------------------ */
const PROJECTS = [
  {
    slug: "poppio",
    name: "Poppio",
    label: "",
    category: "Brand and 3D website",
    image: "project-poppio",
    alt: "The Poppio website on a laptop and a phone: the hero with two 3D soda cans, and the Guava Berry flavour",
    lead: "A tropical prebiotic soda brand made from scratch: the name, the logo, four flavours, their can labels and a scroll-driven 3D website.",
    live: "https://poppio.vercel.app/",
    cover: "Desktop hero and the Guava Berry flavour on a phone",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand, cans and 3D website"],
      ["Built with", "Next.js, React Three Fiber, GSAP, Lenis"],
      ["Year", "2026"],
    ],
    overview:
      "Product sites usually show the can in a photo. Here the four cans are real-time 3D objects, so the page can move them with the story: two cans in the hero, all four in the lineup, one falling through the clouds, then each flavour up close.",
    did: [
      "The brand: name, logo, four flavours and a can label for each.",
      "Real-time 3D cans with printed labels, metal rims and studio lighting.",
      "One scroll story: the hero pair becomes the lineup, then one can dives through layered clouds.",
      "A liquid logo that fills with a moving wave and rising bubbles.",
      "Flavour sections that change colour, can and copy as you scroll, plus a quick-pick grid.",
      "Tuned for phones, with lighter rendering and touch-friendly scrolling.",
    ],
    results: null,
    gallery: [
      ["shot-02-four", "Meet all four: the hero pair becomes the lineup"],
      ["shot-03-mobile", "On a phone: the hero and the dive"],
      ["shot-04-why", "Why it works: the facts in three numbers"],
      ["shot-05-pick", "Pick a side: the quick-pick grid"],
      ["shot-06-dive", "The dive"],
      ["shot-07-mango", "Mango Passion"],
      ["shot-08-dragon", "Dragon Blue"],
    ],
    story: {
      sector: "Food & Beverage",
      context: [
        "Poppio is a tropical prebiotic soda, built from scratch as a project of our own: four island flavours, 3g of plant fibre in every can and none of the usual nonsense.",
        "The brand had to feel as loud and sunny as the drink, and the website had to sell four cans without a single product photo.",
      ],
      solution: [
        "We built the brand around colour: one bold colour per flavour, a chunky vertical wordmark and hand-drawn fruit on every label.",
        "Then we put the real cans on the web as 3D objects. As you scroll, two cans become four, one falls through the clouds, and each flavour takes over the screen in its own colour.",
      ],
      tags: ["Brand identity", "Packaging design", "3D website", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand and 3D website"],
        ["Built with", "Next.js, React Three Fiber, GSAP, Lenis"],
      ],
      hero: ["photo-lineup", "The four Poppio cans on colour blocks in hard sunlight"],
      blocks: [
        ["full", "panel-wordmark", "The Poppio wordmark on orange", "2 / 1"],
        ["pair", ["photo-mango", "Mango Passion can with cut mango and passionfruit", "3 / 4"], ["photo-guava", "Guava Berry can with guava and strawberries", "3 / 4"]],
        ["full", "site-hero", "The Poppio website hero with two 3D cans", "16 / 9"],
        ["pair", ["photo-pineapple", "Pineapple Lime can with pineapple and lime", "3 / 4"], ["photo-dragon", "Dragon Blue can with dragon fruit and blueberries", "3 / 4"]],
        ["full", "panel-labels", "The four can labels, flat", "16 / 9"],
        ["full", "photo-hand", "A hand holding a Guava Berry can against a blue wall", "16 / 9"],
        ["full", "panel-mobile", "The website on a phone: hero, Guava Berry and the dive", "16 / 9"],
        ["full", "site-dive", "The dive: one can falls through the clouds", "16 / 10"],
      ],
      note: "Self-initiated. Product photography rendered with AI from the original can designs.",
    },
    notes: ["Self-initiated. Poppio was not commissioned by a client.", "Every image on this page is a real capture of the site."],
  },
  {
    slug: "tesla-roadster",
    name: "Tesla Roadster",
    label: "",
    unofficial: true,
    category: "Product page and real-time 3D",
    image: "project-roadster",
    alt: "The silver Roadster driving through a tunnel of blue light",
    lead: "A product page for the Roadster, built around a real-time 3D model visitors can open, rotate and scan.",
    live: "https://tesla-roadstar.vercel.app/",
    meta: [
      ["Type", "Unofficial, self-initiated"],
      ["Focus", "Product page and real-time 3D"],
      ["Built with", "Three.js, GSAP, Blender"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated product page for the Roadster, built around a real-time 3D model.",
    did: null,
    results: null,
    story: {
      sector: "Automotive",
      context: [
        "This is an unofficial study of a product page for the Roadster. A car like this sells on detail and motion: the doors, the wing and the way light moves across the body.",
        "Photographs and film can only show those moments one way. We wanted visitors to control them, in an ordinary browser, with nothing to install.",
      ],
      solution: [
        "The page is built around a real-time 3D model of the car. An 18-second sequence raises the doors, lifts the rear wing and fires the thrusters, with chapters and a scrubber to stop on any moment.",
        "In the 3D studio, visitors switch between four paint finishes, rotate and zoom, jump between five camera views and scan through the chassis in X-ray. If a device cannot run 3D, the page shows still photography instead.",
      ],
      tags: ["Art direction", "Website", "Real-time 3D", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Unofficial, self-initiated"],
        ["Built with", "Three.js, GSAP, Blender"],
      ],
      hero: ["photo-hero", "The silver Roadster driving through a tunnel of blue light"],
      blocks: [
        ["full", "site-hero", "The opening view: the Roadster at dusk in the mountains", "16 / 10"],
        ["full", "photo-saltflat", "The Roadster on a salt flat at blue hour", "16 / 9"],
        ["full", "site-doors", "Performance: the live 3D model raises its doors", "16 / 10"],
        ["pair", ["photo-doors", "The Roadster with both doors raised in a concrete gallery", "3 / 2"], ["photo-lightbar", "The front light bar and bonnet in the rain", "3 / 2"]],
        ["full", "site-studio", "The 3D studio: finishes, camera views and zoom", "16 / 10"],
        ["full", "panel-finishes", "Four finishes: pearl silver, carmine red, midnight blue and graphite", "16 / 9"],
        ["full", "photo-coast", "The Roadster on a coast road at golden hour, rear wing raised", "16 / 9"],
        ["full", "site-xray", "X-ray mode scanning through the carbon cabin cell", "16 / 10"],
        ["full", "panel-mobile", "The site on a phone: opening view, performance, studio and X-ray", "16 / 9"],
        ["full", "photo-drone", "The Roadster from above on a forest road at dusk", "16 / 9"],
      ],
      note: "Unofficial and self-initiated. Not commissioned by, affiliated with or endorsed by Tesla. The photography is rendered with AI. Everything else is a capture of the live site or its real-time 3D.",
    },
    notes: [
      "Unofficial and self-initiated. Not commissioned by, affiliated with or endorsed by Tesla.",
      "The photography is rendered with AI. Everything else is a capture of the live site or its real-time 3D.",
    ],
  },
  {
    slug: "vespera",
    name: "Vespera",
    label: "",
    category: "Brand and website",
    image: "project-vespera",
    alt: "A Vespera villa on a cliff above the sea at sunset",
    lead: "Nine terraced villas on Chennai's coast: an editorial brand and a website that sells the place before anyone visits.",
    live: "https://vespara-sales.vercel.app/",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand and website"],
      ["Built with", "Astro, GSAP, Lenis"],
      ["Year", "2026"],
    ],
    overview: "Vespera is a self-initiated project: nine terraced villas on East Coast Road, Chennai.",
    did: null,
    results: null,
    story: {
      sector: "Real Estate",
      context: [
        "We imagined Vespera as nine terraced villas that step 48 metres down a hillside to the Bay of Bengal, on East Coast Road in Chennai.",
        "Homes at this level sell on feeling: the light, the materials and the view. The website had to carry all of that before anyone visits the site.",
      ],
      solution: [
        "We gave Vespera an editorial identity: a didone serif, a quiet grotesque, a drawn monogram and a palette taken from travertine, bronze and smoked oak.",
        "The site reads like an architect's monograph, with a true-to-scale section drawing of the hillside, floor plans that redraw for each residence and a custom map of the coast.",
      ],
      tags: ["Brand identity", "Art direction", "Website", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand and website"],
        ["Built with", "Astro, GSAP, Lenis"],
      ],
      hero: ["photo-hero", "A Vespera villa on a cliff above the sea at sunset"],
      blocks: [
        ["full", "panel-monogram", "The Vespera monogram and wordmark", "2 / 1"],
        ["full", "site-hero", "The Vespera website hero at dusk", "16 / 10"],
        ["full", "site-section", "The site section: nine residences stepping down to sea level", "16 / 10"],
        ["pair", ["photo-interior", "A living room open to the sea", "3 / 2"], ["photo-materials", "Travertine, bronze and smoked oak", "3 / 2"]],
        ["full", "site-res01", "Residence 01: plan, section and details", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["pair", ["photo-wellness", "The lap pool and wellness rooms", "3 / 2"], ["photo-dining", "The dining pavilion at sunset", "3 / 2"]],
        ["full", "site-map", "A custom map of the coast", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone", "16 / 9"],
        ["full", "site-aerial", "The villas from above", "16 / 10"],
      ],
      note: "Self-initiated. Vespera is not a real development.",
    },
    notes: ["Self-initiated. Vespera is not a real development."],
  },
  {
    slug: "sanjai-portfolio",
    name: "Sanjai creative portfolio",
    label: "Lab",
    category: "Portfolio and WebGL hero",
    image: "project-sanjai",
    alt: "Sanjai's 3D head floating in a blue sky between the letters of his name",
    lead: "A personal portfolio where an AI-made 3D head floats in a live sky, keyed in real time in the browser.",
    live: "https://sanjaibuilds-portfolio-website.vercel.app/",
    meta: [
      ["Type", "Lab"],
      ["Focus", "Portfolio and WebGL hero"],
      ["Built with", "Astro, WebGL2, GSAP, Lenis"],
      ["Year", "2026"],
    ],
    overview: "A studio lab project: Sanjai K’s personal portfolio, built around a 3D head keyed live over an animated sky.",
    did: null,
    results: null,
    story: {
      sector: "Personal brand",
      context: [
        "This is Sanjai's own portfolio. A portfolio has a few seconds to show taste and skill before someone scrolls away, so the first frame had to do the work and still load fast on a phone.",
      ],
      solution: [
        "We generated two clips with AI, a 3D head on a magenta screen and a drifting sky, and composite them live on the GPU. A WebGL2 shader removes the magenta in real time, so the key colour, softness and spill can change in a config file without re-rendering any video.",
        "The oversized name sits between two canvases, the sky behind and the head in front, and the head follows the mouse. The site is also packaged as a template: a free tier with just the hero, which ships 36 KB of gzipped JavaScript before video, and a premium tier with all eight sections.",
      ],
      tags: ["Art direction", "Website", "WebGL", "AI video"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Lab"],
        ["Built with", "Astro, WebGL2, GSAP, Lenis"],
      ],
      hero: ["site-hero", "Sanjai's 3D head floating in a blue sky between the letters of his name"],
      heroPos: "40% 50%",
      blocks: [
        ["full", "panel-pipeline", "How the hero is made: a head clip and a sky clip, keyed live in the browser", "16 / 9"],
        ["full", "site-about", "About: a taped polaroid with a keyed video of Sanjai", "16 / 10"],
        ["full", "site-work", "Selected work", "16 / 10"],
        ["full", "site-skills", "The tools behind the work", "16 / 10"],
        ["full", "site-process", "Process: explore, design, develop, launch", "16 / 10"],
        ["full", "site-cta", "The closing call to action at dusk", "16 / 10"],
        ["full", "panel-mobile", "The site on a phone: hero, about, work and process", "16 / 9"],
      ],
      note: "Lab project. The head and sky are AI-generated video clips. Every image here is a capture of the live site or its source clips.",
    },
    notes: [
      "Lab project: Sanjai's own portfolio, also packaged as a template.",
      "Every image on this page is a capture of the live site or its source clips.",
    ],
  },
  {
    slug: "instant-lead-reply",
    name: "Instant lead reply",
    label: "Lab",
    category: "AI automation",
    image: "project-instant-lead-reply",
    alt: "A phone lighting up with a new message on a travertine clinic reception desk",
    lead: "An automation that reads every clinic enquiry, replies in the lead's own language and tells the team who to call first.",
    meta: [
      ["Type", "Lab"],
      ["Focus", "AI automation and CRM"],
      ["Built with", "n8n, Groq, Google Sheets, Gmail, Telegram"],
      ["Year", "2026"],
    ],
    overview: "We built a working lead desk for a fictional aesthetic clinic. In our final test run of 20 enquiries, the median reply took 2.3 seconds and the slowest took 4.5.",
    did: null,
    results: null,
    story: {
      sector: "Aesthetic clinic (fictional)",
      context: [
        "An enquiry that waits hours for a reply can go cold. A clinic team that is with patients all day cannot sit by the inbox.",
      ],
      solution: [
        "We built a system that answers each enquiry, logs it in a simple CRM, alerts the team and follows up once. It replies in English, Tamil, Hindi, Spanish and French, and in Tamil or Hindi typed in English letters. Urgent messages reach the team first and get a safe holding reply.",
        "The AI tags and scores the enquiry, then writes only the opening of the reply. Approved sentences cover the consultation, prices and booking, and code checks every opening before it is sent. In an early run a slow spreadsheet held one reply for 74 seconds, so we moved the reply ahead of the sheet.",
      ],
      tags: ["AI automation", "CRM", "Lead follow-up", "n8n"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Lab"],
        ["Built with", "n8n, Groq, Google Sheets, Gmail, Telegram"],
      ],
      hero: ["photo-hero", "A phone lighting up with a new message on a travertine clinic reception desk"],
      heroPos: "70% 50%",
      blocks: [
        ["full", "panel-answered", "Answered in 2.3 seconds, the median reply time across 19 replies in our test run", "2 / 1"],
        ["full", "panel-flow", "One enquiry from form to follow-up. The reply goes out before the sheet is saved.", "16 / 9"],
        ["pair", ["photo-lead", "A lead reads the clinic's reply on her phone at night", "3 / 4"], ["photo-team", "The team's phone lights up with a new lead on the front desk", "3 / 4"]],
        ["pair", ["reply-emails", "The same system replying in English and Tamil.", "16 / 10"], ["telegram-alert", "Team alerts in Telegram. An urgent message is flagged first.", "16 / 10"]],
        ["full", "lead-sheet", "The CRM sheet after our final test run, one row per lead.", "16 / 9"],
        ["full", "test-results", "Results from our final test run of 20 sample enquiries.", "16 / 9"],
      ],
      note: "Lab project. Averlune Clinic, its leads and their messages are fictional. The photographs are AI-generated. Every screen here is from the working automation.",
    },
    notes: [
      "Built by us to show what we can do. Not client work.",
      "All numbers come from our own tests with sample enquiries.",
    ],
  },
  {
    slug: "audit-to-proposal",
    name: "Audit to proposal",
    label: "Lab",
    category: "AI research and sales ops",
    image: "project-audit-to-proposal",
    alt: "A printed one-page audit on a navy desk, one line marked in blue",
    lead: "A tool that reads a homepage and returns a one-page audit, with a quote from the page behind every point.",
    meta: [
      ["Type", "Lab"],
      ["Focus", "AI research and sales ops"],
      ["Built with", "Python, n8n, Groq, Google PageSpeed, Gmail, Google Sheets"],
      ["Year", "2026"],
    ],
    overview: "We built this for our own outreach. In our final test, ten runs on two of our own sites all ended with a one-page PDF, in 8.4 to 77.7 seconds each.",
    did: null,
    results: null,
    story: {
      sector: "Our own outreach",
      context: [
        "Before we pitch a company, someone should read its website properly. That takes time, and comments written in a hurry could be about anyone.",
      ],
      solution: [
        "We built a tool that takes one web address and returns a one-page audit with a proposal outline. It adds a row to a sheet and leaves a draft email with the PDF attached. It never sends anything. A person reads the draft and decides.",
        "Code reports what it can prove, such as links with no address behind them. One AI model comments on the wording, a second model checks those comments, and code looks up every quote on the page. In our first ten runs two audits stopped at that check, so we fixed it and ran ten more. All ten finished.",
      ],
      tags: ["AI research", "Sales ops", "Website audit", "n8n"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Lab"],
        ["Built with", "Python, n8n, Groq, Google PageSpeed, Gmail, Google Sheets"],
      ],
      hero: ["photo-hero", "A printed one-page audit on a navy desk, one line marked in blue beside a pencil"],
      heroPos: "80% 50%",
      blocks: [
        ["full", "panel-audit", "One address in, one audit out. Every point quotes the page it is about.", "2 / 1"],
        ["full", "panel-flow", "From one web address to a draft that waits for a person.", "16 / 9"],
        ["pair", ["photo-detail", "One line on the printed audit, marked in blue", "3 / 4"], ["photo-draft", "The draft email waits beside the printed audit, unsent", "3 / 4"]],
        ["pair", ["audit-page", "The audit for one of our own Lab sites.", "16 / 10"], ["gmail-draft", "The draft email, with the To field left empty.", "16 / 10"]],
        ["full", "quote-check", "From the recorded run. A quote that is not on the page never reaches the audit.", "16 / 9"],
        ["full", "test-results", "Results from our final ten test runs on two of our own sites.", "16 / 9"],
      ],
      note: "Lab project. Both audited sites are our own: Poppio, a soda brand we made up, and Sanjai's portfolio. The photographs are AI-generated. Every screen here is from the working automation.",
    },
    notes: [
      "Built by us to show what we can do. Not client work.",
      "All numbers come from our own test runs on our own sites.",
    ],
  },
  {
    slug: "catalogue-concierge",
    name: "Catalogue concierge",
    label: "Lab",
    category: "AI sales and ecommerce",
    image: "project-catalogue-concierge",
    alt: "A gold crescent pendant on pale travertine beside a phone showing the AURELLE concierge",
    lead: "A concierge that answers jewellery questions with product cards and prices worked out by code.",
    meta: [
      ["Type", "Lab"],
      ["Focus", "AI sales and ecommerce"],
      ["Built with", "n8n, Groq, Google Sheets, Telegram, Gmail, Python"],
      ["Year", "2026"],
    ],
    overview: "Customers ask on the website or on Telegram and get up to three product cards back. In our final test all 28 prices matched the formula, and the median reply took 1.3 seconds.",
    did: null,
    results: null,
    story: {
      sector: "Jewellery (made-up brand)",
      context: [
        "A jewellery shop hears the same questions all day: what fits my budget, is it in stock, what does it cost today. The price moves with the gold rate, so every answer takes a person, a calculator and some care.",
      ],
      solution: [
        "We built a concierge for AURELLE, a jewellery house we made up. A customer writes in a chat box on the catalogue page or on Telegram. The reply is a short opening and up to three cards, each with the photo, purity, weight, stock and today's price. Discounts, custom work and high quotes go to a person, with the whole chat.",
        "The AI reads the message and writes the opening. Code does everything with a number in it. It picks the pieces, works out each price from the shop's sheet and the gold rate of the day, and checks the opening before it is sent. When the AI guesses at a stone, a purity or a budget, code looks for it in the customer's own words first. If the day's rate is missing, the concierge quotes nothing and tells the team.",
      ],
      tags: ["AI concierge", "Ecommerce", "Telegram", "n8n"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Lab"],
        ["Built with", "n8n, Groq, Google Sheets, Telegram, Gmail, Python"],
      ],
      hero: ["photo-hero", "A gold crescent pendant on pale travertine beside a phone showing the AURELLE concierge with the pendant's product card"],
      heroPos: "34% 50%",
      blocks: [
        ["full", "panel-headline", "28 of 28 prices matched the formula, beside a list of the pieces quoted in the test.", "2 / 1"],
        ["full", "panel-flow", "The steps from a customer's message to product cards, with the points where code checks or a person takes over.", "16 / 9"],
        ["pair", ["web-chat", "The chat on the AURELLE page, answering a gift question with product cards.", "16 / 10"], ["telegram", "The same question answered on Telegram.", "16 / 10"]],
        ["pair", ["team-alert", "Telegram alerts to the team about a missing gold rate and a discount request.", "16 / 10"], ["rate-missing", "The reply when today's rate is missing. The price reads: To be confirmed.", "16 / 10"]],
        ["full", "price-check", "The price formula in a table, next to the prices the concierge quoted.", "16 / 9"],
        ["full", "test-results", "Results from the final test of 20 sample messages.", "16 / 9"],
      ],
      note: "Lab project. AURELLE is a jewellery house we made up. Its customers and their messages are fictional. The photographs are AI-generated. Every screen here is from the working automation.",
    },
    notes: [
      "Built by us to show what we can do. Not client work.",
      "All numbers come from our own tests with sample messages.",
    ],
  },
  {
    slug: "enquiry-to-site-visit",
    name: "Enquiry to site visit",
    label: "Lab",
    category: "AI sales and real estate",
    image: "project-enquiry-to-site-visit",
    alt: "A double-height living room high above the clouds at golden hour",
    lead: "A sales assistant that answers property enquiries with residences that fit and books the visit.",
    meta: [
      ["Type", "Lab"],
      ["Focus", "AI sales and real estate"],
      ["Built with", "n8n, Groq, Gmail, Google Sheets, Google Calendar, Telegram, Python"],
      ["Year", "2026"],
    ],
    overview: "A buyer sends an enquiry and gets an email with up to three residences, their floor plans and a button to book a viewing. In our final test the median reply took 5.2 seconds, and all 10 visits were booked in a free slot with no double booking.",
    did: null,
    results: null,
    story: {
      sector: "Real estate (made-up brand)",
      context: [
        "People ask about new homes at all hours. Each one wants to know what fits their budget, what is still for sale and when they can come to see it. Sales has to check the stock list, find the floor plans and agree on a time, one buyer after another. While that happens, the buyer is waiting.",
      ],
      solution: [
        "We built an enquiry desk for AERIE, a tower we made up. The buyer fills in a short form. The reply is an email with an opening line, up to three residences, their floor plans and a button to book a viewing. The booking page shows only times that are free in the calendar. When the buyer picks one, they get a confirmation, and sales gets an alert with what the buyer asked for and what to show. A reminder goes out the day before.",
        "The AI reads the message and writes the opening. Code does the rest. It picks only residences that are for sale, takes every price from the stock list and checks the opening before it is sent. If the buyer asks for a residence that is sold, the email says so and shows the closest ones. Questions about returns, visas or mortgages go to a person. So does every reservation.",
      ],
      tags: ["AI sales", "Real estate", "Booking", "n8n"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Lab"],
        ["Built with", "n8n, Groq, Gmail, Google Sheets, Google Calendar, Telegram, Python"],
      ],
      hero: ["photo-hero", "A double-height living room high above the clouds at golden hour"],
      heroPos: "50% 55%",
      blocks: [
        ["full", "panel-headline", "10 of 10 visits booked in a free slot, beside a list of the visits from the test.", "2 / 1"],
        ["full", "panel-flow", "The steps from an enquiry to a booked visit, with the points where code checks or a person takes over.", "16 / 9"],
        ["pair", ["reply-email", "The reply email from AERIE, with residence cards that show the floor, size, view and price.", "16 / 10"], ["booking-page", "The AERIE booking page, with the free days and times.", "16 / 10"]],
        ["pair", ["calendar", "A week in the sales gallery calendar with the booked visits.", "16 / 10"], ["sales-alert", "The Telegram alert to sales, with the visit time and what the buyer asked for.", "16 / 10"]],
        ["full", "floor-plans", "The four AERIE floor plans: one bedroom, two bedrooms, three bedrooms and the penthouse.", "16 / 9"],
        ["full", "test-results", "Results from the final test of 20 sample enquiries.", "16 / 9"],
      ],
      note: "Lab project. AERIE is a tower we made up. Its buyers and their enquiries are fictional. The residence photos are AI-generated. Every screen here is from the working automation.",
    },
    notes: [
      "Built by us to show what we can do. Not client work.",
      "All numbers come from our own tests with sample messages.",
    ],
  },
  {
    slug: "breathe-out",
    name: "Breathe Out",
    label: "Lab",
    category: "Interactive 3D world",
    image: "project-breathe-out",
    alt: "A dandelion letting its seeds go, with windmills behind it",
    lead: "You are the wind. Fly once around a small 3D island where windmills, sails, prayer flags, balloons, carp and kites wake up as you pass.",
    live: "https://breathe-out-3d.vercel.app/",
    liveLabel: "Play it live",
    meta: [
      ["Type", "Lab"],
      ["Focus", "Interactive 3D world"],
      ["Built with", "Three.js, WebGL, Blender, Web Audio"],
      ["Year", "2026"],
    ],
    overview: "A studio lab project: a small island in the browser where the visitor is the wind.",
    did: null,
    results: null,
    story: {
      sector: "Interactive world",
      context: [
        "Most websites are something you scroll. We wanted to make one you play: no rules, no score and nothing to lose. So we started with a question. What if you were the wind?",
        "People everywhere have made something beautiful for the wind, and given it their own name. Windmills, sails, prayer flags, balloons, carp streamers, giant kites. Without wind, all of them stand still. That became the whole idea.",
      ],
      solution: [
        "You press and hold to breathe in. When you let go, a dandelion lets go too, and you are flying. One breath takes you once around a small island: the Netherlands, the Swahili coast, the Himalaya, Cappadocia, Japan and Guatemala. In each place they call you by their own word for wind, and everything wakes up as you pass.",
        "The mills, homes, boats, animals and people were modelled in Blender, and no two windmills are the same. The light, the shadows, the moving cloth and the sound are all made live in the browser. More than 16,000 tulips bend when you fly over them, nine balloons fill and rise, and at the end you see the line you flew across the whole island.",
        "The whole world is a 9.4 MB download. It works with a mouse, a finger or the keyboard, and if you do nothing, the wind finds its own way.",
      ],
      tags: ["Art direction", "3D modelling", "WebGL", "Sound design"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Lab"],
        ["Built with", "Three.js, WebGL, Blender, Web Audio"],
        ["One round", "About two minutes"],
      ],
      hero: ["photo-letting-go", "A dandelion letting its seeds go at sunrise, with windmills and tulips behind it"],
      heroPos: "42% 50%",
      // "film": poster image, then the same file name as .webm and .mp4. case.js plays it only while it is on screen.
      blocks: [
        ["film", "film-one-round", "Flying over a hill of giant kites at sunset, under cloth letters that spell viento", "16 / 9", "A 17 second film of one round: seeds let go, tulips, prayer flags, a balloon filling, carp streamers and giant kites"],
        ["pair", ["photo-netherlands", "A windmill turning over rows of tulips", "3 / 4"], ["photo-swahili-coast", "A dhow with a full sail and a carved canoe on clear green water", "3 / 4"]],
        ["full", "photo-himalaya", "Lines of prayer flags between two dark peaks", "16 / 9"],
        ["full", "panel-six-names", "The six words for wind on cloth flags: wind, upepo, lung, rüzgâr, kaze and viento", "16 / 9"],
        ["pair", ["photo-cappadocia", "People waving at balloons as they rise over stone houses", "3 / 4"], ["photo-japan", "Carp streamers over a river with cherry trees and a red bridge", "3 / 4"]],
        ["full", "photo-guatemala", "Giant round kites over a hill at dusk", "16 / 9"],
        ["full", "panel-nine-kites", "Nine kites with nine different patterns", "16 / 9"],
        ["full", "panel-making", "One windmill in three steps: modelled in Blender, given wood, paint and cloth, and turning in the browser", "16 / 9"],
        ["full", "photo-the-way-you-went", "The whole island from above at sunset, with the line of one flight drawn over it", "16 / 9"],
        ["full", "panel-mobile", "The site on a phone: the start, the tulips, the river in Japan and the kites", "16 / 9"],
      ],
      note: "Lab project. The film is recorded from the live site. The photos were taken inside the same world with a virtual camera. The cloth letters and the bare windmill are rendered in Blender.",
    },
    notes: ["Lab project: self-initiated."],
  },
  {
    slug: "aurelle",
    name: "AURELLE",
    label: "",
    category: "Brand film and website",
    image: "project-aurelle",
    alt: "A solitaire diamond ring in an open ivory box with the AURELLE name inside the lid",
    lead: "A website for a diamond ring that begins with the raw gold. One film runs from the rock to the hand, and your scroll plays it.",
    live: "https://aurelle-rings.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "JavaScript, Canvas, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a fine jewellery house, built as one film that plays as you scroll.",
    did: null,
    results: null,
    story: {
      sector: "Jewellery",
      context: [
        "Most rings are sold with the same picture: one ring, turned slightly, on white. It shows the shape and leaves out everything that makes it worth the price.",
        "AURELLE is a jewellery house we made up to show the missing part. Where the gold was found, how hot it had to get, and how a stone ends up held by six small claws.",
      ],
      solution: [
        "The site is one continuous shot. A vein of gold breaks out of dark rock, melts at 1,064 °C and pours onto marble. A ring rises out of the liquid with its stone already in place, and the last frame is that ring on a hand.",
        "There is no play button. The page holds 761 frames and your scroll moves through them, forwards or backwards, at your own speed. Five short chapters appear over the film and leave before they get in the way.",
        "We designed the still frames first, then filmed the moves between them with AI. That is how the light can travel from a black cave to a white morning without a cut.",
      ],
      tags: ["Art direction", "AI film", "Scroll film website", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "JavaScript, Canvas, AI film"],
        ["Film", "32 seconds, 761 frames"],
      ],
      hero: ["photo-gold", "A gold nugget breaking out of black rock, with flakes of gold in the air"],
      blocks: [
        ["film", "film-aurelle", "A ring rising out of a pool of molten gold", "16 / 9", "A 17 second film of the site being scrolled: gold in rock, a crucible, the pour, the ring and the hand that wears it"],
        ["full", "photo-box", "The solitaire in an open ivory box, with AURELLE stamped in gold inside the lid", "16 / 9"],
        ["pair", ["photo-card", "A paper card with the AURELLE name in gold foil, next to a raw gold nugget", "3 / 4"], ["photo-casting", "Gold being poured into a small white marble mould", "3 / 4"]],
        ["full", "site-setting", "The Setting: the ring rises out of molten gold", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The first screen of the website on a laptop, on a walnut desk in the evening", "16 / 9"],
        ["pair", ["site-origin", "The Origin: gold in the rock", "16 / 10"], ["site-fusion", "The Fusion: the crucible at 1,064 degrees", "16 / 10"]],
        ["full", "photo-ring", "The solitaire on white silk in morning light", "16 / 9"],
        ["full", "site-solitaire", "The Solitaire: the ring on a hand, with one button", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: four of the chapters", "16 / 9"],
      ],
      note: "Self-initiated. AURELLE is not a real brand. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. AURELLE is not a real brand."],
  },
  {
    slug: "neige",
    name: "NEIGE",
    label: "",
    category: "Brand film and website",
    image: "project-neige",
    alt: "A snow globe with a chalet inside, on a windowsill at night",
    lead: "An alpine hotel inside a snow globe. You start at a windowsill, go through the glass, walk into the resort and end up back at the same window.",
    live: "https://neige-chalet.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "JavaScript, Canvas, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a chalet resort in the Swiss Alps, built as one film that plays as you scroll.",
    did: null,
    results: null,
    story: {
      sector: "Travel & Hospitality",
      context: [
        "Winter hotels all promise the same thing: a warm room with the cold outside. We wanted one picture that holds both.",
        "A snow globe does. NEIGE is an imagined Swiss chalet resort with 24 suites and a pool kept at 34 °C, and the whole place fits on a windowsill.",
      ],
      solution: [
        "The first scene is a snow globe by a window. As you scroll, the camera moves in until the glass is gone and the chalet is full size, with the valley around it. You follow the lamps past the pool and into the lounge.",
        "On the lounge windowsill stands the same snow globe. The last frame matches the first, so the film is a loop, and the hotel is somehow inside its own window.",
        "The page holds 958 frames and your scroll moves through them. The lettering has an early twentieth century feel, because in the story the house has been open since 1924.",
      ],
      tags: ["Art direction", "AI film", "Scroll film website", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "JavaScript, Canvas, AI film"],
        ["Film", "40 seconds, 958 frames"],
      ],
      hero: ["photo-globe", "A snow globe on a wooden windowsill, with a fire on one side and a lit tree on the other"],
      heroPos: "50% 58%",
      blocks: [
        ["film", "film-neige", "The chalet inside the snow globe, close up", "16 / 9", "A 21 second film of the site being scrolled: the globe, the valley, the resort, the lounge and the window again"],
        ["full", "photo-robe", "A white bathrobe with the NEIGE name in blue thread, on the edge of the steaming pool", "16 / 9"],
        ["pair", ["photo-key", "A brass room key on a walnut bar with the NEIGE name", "3 / 4"], ["photo-pool", "Steam over the heated pool, with the lounge lit behind it", "3 / 4"]],
        ["full", "site-globe", "The Globe: the camera is almost at the glass", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The first screen of the website on a laptop, in a cabin with snow outside", "16 / 9"],
        ["pair", ["site-valley", "The Valley: the glass has opened", "16 / 10"], ["site-lounge", "The Lounge: come in from the cold", "16 / 10"]],
        ["full", "photo-resort", "The chalet at night with snow falling", "16 / 9"],
        ["full", "site-stay", "Your Stay: back at the window", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: four of the chapters", "16 / 9"],
      ],
      note: "Self-initiated. NEIGE is not a real hotel. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. NEIGE is not a real hotel."],
  },
  {
    slug: "commit-city",
    name: "Commit City",
    label: "Lab",
    category: "3D web app",
    image: "project-commit-city-dusk",
    alt: "A dense city of blue towers on a floating island above the clouds, at dusk",
    lead: "Type a GitHub name and it becomes a city. Every repository is a building, and the busier the code, the busier the streets.",
    live: "https://commitcityapp.vercel.app/",
    liveLabel: "Build a city",
    meta: [
      ["Type", "Lab"],
      ["Focus", "3D web app"],
      ["Built with", "React, TypeScript, Three.js, GitHub API"],
      ["Year", "2026"],
    ],
    overview: "A studio lab project: a web app that turns any GitHub profile into a 3D city.",
    did: null,
    results: null,
    story: {
      sector: "Developer tools",
      context: [
        "A GitHub profile is a list. You can read the names of someone's projects and count their stars, and that is about all you feel.",
        "We wanted to see what years of work look like as a place.",
      ],
      solution: [
        "Every repository is a building, and more stars make it taller. The colour of the roof is the main language. Commits arrive as trucks, pull requests put up cranes, and open issues are fires that somebody should put out.",
        "You can turn day into night, play one year as a time-lapse, put two developers against each other or open a whole organisation. A small crew walks you through how to read it all, and every city comes with a card to share.",
        "The numbers are public data from GitHub. There is no login and nothing to install.",
      ],
      tags: ["Product design", "3D web app", "Data", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Lab"],
        ["Built with", "React, TypeScript, Three.js, GitHub API"],
      ],
      hero: ["photo-island", "One developer's city as a real model, floating above the clouds at dusk"],
      blocks: [
        ["film", "film-commit-city", "A city of towers at night", "16 / 9", "A short film of the app: the start page, one developer's city, the guide, and the lights going on at night"],
        ["pair", ["photo-street", "The middle of the city with its trucks and trees", "3 / 4"], ["photo-dusk", "Between the towers at dusk, with warm light in the windows", "3 / 4"]],
        ["full", "site-city", "One developer's city by day, with the numbers behind it", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-monitor", "The app on a monitor at night, above a city", "16 / 9"],
        ["pair", ["site-guide", "The guide: a small crew explains how to read a city", "16 / 10"], ["site-night", "The same city at night", "16 / 10"]],
        ["full", "site-battle", "A battle: two developers, two cities", "16 / 10"],
        ["full", "panel-mobile", "The app on a phone: start, guide, day and night", "16 / 9"],
      ],
      note: "Lab project. The screens and the film are captures of the app with public GitHub data. The photographs are made with AI. Commit City is not made or endorsed by GitHub.",
    },
    notes: ["Lab project: self-initiated. Not made or endorsed by GitHub."],
  },
  {
    slug: "solenne",
    name: "SOLENNE",
    label: "",
    category: "Brand film and website",
    image: "project-solenne",
    alt: "A white superyacht from above, sailing into a low sun",
    lead: "A superyacht charter site that starts under the water. You scroll up through the light, along the hull, over the deck and out to the bow.",
    live: "https://solenne-yacht.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "JavaScript, Canvas, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a yacht charter, built as one film that plays as you scroll.",
    did: null,
    results: null,
    story: {
      sector: "Yacht charter",
      context: [
        "Yacht sites usually open with a shot from a drone. It is a view nobody on board ever gets.",
        "SOLENNE is an imagined 62 metre yacht for twelve guests. We wanted the site to feel like arriving, so it begins where you would not expect: on white sand below the hull, with a manta ray passing.",
      ],
      solution: [
        "The film breaks the surface at sunset, follows the side of the yacht, shows the pool on the aft deck, goes through the salon and stops at the bow with the sun on the horizon. It has 669 frames, and your scroll decides the speed.",
        "The words stay short, because the view should do the work. Each stop gives the numbers a guest would ask for: length, guests, crew, range and the size of the pool.",
        "The typeface is wide and technical, closer to a ship's instruments than to a hotel menu. A thin line at the bottom shows how far you have come.",
      ],
      tags: ["Art direction", "AI film", "Scroll film website", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "JavaScript, Canvas, AI film"],
        ["Film", "28 seconds, 669 frames"],
      ],
      hero: ["photo-night", "The yacht at anchor after sunset, with every deck lit and the water glowing turquoise under the hull"],
      heroPos: "50% 55%",
      blocks: [
        ["film", "film-solenne", "The yacht from behind at sunset, with its pool lit", "16 / 9", "A 15 second film of the site being scrolled: the sea floor, the hull, the aft deck, the salon and the bow"],
        ["full", "photo-stern", "The SOLENNE name in lit steel letters on the stern, after sunset", "16 / 9"],
        ["pair", ["photo-card", "A navy card with the SOLENNE name on a teak table", "3 / 4"], ["photo-bow", "The bow at sunset", "3 / 4"]],
        ["full", "site-aft-deck", "Aft deck: a pool that faces the wake", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The website on a laptop, in a white room by the sea", "16 / 9"],
        ["pair", ["site-yacht", "The Yacht: length, guests and crew", "16 / 10"], ["site-salon", "The Salon: walnut, linen and the evening sea", "16 / 10"]],
        ["full", "photo-aft-deck", "The glass pool on the aft deck", "16 / 9"],
        ["full", "site-bow", "The Bow: one line and one button", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: four of the chapters", "16 / 9"],
      ],
      note: "Self-initiated. SOLENNE is not a real yacht. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. SOLENNE is not a real yacht."],
  },
  {
    slug: "aeris",
    name: "AERIS",
    label: "",
    category: "Brand film and website",
    image: "project-aeris",
    alt: "A curved white tower on a small tropical island",
    lead: "A residential tower on its own island. The camera comes in from the sea, goes through one home and out to a pool 160 metres up.",
    live: "https://aeris-island.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "JavaScript, Canvas, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for private island residences, built as one film that plays as you scroll.",
    did: null,
    results: null,
    story: {
      sector: "Real Estate",
      context: [
        "A property site usually splits a building into tabs: exterior, interior, amenities, location. It is tidy, and it never feels like being there.",
        "We imagined AERIS as 38 homes in a 45 floor tower on a private island. The balconies bend like the water around it, so we let the camera move like water too.",
      ],
      solution: [
        "One film does the whole visit. It comes in over the reef, reaches a balcony, passes through the living room and comes out beside a 22 metre pool. Then it pulls back, and the morning has turned into sunset.",
        "With 1,006 frames it is the longest film we have put on a page so far. It loads from rough to fine: a few frames first, then the ones in between, so you can start scrolling before all of it has arrived.",
        "On a laptop the words sit beside the tower. On a phone they move to the bottom, so the building keeps the middle of the screen.",
      ],
      tags: ["Art direction", "AI film", "Scroll film website", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "JavaScript, Canvas, AI film"],
        ["Film", "40 seconds, 1,006 frames"],
      ],
      hero: ["photo-sunset", "The AERIS tower on its island at sunset"],
      heroPos: "50% 42%",
      blocks: [
        ["film", "film-aeris", "The tower on its island, from the air", "16 / 9", "A 22 second film of the site being scrolled: the island, the balcony, the living room, the pool and the tower at sunset"],
        ["full", "photo-model", "A model of the tower on a travertine plinth with the AERIS name", "16 / 9"],
        ["pair", ["photo-book", "A linen book with the AERIS name, at the edge of the pool", "3 / 4"], ["photo-pool", "The infinity pool on the terrace", "3 / 4"]],
        ["full", "site-terrace", "The Terrace: a pool at the edge of the sky", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The first screen of the website on a laptop, in a white room by the sea", "16 / 9"],
        ["pair", ["site-tower", "The Tower: shaped by the waves around it", "16 / 10"], ["site-residence", "The Residence: every room faces the sea", "16 / 10"]],
        ["full", "photo-balcony", "A curved balcony with the living room behind it", "16 / 9"],
        ["full", "photo-living", "The living room, open to the sea on both sides", "16 / 9"],
        ["full", "site-enquire", "Enquire: the island at sunset", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: four of the chapters", "16 / 9"],
      ],
      note: "Self-initiated. AERIS is not a real development. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. AERIS is not a real development."],
  },
  {
    slug: "kesar",
    name: "KESAR",
    label: "",
    category: "Brand film and website",
    image: "project-kesar",
    alt: "A single purple saffron flower with three red threads, in morning light",
    lead: "A site for Kashmiri saffron that shows why it costs what it does. One film, from a field at dawn to two grams sealed in crystal.",
    live: "https://kesar-saffron.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "JavaScript, Canvas, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a saffron house in Kashmir, built as one film that plays as you scroll.",
    did: null,
    results: null,
    story: {
      sector: "Food & Beverage",
      context: [
        "Saffron is sold by the gram, usually in a small box that says very little about what is inside.",
        "KESAR is an imagined saffron house in Pampore, Kashmir, and it starts with the number that explains the price: 150,000 flowers for one kilo, with only three threads in each.",
      ],
      solution: [
        "The film opens on the field at sunrise and moves into a single flower. It lifts over the plateau at 1,600 metres, goes inside a carved walnut pavilion where the threads dry, and stops at a window with a crystal vial and a cup of tea.",
        "Every chapter gives one fact and stops. Colour works the same way: saffron red for the numbers, saffron gold for the one button that matters.",
        "The headings are set in a wide, sturdy typeface, so they hold their own against a whole field of purple.",
      ],
      tags: ["Art direction", "AI film", "Scroll film website", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "JavaScript, Canvas, AI film"],
        ["Film", "26 seconds, 620 frames"],
      ],
      hero: ["photo-field", "A field of saffron flowers at sunrise with snow on the mountains behind it"],
      heroPos: "50% 62%",
      blocks: [
        ["film", "film-kesar", "A saffron flower with three red threads", "16 / 9", "A 14 second film of the site being scrolled: the field, one flower, the pavilion, the drying threads and the vial"],
        ["full", "photo-tin", "A red KESAR tin on a marble counter, next to a pan of saffron rice", "16 / 9"],
        ["pair", ["photo-box", "A carved walnut gift box with a crystal vial of saffron inside", "3 / 4"], ["photo-threads", "A basket of saffron threads drying in front of an open window", "3 / 4"]],
        ["full", "site-flower", "The Flower: three threads, 150,000 flowers a kilo", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The first screen of the website on a laptop, on a pink marble table", "16 / 9"],
        ["pair", ["site-fields", "The Fields: grown on the plateau", "16 / 10"], ["site-source", "The Vial: sealed at the source", "16 / 10"]],
        ["full", "photo-pavilion", "A carved wooden pavilion in a field of saffron", "16 / 9"],
        ["full", "site-vial", "The last screen: two grams of Kashmir, sealed in crystal", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: four of the chapters", "16 / 9"],
      ],
      note: "Self-initiated. KESAR is not a real brand. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. KESAR is not a real brand."],
  },
  {
    slug: "sidera",
    name: "SIDERA",
    label: "",
    category: "Brand film and website",
    image: "project-sidera",
    alt: "A rose gold watch with a dial cut from a meteorite, on a watchmaker's bench",
    lead: "A watch with a dial cut from a meteorite. The site starts with the fall and ends on a wrist at golden hour.",
    live: "https://sidera-watches.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "JavaScript, Canvas, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a watch house, built as one film that plays as you scroll.",
    did: null,
    results: null,
    story: {
      sector: "Watches",
      context: [
        "An iron meteorite carries a pattern nobody can print. It formed while the metal cooled in space, over millions of years, and you only see it when the stone is cut.",
        "SIDERA is an imagined watch house that uses that pattern as a dial. The material already has a story, so the site only had to tell it in order.",
      ],
      solution: [
        "A fireball comes down over a desert at 72,000 km/h. The stone is found, cut and polished until the lines show. Then come the movement, the 40 mm rose gold case and a wrist in the same desert, at sunset.",
        "The page holds 837 frames and your scroll moves through them. The film goes from a black sky to bright sand, so the header and the chapter dots switch between light and dark ink by themselves to stay readable.",
        "The name is set in hairline capitals, about as thin as the marks on a dial.",
      ],
      tags: ["Art direction", "AI film", "Scroll film website", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "JavaScript, Canvas, AI film"],
        ["Film", "35 seconds, 837 frames"],
      ],
      hero: ["photo-stone", "The watch leaning on the meteorite in the desert at night, under the Milky Way"],
      heroPos: "50% 54%",
      blocks: [
        ["film", "film-sidera", "The watch, with its meteorite dial close up", "16 / 9", "A 19 second film of the site being scrolled: the fireball, the crater, the cut stone, the movement, the watch and the wrist"],
        ["full", "photo-case", "The watch in a walnut case, next to a slice of the same meteorite", "16 / 9"],
        ["pair", ["photo-back", "The back of the watch, with the SIDERA name engraved around the movement", "3 / 4"], ["photo-crater", "The meteorite lying in its crater at night", "3 / 4"]],
        ["full", "site-watch", "The Watch: cut from a fallen star", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-monitor", "The first screen of the website on a desk above a city at night", "16 / 9"],
        ["pair", ["site-fall", "The Fall: speed, metal and time", "16 / 10"], ["site-cut", "The Cut: sliced to reveal its crystal", "16 / 10"]],
        ["full", "photo-cut", "The meteorite sliced open, with its crystal pattern showing", "16 / 9"],
        ["full", "site-wrist", "The last screen: a star on your wrist", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: four of the chapters", "16 / 9"],
      ],
      note: "Self-initiated. SIDERA is not a real brand. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. SIDERA is not a real brand."],
  },
  {
    slug: "attar",
    name: "ATTAR",
    label: "",
    category: "Brand film and website",
    image: "project-attar",
    alt: "A square perfume bottle with a pink stone cap, standing in shallow water",
    lead: "A perfume told through what goes into it: petals, a copper still, one drop, and three bottles at the end.",
    live: "https://attar-perfume.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "Astro, GSAP, Lenis, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a rose perfume house: a scroll film, then a page of giant type and real objects.",
    did: null,
    results: null,
    story: {
      sector: "Fragrance",
      context: [
        "You cannot smell a website. Most perfume pages get around that with a famous face and a dress in slow motion.",
        "ATTAR is an imagined house that makes rose perfume, named after the old word for flower oil. We decided to show the work instead.",
      ],
      solution: [
        "The film follows the petals into a copper still, through the steam, down to a single drop and into the bottle. It has 790 frames, played by your scroll.",
        "After that the page goes quiet and very big. PETAL, STILL and DROP fill the screen in giant letters, with the objects standing in front of them.",
        "Three perfumes close the page: Lumière, Rose Damas and Ambre Nuit. Each bottle has a different stone for a cap, so you can tell them apart before you read a word.",
      ],
      tags: ["Brand identity", "Art direction", "AI film", "Scroll film website"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "Astro, GSAP, Lenis, AI film"],
        ["Film", "32 seconds, 790 frames"],
      ],
      hero: ["photo-collection", "Three perfume bottles with stone caps on blocks of travertine"],
      heroPos: "50% 52%",
      blocks: [
        ["film", "film-attar", "The bottle on a round stone, standing in water", "16 / 9", "A 20 second film of the site being scrolled: petals, the copper still, one drop, the bottles and the giant letters"],
        ["full", "photo-box", "The ATTAR box with the bottle beside it", "16 / 9"],
        ["pair", ["photo-hand", "A hand holding the bottle against a pink wall", "3 / 4"], ["photo-petals", "Rose petals falling into a copper still", "3 / 4"]],
        ["full", "site-petal", "Petal: giant letters with the real thing in front", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The website on a laptop, on a pink marble table", "16 / 9"],
        ["pair", ["site-still", "Still: copper, slow fire and steam", "16 / 10"], ["site-drop", "Drop: the bottle inside a ring of light", "16 / 10"]],
        ["full", "photo-atelier", "Copper stills steaming in a stone room", "16 / 9"],
        ["full", "site-collection", "The collection: three oils and three stones", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: petal, bottle and collection", "16 / 9"],
      ],
      note: "Self-initiated. ATTAR is not a real brand. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. ATTAR is not a real brand."],
  },
  {
    slug: "kaamos",
    name: "KAAMOS",
    label: "",
    category: "Film website with live 3D",
    image: "project-kaamos",
    alt: "A round cabin with a glass dome in the snow, under green northern lights",
    lead: "A glass cabin under the northern lights. The first half is a film you scroll through. The second half is a live 3D cabin you can walk around.",
    live: "https://kaamos-cabin.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Film website with live 3D"],
      ["Built with", "Astro, Three.js, GSAP, Lenis, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for one cabin in Finnish Lapland: a scroll film that turns into a live 3D model.",
    did: null,
    results: null,
    story: {
      sector: "Travel & Hospitality",
      context: [
        "Kaamos is the Finnish word for the polar night, the weeks when the sun does not come up. We imagined a single cabin in Finnish Lapland, at 68° north, with a glass roof and only forest around it.",
        "Nobody can promise the northern lights. So the site had two jobs: give people the feeling of lying under that sky, and be honest that the sky decides.",
      ],
      solution: [
        "You scroll through falling snow and between the trees, up to the door, onto the bed and into the sky. Then the film hands over to real-time 3D. Drag to walk around the cabin, switch between night and blue hour, and keep scrolling to open the dome.",
        "Below it is a forecast for seven nights. Point at a night and the sky changes to match it. It is sample data, and the page says so.",
        "The calendar works too, but it is a demo: no payments and no bookings.",
      ],
      tags: ["Art direction", "AI film", "Real-time 3D", "Website"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Film website with live 3D"],
        ["Built with", "Astro, Three.js, GSAP, Lenis, AI film"],
        ["Film", "29 seconds, 704 frames"],
      ],
      hero: ["photo-cabin", "The cabin in the forest at night with green northern lights above it"],
      heroPos: "50% 40%",
      blocks: [
        ["film", "film-kaamos", "The cabin at night with green northern lights above it", "16 / 9", "A 20 second film of the site being scrolled: the forest, the cabin, the bed, the northern lights and the live 3D dome"],
        ["full", "photo-sign", "The KAAMOS name carved in dark timber, with a lantern in the snow", "16 / 9"],
        ["pair", ["photo-mug", "An enamel mug and wool socks beside the bed, under the glass roof", "3 / 4"], ["photo-door", "The open door with the bed inside", "3 / 4"]],
        ["full", "site-dome", "The dome: a live 3D model you can walk around", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The website on a laptop, in a cabin with snow outside", "16 / 9"],
        ["full", "site-open", "The same dome, opened to the sky", "16 / 10"],
        ["pair", ["site-forecast", "The forecast: seven nights of sample data", "16 / 10"], ["site-booking", "The booking demo", "16 / 10"]],
        ["full", "photo-sky", "The northern lights straight above", "16 / 9"],
        ["full", "panel-mobile", "The website on a phone: forest, cabin, sky and dome", "16 / 9"],
      ],
      note: "Self-initiated. KAAMOS is not a real hotel. The film and the photographs are made with AI. The 3D cabin is built in code, and the screens are captures of the site.",
    },
    notes: ["Self-initiated. KAAMOS is not a real hotel."],
  },
  {
    slug: "pearl-pop",
    name: "PEARL POP",
    label: "",
    category: "Brand and interactive website",
    image: "project-pearl-pop",
    alt: "A cup of brown sugar bubble tea on a sunny meadow",
    lead: "A bubble tea shop where the order form is the drink. Tap the bowls, watch the cup fill up, then seal it and send it.",
    live: "https://pearl-pop.vercel.app/",
    liveLabel: "Make a drink",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand and interactive website"],
      ["Built with", "JavaScript, GSAP, Canvas"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a bubble tea brand where building the drink is the website.",
    did: null,
    results: null,
    story: {
      sector: "Food & Beverage",
      context: [
        "Ordering a bubble tea is fun at the counter and dull on a phone: a list of checkboxes with a price at the bottom.",
        "PEARL POP puts the fun part back. The form and the drink are the same thing.",
      ],
      solution: [
        "The cup stands in a meadow in the middle of the screen. Tap a bowl and the ingredient goes in: pearls first, then brown sugar and ice, fresh milk and cheese foam. A paper receipt ticks off each layer.",
        "When all four layers are in, you seal the cup, say where it should go and it flies off. There are three recipes to make: Brown Sugar Tiger, Taro Coconut Cloud and Strawberry Matcha. At the end all three stand together on the grass.",
        "The shop is made up, so nothing is really ordered. The names and addresses fill themselves in.",
      ],
      tags: ["Brand identity", "Interaction design", "Motion", "Website"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand and interactive website"],
        ["Built with", "JavaScript, GSAP, Canvas"],
      ],
      hero: ["photo-meadow", "Three sealed cups of bubble tea on a sunny meadow"],
      heroPos: "50% 70%",
      blocks: [
        ["film", "film-pearl-pop", "A cup of brown sugar bubble tea with every layer in", "16 / 9", "A 25 second film of three drinks being made: ingredients drop into the cup, the cup is sealed and it flies off"],
        ["full", "photo-kiosk", "A small pink PEARL POP kiosk on a meadow, with three drinks on the counter", "16 / 9"],
        ["pair", ["photo-hand", "A hand holding a PEARL POP cup in front of a lilac wall", "3 / 4"], ["photo-tiger", "Brown Sugar Tiger, sealed, standing in the grass", "3 / 4"]],
        ["full", "site-start", "The first order: tap a bowl to begin", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The website on a laptop, on a cafe table with daisies", "16 / 9"],
        ["pair", ["site-taro", "Taro Coconut Cloud, all layers in", "16 / 10"], ["site-berry", "Strawberry Matcha, all layers in", "16 / 10"]],
        ["full", "site-sealed", "Sealed: the receipt turns into a short form", "16 / 10"],
        ["full", "site-done", "Three orders, all sealed", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: building one drink", "16 / 9"],
      ],
      note: "Self-initiated. PEARL POP is not a real brand and takes no orders. The cups, the ingredients and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. PEARL POP is not a real brand and takes no orders."],
  },
  {
    slug: "aerie",
    name: "AERIE",
    label: "",
    category: "Brand film and website",
    image: "project-aerie",
    alt: "A glass penthouse with a pool, standing above the clouds at sunset",
    lead: "One penthouse, 412 metres up. The site starts on wet stone at dusk and climbs 88 floors, until the clouds are below you.",
    live: "https://aerie-penthouse.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "JavaScript, Canvas, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a single penthouse, built as one film that plays as you scroll.",
    did: null,
    results: null,
    story: {
      sector: "Real Estate",
      context: [
        "AERIE is one imagined home at the top of a glass tower. There is only one, so the site needs no filters, no floor plans and no list of units.",
        "It only has to answer one question. What is it like up there?",
      ],
      solution: [
        "You begin at the foot of the tower. The scroll takes you up the glass, into the cloud and out above it, where the evening sun is still on the terrace. Then you walk inside, and out again to the pool.",
        "A small list on the left names the five stops: Arrival, Ascent, Crown, Residence and Terrace. At each one a short table gives the facts, like the display in a lift. 88 floors. 38 seconds. 640 square metres.",
        "In the middle of the cloud there is almost nothing on the screen. We kept that moment, because it is what makes the view after it feel earned.",
      ],
      tags: ["Art direction", "AI film", "Scroll film website", "Motion"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "JavaScript, Canvas, AI film"],
        ["Film", "28 seconds, 666 frames"],
      ],
      hero: ["photo-terrace", "A pool above the clouds with the sun going down behind it"],
      heroPos: "50% 62%",
      blocks: [
        ["film", "film-aerie", "The penthouse above the clouds", "16 / 9", "A 15 second film of the site being scrolled: the tower at dusk, the cloud, the crown, the living room and the terrace"],
        ["full", "photo-entrance", "The AERIE name in lit brass letters at the entrance, after rain", "16 / 9"],
        ["pair", ["photo-lift", "A brass lift panel with one button: 88", "3 / 4"], ["photo-tower", "The tower at dusk with its top in the clouds", "3 / 4"]],
        ["full", "site-crown", "The Crown: two storeys, open to the sky", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The website on a laptop, on a walnut desk in the evening", "16 / 9"],
        ["pair", ["site-arrival", "Arrival: the first screen", "16 / 10"], ["site-ascent", "The Ascent: eighty-eight floors of glass", "16 / 10"]],
        ["full", "photo-living", "The living room, two storeys high, above the clouds", "16 / 9"],
        ["full", "site-terrace", "The Terrace: one line and one button", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: four of the stops", "16 / 9"],
      ],
      note: "Self-initiated. AERIE is not a real development. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. AERIE is not a real development."],
  },
  {
    slug: "arca",
    name: "ARCA",
    label: "",
    category: "Brand film and website",
    image: "project-arca",
    alt: "A hotel of five terraces with pools, built into a red canyon wall",
    lead: "A canyon hotel that is not built yet. One scroll takes you from bare dirt on day 1 to five lit suites on day 365.",
    live: "https://arca-canyon.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "Astro, GSAP, Lenis, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a canyon resort: a scroll film of the whole building year, then a page with the suites.",
    did: null,
    results: null,
    story: {
      sector: "Travel & Hospitality",
      context: [
        "The hardest thing to sell is a place that does not exist yet. A render shows the end, and people quietly wonder about everything in between.",
        "ARCA is an imagined resort of five suites carved into a canyon wall, each with its own pool. We made the in-between the main event.",
      ],
      solution: [
        "Your scroll is the calendar. Day 001 is dirt. Day 140 is concrete. Day 290 is glass. Then the camera leaves the finished room, crosses the pool and turns around to show the whole building in the cliff.",
        "After the film you can drag a slider between dirt and done, on exactly the same view. Then you pick one of three suites and ask for a first look. The form is a demo and sends nothing.",
        "The type is as heavy as the building: tight bold capitals, with one line of thin italic for the hotel.",
      ],
      tags: ["Brand identity", "Art direction", "AI film", "Scroll film website"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "Astro, GSAP, Lenis, AI film"],
        ["Film", "22 seconds, 526 frames"],
      ],
      hero: ["photo-cliff", "The finished hotel in the canyon wall at sunset, seen from the air"],
      heroPos: "50% 46%",
      blocks: [
        ["film", "film-arca", "The finished hotel in the canyon wall", "16 / 9", "A 20 second film of the site being scrolled: dirt, concrete, glass, the finished hotel and the suites"],
        ["full", "photo-letters", "The ARCA name in rusted steel letters, with the hotel behind them", "16 / 9"],
        ["pair", ["photo-model", "A clay and wood model of the five suites", "3 / 4"], ["photo-living", "The finished living room with the canyon outside", "3 / 4"]],
        ["full", "site-arca", "Day 365: the hotel and its name", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The website on a laptop, on a concrete table above the canyon", "16 / 9"],
        ["pair", ["site-dirt", "Day 001: dirt", "16 / 10"], ["site-concrete", "Day 140: concrete", "16 / 10"]],
        ["full", "site-slider", "Dirt and done: one view with a slider between them", "16 / 9"],
        ["full", "site-suites", "Pick a suite: Rim, Cliff or Canyon floor", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: dirt, concrete, hotel and slider", "16 / 9"],
      ],
      note: "Self-initiated. ARCA is not a real hotel. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. ARCA is not a real hotel."],
  },
  {
    slug: "pixel-worlds",
    name: "Pixel Worlds",
    label: "Lab",
    category: "Interactive 3D worlds",
    image: "project-pixel-worlds",
    alt: "A small village of cubes at night, with warm windows and lanterns by the water",
    lead: "Three small villages made of tiny cubes. Walk around, change the weather, pet the cats and look for nine golden lanterns.",
    live: "https://pixel-worlds-3d.vercel.app/",
    liveLabel: "Play it live",
    meta: [
      ["Type", "Lab"],
      ["Focus", "Interactive 3D worlds"],
      ["Built with", "Three.js, WebGL, Web Audio"],
      ["Year", "2026"],
    ],
    overview: "A studio lab project: three pixel villages you can walk through in the browser.",
    did: null,
    results: null,
    story: {
      sector: "Interactive world",
      context: [
        "This one has no client and no product. We wanted to see how much of an old pixel game fits into a web page, and how far modern light can push it.",
        "So there are three small places to walk through: a riverside hamlet, an inn in the snow and a harbour at the edge of the sea.",
      ],
      solution: [
        "You walk with the keys, or with two buttons on a phone. Switch from golden hour to night and the windows light up. Add rain or fog, stop for a photo, or press E next to a cat.",
        "There are nine golden lanterns to find, three in each village. Find them all and there are fireworks over the harbour.",
        "The houses and trees are built from cubes in code, and the light, the water and the rain are made live in the browser.",
      ],
      tags: ["Creative development", "Real-time 3D", "Game design", "Sound"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Lab"],
        ["Built with", "Three.js, WebGL, Web Audio"],
      ],
      hero: ["photo-harbour", "Lantern Harbour at night, with lights on the water"],
      heroPos: "50% 58%",
      blocks: [
        ["film", "film-pixel-worlds", "A walk along the river at golden hour", "16 / 9", "A 20 second film of a walk: the hamlet at golden hour, the inn in the snow at night and the harbour under the moon"],
        ["pair", ["photo-hamlet", "Riverside Hamlet at golden hour", "3 / 4"], ["photo-inn", "Snow Inn at night", "3 / 4"]],
        ["full", "photo-river", "Riverside Hamlet at night, with the moon on the water", "16 / 9"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "site-title", "The title screen", "16 / 9"],
        ["full", "photo-snow", "Snow Inn in the afternoon", "16 / 9"],
        ["full", "photo-quay", "Lantern Harbour at golden hour", "16 / 9"],
        ["full", "panel-mobile", "The three villages on a phone", "16 / 9"],
      ],
      note: "Lab project. The character, the cats and the shop signs are pixel drawings made with AI. Everything else is built in code.",
    },
    notes: ["Lab project: self-initiated."],
  },
  {
    slug: "cascada",
    name: "CASCADA",
    label: "",
    category: "Brand film and website",
    image: "project-cascada",
    alt: "A low house with a pool on a green cliff beside a tall waterfall",
    lead: "A small house beside a waterfall, from wet mud to finished rooms. You scroll through a year of building and watch one raw room become a suite.",
    live: "https://cascada-house.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "Brand film and website"],
      ["Built with", "Astro, GSAP, Lenis, AI film"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated website for a rainforest house with three suites: a scroll film of the building year, then the rooms.",
    did: null,
    results: null,
    story: {
      sector: "Travel & Hospitality",
      context: [
        "CASCADA is an imagined house with three suites in the rainforest, built on a ledge in front of a waterfall.",
        "Building sites are usually hidden until the last day. We thought the mud, the bare concrete and the first pane of glass were the best part of the story.",
      ],
      solution: [
        "The film has four chapters: the mud, the bones, the light and the finished house. A line along the bottom counts the days from 001 to 365 as you scroll.",
        "Further down, one room changes while you look at it. The same view goes from raw concrete to teak, glass and a sofa facing the falls, and your scroll controls it.",
        "Then you choose your view: Ledge, Living or Pool. The form at the end remembers it. The house is made up, so the form sends nothing.",
      ],
      tags: ["Brand identity", "Art direction", "AI film", "Scroll film website"],
      facts: [
        ["Project year", "2026"],
        ["Type", "Brand film and website"],
        ["Built with", "Astro, GSAP, Lenis, AI film"],
        ["Film", "18 seconds, 434 frames"],
      ],
      hero: ["photo-falls", "The finished house on the cliff with the waterfall beside it"],
      heroPos: "50% 42%",
      blocks: [
        ["film", "film-cascada", "The finished house beside the waterfall", "16 / 9", "A 20 second film of the site being scrolled: the mud, the concrete shell, the finished house and the raw room turning into a suite"],
        ["full", "photo-wall", "The CASCADA name cut into wet black stone, with the waterfall behind", "16 / 9"],
        ["pair", ["photo-soap", "Two green bottles on a tray of lava stone", "3 / 4"], ["photo-room", "The living room with the falls outside", "3 / 4"]],
        ["full", "site-house", "Day 365: the house and its name", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The website on a laptop, on a terrace in the rainforest", "16 / 9"],
        ["pair", ["site-light", "The light: glass and teak go in", "16 / 10"], ["site-raw", "The raw room, before", "16 / 10"]],
        ["full", "photo-pool", "The pool with the waterfall behind it", "16 / 9"],
        ["full", "site-ready", "From raw to ready: the same room, finished", "16 / 10"],
        ["full", "panel-mobile", "The website on a phone: bones, light, house and suites", "16 / 9"],
      ],
      note: "Self-initiated. CASCADA is not a real house. The film and the photographs are made with AI. The screens are captures of the site.",
    },
    notes: ["Self-initiated. CASCADA is not a real house."],
  },
  {
    slug: "under-construction",
    name: "Under Construction",
    label: "",
    category: "3D website",
    image: "project-under-construction",
    alt: "A crane lowers a blue sleeve next to a half finished work jacket, with tiny builders on ropes",
    lead: "A work jacket, built like a house by 41 very small builders. You scroll through 31 days on site and do seven of the jobs yourself.",
    live: "https://under-construction-jacket.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "3D website"],
      ["Built with", "Three.js, WebGL, WebAssembly, Blender, Web Audio"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated 3D website for a made-up jacket brand: one jacket, built in front of you in 31 days.",
    did: null,
    results: null,
    story: {
      sector: "Fashion",
      context: [
        "Clothing sites show the finished thing: a folded jacket, a model, a size chart. All the work that went into it stays out of the picture.",
        "Warp & Daughters is a jacket maker we made up to turn that around. What if a jacket was a building, and you could walk onto the site?",
      ],
      solution: [
        "The paper pattern is the ground plan, the iron is the road roller and a biscuit tin is the site office. From day 1 to day 31 the blue cloth is rolled out, cut into nine pieces, sewn, pulled up and given its roof, which is the collar.",
        "Seven jobs are yours. You flatten the cloth, sew a pocket, fly in the last sleeve with the crane, choose two buttons, lead a moth away from the elbow at night, test the seams and pull the sheet off. Your seam and your buttons stay on the jacket. If you do nothing, the crew does it for you.",
        "The jacket is cut from a real sewing pattern. On day 27 you can take it anywhere and pull, and the folds, sleeves and buttons answer like cloth, because the fabric is calculated live in the browser. The numbers on the page are true as well: 1,438 stitches and 14.3 metres of orange thread, counted in the model.",
      ],
      tags: ["Art direction", "3D modelling", "Character animation", "WebGL", "Sound design"],
      facts: [
        ["Project year", "2026"],
        ["Type", "3D website"],
        ["Built with", "Three.js, WebGL, WebAssembly, Blender, Web Audio"],
        ["On site", "41 builders, one crane, 31 days"],
      ],
      hero: ["photo-day-12", "Day 12: the whole site, with the title behind the crane, the jacket and the scaffold"],
      heroPos: "44% 40%",
      blocks: [
        ["film", "film-under-construction", "Day 3: an iron as big as a road roller flattens the blue cloth", "16 / 9", "A 27 second film of the site in use: the plan, the iron, the scissors, the sewing machine, the crane, the night shift, a hard pull at the cloth, the sheet coming off and the person who moves in"],
        ["full", "photo-folded", "The blue jacket folded in its box, with the Warp & Daughters label in the neck", "16 / 9"],
        ["pair", ["photo-pocket", "A builder in a green helmet waves from the chest pocket", "3 / 4"], ["photo-worn", "A man in the blue jacket in front of a yellow wall", "3 / 4"]],
        ["full", "site-move", "Move in: choose your size and put your name on the label", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-machine", "Day 6: a red sewing machine on wheels sews the pocket, with builders all around it", "16 / 9"],
        ["pair", ["site-crane", "Day 12: the visitor steers the crane", "16 / 10"], ["site-doors", "Day 16: seven buttons to choose from", "16 / 10"]],
        ["full", "photo-night", "Day 20: the night shift, with a paper moon, a lamp and a moth", "16 / 9"],
        ["full", "photo-laptop", "The website on a laptop, on the cutting table of a tailor", "16 / 9"],
        ["full", "photo-crew", "The whole crew lines up in front of two shoes", "16 / 9"],
        ["full", "panel-mobile", "The website on a phone: day 12, the sewing machine, the night shift and day 32", "16 / 9"],
      ],
      note: "Self-initiated. Warp & Daughters is not a real company. The film is recorded from the site. The photos of the box, the man and the laptop are made with AI. The others were taken inside the same scene with a virtual camera.",
    },
    notes: ["Self-initiated. Warp & Daughters is not a real company."],
  },
  {
    slug: "seven-deserts",
    name: "Seven Deserts",
    label: "",
    category: "3D website",
    image: "project-seven-deserts",
    alt: "A caravan of camels crossing red chilli dunes in front of a low sun",
    lead: "A spice brand told as seven deserts. Every one of them is a spoon of ground spice, big enough to fly through and draw in.",
    live: "https://seven-deserts-spice.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "3D website"],
      ["Built with", "Three.js, WebGL, Blender, Web Audio"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated 3D website for a made-up spice brand, set inside seven spoons of spice.",
    did: null,
    results: null,
    story: {
      sector: "Food & Drink",
      context: [
        "Spices are sold in small jars with small labels. You see a colour and a name, and nothing of the place it came from.",
        "But look at a spoon of chilli from very close. It has slopes, ripples and long shadows. From down there, it is a desert. So we made up a spice brand and gave it seven.",
      ],
      solution: [
        "The site opens like a film: a caravan, red dunes, a low sun. You scroll, the camera rises, and the desert turns out to be a spoon on a dark table. Six more spoons lie next to it: turmeric, salt, cinnamon, saffron, cardamom and clove. You can go down into every one.",
        "The dunes were grown with a wind simulation, so they have the shapes that wind gives to sand. You can draw in them with a finger, and slowly the wind takes your line away again. The saffron desert has exactly 450 threads, because that is what one gram takes.",
        "At the end you mix your own. Twelve pinches from any spoon, a name, and it becomes the eighth desert, with your name on the tin and a link to send. The facts about each spice are real, and the page names its sources.",
      ],
      tags: ["Art direction", "3D modelling", "Simulation", "WebGL", "Sound design"],
      facts: [
        ["Project year", "2026"],
        ["Type", "3D website"],
        ["Built with", "Three.js, WebGL, Blender, Web Audio"],
        ["Deserts", "Seven, and one of your own"],
      ],
      hero: ["photo-caravan", "A caravan of camels on a ridge of red chilli powder, with a pale sun behind them"],
      heroPos: "50% 58%",
      blocks: [
        ["film", "film-seven-deserts", "The name of the site, written in red chilli sand", "16 / 9", "A 20 second film of the site being scrolled: the caravan, the name in the sand, the spoon, the table with seven spices, four of the deserts and the finished tin"],
        ["full", "photo-tin", "The spice tin on a stone counter, between bowls of chilli, turmeric and salt", "16 / 9"],
        ["pair", ["photo-pinch", "A pinch of red chilli falls into a black clay pot", "3 / 4"], ["photo-saffron", "The caravan walks under giant saffron threads", "3 / 4"]],
        ["full", "photo-salt", "The salt desert: camels cross a sheet of water, with salt pyramids behind them", "16 / 9"],
        ["full", "site-table", "The table: seven spices, seven worlds", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The first screen of the website on a laptop, in a room with clay walls", "16 / 9"],
        ["pair", ["site-mix", "Mixing the eighth desert, pinch by pinch", "16 / 10"], ["site-tin", "The tin with a name on it", "16 / 10"]],
        ["full", "panel-seven", "The seven deserts side by side", "16 / 9"],
        ["full", "panel-mobile", "The website on a phone: the caravan, the table, the clove desert and the tin", "16 / 9"],
      ],
      note: "Self-initiated. Seven Deserts is not a real brand. The film is recorded from the site. The photos of the tin, the pinch and the laptop are made with AI. The others were taken inside the same world with a virtual camera.",
    },
    notes: ["Self-initiated. Seven Deserts is not a real brand."],
  },
  {
    slug: "somebody-lives-here",
    name: "Somebody Lives Here",
    label: "",
    category: "3D website",
    image: "project-somebody-lives-here",
    alt: "A crane lowers a whole bedroom into an old street, with two workers on the ropes",
    lead: "A house is lowered onto its plot, floor by floor, with the people still inside. Your scroll drives the crane. Go too fast and the soup spills.",
    live: "https://somebody-lives-here.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "3D website"],
      ["Built with", "Three.js, WebGL, Blender, Web Audio"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated 3D website for a made-up building company that never asks anybody to move out.",
    did: null,
    results: null,
    story: {
      sector: "Real Estate",
      context: [
        "Property sites show empty rooms. Clean floors, no shoes, nobody home. But nobody moves into square metres. People move in with their cat, their records and their soup.",
        "So we made up a building company called Gentle, with one rule: somebody already lives here. The house arrives by crane, one floor at a time, and nobody has to move out for it.",
      ],
      solution: [
        "Scrolling lowers the crane. Every floor is somebody's day: Amara asleep at 05:40, Otto singing in the bath, Mrs. Varga with eleven litres of soup, Kai with forty cards standing, Samuel and Iris dancing to the same record every evening. A spirit level at the bottom shows how gently you drive.",
        "If you rush, they feel it. Water leaves the tub, oranges roll, the card tower comes down and the cat arches its back. At the end a letter tells you how each floor arrived. It knows what you spilled.",
        "The sixth floor is empty, and it is yours. Choose the paint, the lamp, what you do there, a pet and a name for the doorbell, then send it to a friend. The city around the house is white paper, and it takes on colour with every floor that lands.",
      ],
      tags: ["Art direction", "3D modelling", "Character animation", "WebGL", "Sound design"],
      facts: [
        ["Project year", "2026"],
        ["Type", "3D website"],
        ["Built with", "Three.js, WebGL, Blender, Web Audio"],
        ["The house", "Seven floors, one day"],
      ],
      hero: ["photo-street", "A crane lowers a whole bedroom into an old street, with two workers on the ropes"],
      heroPos: "82% 50%",
      blocks: [
        ["film", "film-somebody-lives-here", "The roof is lowered into place at night, with everybody on it", "16 / 9", "A 25 second film of the site being scrolled: the crane, the sleeper, the bath, the soup, the card tower, the dance, the empty room, the roof and the table"],
        ["full", "photo-kitchen", "Mrs. Varga stirs a red pot in a green tiled kitchen, with the cat on the floor", "16 / 9"],
        ["pair", ["photo-bath", "Otto in a turquoise bath full of foam", "3 / 4"], ["photo-doorbell", "The brass doorbell plate of house number 7, with a finger on the second bell", "3 / 4"]],
        ["full", "site-title", "The first screen: Lower it gently", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-dance", "Samuel and Iris dance in a red living room at sunset", "16 / 9"],
        ["pair", ["site-room", "Floor 6: the visitor paints an empty room", "16 / 10"], ["site-letter", "The letter at the end, and the doorbells", "16 / 10"]],
        ["full", "photo-laptop", "The first screen of the website on a laptop, on the desk of an architect", "16 / 9"],
        ["full", "photo-roof", "Everybody on the roof at night, under a string of lights", "16 / 9"],
        ["full", "panel-mobile", "The website on a phone: the sleeper, the soup, the empty room and the roof", "16 / 9"],
      ],
      note: "Self-initiated. Gentle is not a real company. The film is recorded from the site. The photos of the street, the doorbells and the laptop are made with AI. The others were taken inside the same house with a virtual camera.",
    },
    notes: ["Self-initiated. Gentle is not a real company."],
  },
  {
    slug: "the-morning-of",
    name: "The Morning Of",
    label: "",
    category: "3D website",
    image: "project-the-morning-of",
    alt: "A diamond ring in gold with a tiny sunrise under the stone",
    lead: "Choose a date and a place. The site works out the real sunrise of that morning and sets it under a diamond.",
    live: "https://the-morning-of.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "3D website"],
      ["Built with", "Three.js, WebGL, Blender, Web Audio"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated 3D website for a made-up jewellery house: a ring that belongs to one morning.",
    did: null,
    results: null,
    story: {
      sector: "Jewellery",
      context: [
        "Every ring is sold as once in a lifetime, and then it comes from a catalogue. We wanted a ring that can only belong to one day.",
        "Every day has one thing that nobody can choose: its sunrise. The minute, the direction, the last star before the light. So we made up a jewellery house that paints that sunrise in enamel and puts it under the stone.",
      ],
      solution: [
        "The first screen is one sentence with a date and a city in it. Change a word and the whole site changes with it. You dive in through the top of the diamond and stand on its edge while the sun comes up over the sea, at the right minute and in the right direction. It works for 13,734 cities and every morning from 1900 to 2060.",
        "The stone is not a picture. Five cuts are built facet by facet and the light is followed through them live, so the colours you see belong to that shape. The sun, the moon and the stars are calculated with published astronomy formulas.",
        "Then the ring is yours to finish: the cut, the setting, the metal and a few words inside the band. The date, the minute and the direction of the sun are already engraved.",
      ],
      tags: ["Art direction", "3D modelling", "Data", "WebGL", "Sound design"],
      facts: [
        ["Project year", "2026"],
        ["Type", "3D website"],
        ["Built with", "Three.js, WebGL, Blender, Web Audio"],
        ["Mornings", "13,734 cities, 1900 to 2060"],
      ],
      hero: ["photo-diamond", "A round diamond on dark blue stone, full of coloured light"],
      heroPos: "50% 50%",
      blocks: [
        ["film", "film-the-morning-of", "The sunrise of 12 June 2027 in Lisbon, minute by minute", "16 / 9", "A 19 second film of the site being scrolled: the question, the dive into the diamond, the sunrise over the sea, the painted plate, the setting, the engraving and the finished ring"],
        ["full", "photo-box", "The ring in an open navy box, with the name in gold inside the lid", "16 / 9"],
        ["pair", ["photo-plate", "The sunrise, painted in enamel on an engraved gold plate", "3 / 4"], ["photo-hand", "The ring on a hand, with the sun coming up over the sea", "3 / 4"]],
        ["full", "site-question", "The first screen: every underlined word can be changed", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-laptop", "The website on a laptop by a window at sunrise: the next sunrise in Lisbon", "16 / 9"],
        ["full", "panel-mornings", "Six mornings and their skies: Delhi 1947, Rio de Janeiro 1958, Houston 1969, Berlin 1989, Johannesburg 1994 and Kiritimati 2000", "16 / 9"],
        ["pair", ["site-ring", "Your ring: cut, setting, metal and words", "16 / 10"], ["site-next", "The last screen counts down to the next sunrise", "16 / 10"]],
        ["full", "photo-setting", "The diamond comes down onto the setting, with the painted plate below", "16 / 9"],
        ["full", "panel-mobile", "The website on a phone: the question, the sunrise, the plate and the ring", "16 / 9"],
      ],
      note: "Self-initiated. The Morning Of is not a real jewellery house. The film is recorded from the site. The photos of the box, the hand and the laptop are made with AI. The others were taken inside the same scene with a virtual camera.",
    },
    notes: ["Self-initiated. The Morning Of is not a real jewellery house."],
  },
  {
    slug: "pull-the-thread",
    name: "Pull the Thread",
    label: "",
    category: "3D website",
    image: "project-pull-the-thread",
    alt: "Red knitted booties with a paper tag, next to a ball of green wool",
    lead: "One red thread becomes booties, a dinosaur, mittens, a scarf, a sweater and a blanket while you pull it. A whole life, out of the same wool.",
    live: "https://pull-the-thread-wool.vercel.app/",
    liveLabel: "Open the website",
    meta: [
      ["Type", "Self-initiated"],
      ["Focus", "3D website"],
      ["Built with", "Three.js, WebGL, Blender, Web Audio"],
      ["Year", "2026"],
    ],
    overview: "A self-initiated 3D website for a made-up wool brand, knitted live from one thread.",
    did: null,
    results: null,
    story: {
      sector: "Fashion",
      context: [
        "In the 1940s, when clothes were rationed in Britain, people pulled old jumpers apart and knitted something new from the wool. Nothing was thrown away. It only changed shape.",
        "We liked that more than any label about recycling. So we made up a wool brand called Long Yarn and gave it one thread that is long enough for a whole life.",
      ],
      solution: [
        "You type the year you were born, and then you pull. By scrolling, or by hand. Your first booties come apart stitch by stitch, and the same wool knits itself into a dinosaur. Then mittens, a scarf, a sweater, a blanket. At seventy you look in the middle of the blanket, and the red from day one is still there.",
        "Every stitch is drawn live from a single line. The headlines are knitted from the same thread. When you type a name at the end, it is knitted too, in handwriting that the site works out for any word, and you can send it to somebody.",
        "The whole website weighs 1.2 MB. That is less than one photo from a phone.",
      ],
      tags: ["Art direction", "3D modelling", "Kinetic type", "WebGL", "Sound design"],
      facts: [
        ["Project year", "2026"],
        ["Type", "3D website"],
        ["Built with", "Three.js, WebGL, Blender, Web Audio"],
        ["The blanket", "8,640 stitches"],
      ],
      hero: ["photo-dinosaur", "A green knitted dinosaur with red legs, in front of a volcano drawn in crayon"],
      heroPos: "50% 46%",
      blocks: [
        ["film", "film-pull-the-thread", "Seventeen: a scarf in the wind, with leaves flying past", "16 / 9", "An 18 second film of the site being scrolled: the title is pulled apart and becomes booties, a dinosaur, mittens, a scarf, a sweater, a blanket and booties again"],
        ["full", "photo-giftbox", "The red booties in their gift box, with long yarn written on the lid", "16 / 9"],
        ["pair", ["photo-mittens", "Mittens on a cord, with snow on them", "3 / 4"], ["photo-worn", "A woman laughs in the striped sweater, one sleeve still red", "3 / 4"]],
        ["full", "site-title", "The first screen: pull the thread", "16 / 10"],
        ["full", "panel-type", "Typography and palette", "16 / 9"],
        ["full", "photo-blanket", "Seventy: the blanket, with glasses, a cup of tea and the red wool in the middle", "16 / 9"],
        ["pair", ["site-name", "Knit a name and send it to somebody", "16 / 10"], ["site-pattern", "The pattern page, with every row counted", "16 / 10"]],
        ["full", "photo-laptop", "The first screen of the website on a laptop, on a table full of wool", "16 / 9"],
        ["full", "photo-twelve-pairs", "Twelve pairs of booties from the wool of one life", "16 / 9"],
        ["full", "panel-mobile", "The website on a phone: the title, the dinosaur, the mittens and the sweater", "16 / 9"],
      ],
      note: "Self-initiated. Long Yarn is not a real brand. The film is recorded from the site. The photos of the gift box, the woman and the laptop are made with AI. The others were taken inside the same scene with a virtual camera.",
    },
    notes: ["Self-initiated. Long Yarn is not a real brand."],
  },
];

/* The order on the Work page, in the home carousel and in the previous and next links. */
const ORDER = [
  "aurelle",
  "under-construction",
  "poppio",
  "seven-deserts",
  "neige",
  "somebody-lives-here",
  "commit-city",
  "the-morning-of",
  "catalogue-concierge",
  "solenne",
  "pull-the-thread",
  "aeris",
  "tesla-roadster",
  "kesar",
  "sidera",
  "instant-lead-reply",
  "attar",
  "kaamos",
  "pearl-pop",
  "aerie",
  "audit-to-proposal",
  "arca",
  "vespera",
  "enquiry-to-site-visit",
  "pixel-worlds",
  "cascada",
  "sanjai-portfolio",
  "breathe-out",
];
PROJECTS.sort((a, b) => ORDER.indexOf(a.slug) - ORDER.indexOf(b.slug));

/* ------------------------------------------------------------------ */
/* Shared layout                                                       */
/* ------------------------------------------------------------------ */
const arrowChip = '<span class="arrow-chip"></span>';
/* The contact form goes to our own Google script "Website form": it saves the enquiry in the Google Sheet
   "Code Constellation website" and emails the studio inbox. The code is in tools/google/form. */
const FORM = "https://script.google.com/macros/s/AKfycbyb92gGhBT9MN-61Ndu4ukpCm7MpEpqNlbcN__mqReDHGDMx7oekV6AM8kRHGFg7iPyqA/exec";

/* Where a visitor can go next: the styles and scripts of the other kinds of pages. They sleep in a template;
   site.js wakes them up when this page has loaded and nobody waits for anything. */
const KINDS = {
  home: ["css/home.css", "css/home-work.css", "js/home.js", "js/home-sky.js", "js/home-reel.js"],
  work: ["css/work.css", "js/work.js"],
  case: ["css/case.css", "js/case.js"],
  about: ["css/about.css", "js/about.js"],
};
const comesNext = (own, base) =>
  `    <template id="comes-next">${Object.keys(KINDS)
    .filter((kind) => kind !== own)
    .flatMap((kind) => KINDS[kind])
    .map((file) => `<link rel="prefetch" as="${file.endsWith(".css") ? "style" : "script"}" href="${base}${file}?v=${V}" />`)
    .join("")}</template>\n`;

function head({ title, description, css, base, script = true }) {
  return `<!doctype html>
<html lang="en" data-page="${css}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#F1F2FB" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(description)}" />
    <link rel="icon" href="${base}assets/cc-mark-light.svg" />
    <link rel="preload" href="${base}assets/font-1-core.woff2" as="font" type="font/woff2" crossorigin />
    <link rel="stylesheet" href="${base}assets/fonts.css" />
    <link rel="stylesheet" href="${base}css/site.css?v=${V}" />
    <link rel="stylesheet" href="${base}css/${css}.css?v=${V}" />
    <script src="${base}js/boot.js?v=${V}"></script>
    <script src="${base}assets/gsap.min.js" defer></script>
    <script src="${base}assets/ScrollTrigger.min.js" defer></script>
    <script src="${base}assets/lenis.min.js" defer></script>
    <script src="${base}js/site.js?v=${V}" defer></script>
${script ? `    <script src="${base}js/${css}.js?v=${V}" defer></script>\n` : ""}    <script src="${base}js/sound.js?v=${V}" defer></script>
${comesNext(css, base)}  </head>
  <body id="top">
    <div class="curtain" aria-hidden="true">
      <div class="curtain-inner">
        <img src="${base}assets/cc-mark-light.svg" alt="" width="120" height="120" />
      </div>
    </div>
    <a class="skip-link" href="#main">Skip to content</a>
`;
}

function header({ base, current }) {
  const cur = (k) => (current === k ? ' aria-current="page"' : "");
  return `    <header class="site-header">
      <nav aria-label="Main">
        <a class="pill" href="${base}work.html"${cur("work")}>Work</a>
        <a class="pill" href="${base}about.html"${cur("about")}>About</a>
      </nav>
      <a class="brand" href="${base}index.html" aria-label="Code Constellation home">
        <img src="${base}assets/cc-mark-light.svg" alt="" width="44" height="44" /><span>Code<br />Constellation</span>
      </a>
      <div class="header-right">
        <p class="tiny">Built in Tamil Nadu.<br />Working worldwide.</p>
        <button class="cta" type="button" data-contact><span class="label">Let’s talk</span>${arrowChip}</button>
      </div>
    </header>
`;
}

/* The contact form. The home page gets the same one, see the end of this file. */
function contactDialog(base) {
  return `    <dialog id="contact" aria-labelledby="contact-title">
      <button class="close" type="button" aria-label="Close contact dialog">×</button>
      <img class="dialog-mascot" src="${base}assets/characters/mascot-hello.webp?v=2" alt="" width="727" height="900" loading="lazy" decoding="async" />
      <p class="eyebrow">Start a conversation</p>
      <h2 id="contact-title">What are you working on?</h2>
      <p>Tell us a little about your idea, your goals and your timeline.</p>
      <form class="contact-form" action="${FORM}" method="post">
        <label>Your name<input name="name" autocomplete="name" required maxlength="120" placeholder="Name" /></label>
        <label>Your email<input name="email" type="email" autocomplete="email" required maxlength="160" placeholder="you@company.com" /></label>
        <label>What do you have in mind?<textarea name="brief" required rows="3" maxlength="4000" placeholder="A brand, a website, a better way of working…"></textarea></label>
        <label class="form-trap" aria-hidden="true">Leave this empty<input name="homepage" tabindex="-1" autocomplete="off" /></label>
        <button class="cta" type="submit"><span class="label">Send enquiry</span>${arrowChip}</button>
        <p class="form-note" role="status">We use this only to answer you. <a href="${base}privacy.html">Privacy</a></p>
      </form>
      <a class="direct-email" href="mailto:${EMAIL}">Or email us directly ↗</a>
      <div class="contact-done" tabindex="-1">
        <p class="eyebrow">Sent</p>
        <h3>Thank you.</h3>
        <p>Your enquiry is with us. We will answer you by email.</p>
        <button class="cta" type="button" data-close><span class="label">Back to the page</span>${arrowChip}</button>
      </div>
    </dialog>
`;
}

function footer({ base }) {
  return `    <footer class="site-footer">
      <p class="eyebrow">Enough scrolling. Let’s make something.</p>
      <div class="footer-top">
        <button class="footer-cta" type="button" data-contact>
          <span class="line"><span>Your next chapter.</span></span>
          <span class="line"><span>Let’s talk <span class="arrow-glyph" aria-hidden="true">↗</span></span></span>
        </button>
        <div class="footer-wave" aria-hidden="true">
          <img class="wave-coder" src="${base}assets/characters/coder-wave.webp?v=2" alt="" width="510" height="1000" loading="lazy" decoding="async" />
          <img class="wave-designer" src="${base}assets/characters/designer-wave.webp?v=2" alt="" width="509" height="1000" loading="lazy" decoding="async" />
        </div>
      </div>
      <div class="footer-grid">
        <div>
          <p class="eyebrow">Email us</p>
          <div class="email-row">
            <a class="footer-link" href="mailto:${EMAIL}">${EMAIL}</a>
            <button class="copy-email" type="button" data-copy="${EMAIL}">Copy</button>
          </div>
        </div>
        <div>
          <p class="eyebrow">Explore</p>
          <a class="footer-link" href="${base}work.html">Work</a>
          <a class="footer-link" href="${base}about.html">About</a>
          <a class="footer-link" href="${base}index.html#services">Services</a>${SHOW_3D_PAGE ? `\n          <a class="footer-link" href="${base}3d-websites.html">3D websites</a>` : ""}
        </div>
        <div>
          <p class="eyebrow">Based here. Built for everywhere.</p>
          <p>Tamil Nadu, India<br />Working worldwide</p>
        </div>
      </div>
      <div class="footer-bottom">
        <a class="brand" href="${base}index.html"><img src="${base}assets/cc-mark-light.svg" alt="" width="34" height="34" /><span>Code Constellation</span></a>
        <span>© 2026 Code Constellation <a class="footer-link" href="${base}privacy.html">Privacy</a></span>
        <a class="footer-link" href="#top">Back to top ↑</a>
      </div>
      <p class="footer-wordmark" aria-hidden="true">Code Constellation</p>
    </footer>

${contactDialog(base)}    <div class="dock">
      <button class="dock-btn sound-toggle" type="button" aria-pressed="false">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4Z" /><path class="sound-wave" d="M16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14" /></svg>
        <span>Sound off</span>
      </button>
      <button class="dock-btn motion-toggle" type="button" aria-pressed="false">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path class="i-pause" d="M9 6v12M15 6v12" /><path class="i-play" d="M8 5.5v13l10.5-6.5Z" /></svg>
        <span>Pause motion</span>
      </button>
    </div>
  </body>
</html>
`;
}

const page = (opts, body) => head(opts) + header(opts) + body + footer(opts);

/* ------------------------------------------------------------------ */
/* About — content from the Code Constellation Brand Book v1.0         */
/* ------------------------------------------------------------------ */
// The last entry is the pose of our companion that belongs to the value (dist/hero/companion-pose-N.webp).
const VALUES = [
  ["Craft over noise", "Every pixel and every line of code earns its place.", 2],
  ["Outcomes over output", "We sell transformation, not tasks.", 7],
  ["Clarity always", "Plain words, honest timelines, no jargon.", 6],
  ["Explore first", "We test new technology so our clients don’t have to.", 1],
  ["Long term", "Relationships that last well beyond day one.", 8],
];
const JOURNEY = [
  ["Entry", "Brand & Create", "One niche, one clear result. The door in: a brand, a new site, a deck or a reel.", "Project", ["Brand identity and UI/UX", "3D, motion and AI films", "Pitch decks and campaigns", "Templates and content"]],
  ["Expand", "Build", "The product, site or system the brand runs on. Same team, no hand-offs.", "Project", ["Websites and web apps", "SaaS products", "AI systems and integration", "Ecommerce and cloud"]],
  ["Stay", "Grow & Operate", "Automation, CRM, SEO and analytics on a monthly retainer, so you keep growing with the same team.", "Retainer", ["AI automation and agents", "CRM and revenue ops", "SEO and AI search", "Analytics and growth"]],
];
// Team. Every person has a star card in an own colour (js/about-stars.js draws the glitter).
// To put a portrait in front of the star, save the person cut out on a transparent background as
// dist/assets/team/<slug>.webp (4:5, about 1000 x 1250, the body running out at the bottom) and run this script.
// No biographies, links or credentials are shown: names and roles only.
const TEAM = [
  { slug: "sanjai", name: "Sanjai", role: "Founder & CEO", tone: "blue" },
  { slug: "subhiksha", name: "Subhiksha", role: "COO & Automation Engineer", tone: "violet" },
  { slug: "sandeep", name: "Sandeep", role: "Lead Editor", tone: "silver" },
];
// One line runs through all three cards: where it leaves a card, it enters the next one.
const TEAM_LINES = [
  [[34, 318], [84, 132], [214, 58], [332, 104], [400, 150]],
  [[0, 150], [56, 204], [112, 88], [232, 44], [340, 128], [400, 214]],
  [[0, 214], [74, 148], [182, 52], [304, 96], [358, 236]],
];

function teamCard(m, i, base) {
  const cut = existsSync(join(DIST, "assets", "team", `${m.slug}.webp`));
  const line = TEAM_LINES[i];
  const inside = line.filter(([x]) => x > 0 && x < 400);
  return `            <li>
              <article class="team-card${cut ? " has-person" : ""}" data-tone="${m.tone}" aria-labelledby="team-${m.slug}">
                <canvas class="team-star" aria-hidden="true"></canvas>
                <svg class="team-line" viewBox="0 0 400 500" aria-hidden="true"><path pathLength="1" d="M${line.map((p) => p.join(" ")).join("L")}" />${inside.map(([x, y], n) => `<circle cx="${x}" cy="${y}" r="${n % 2 ? 2.6 : 3.8}" />`).join("")}</svg>
${cut ? `                <img class="team-person" src="${base}assets/team/${m.slug}.webp" alt="Portrait of ${esc(m.name)}" width="1000" height="1250" loading="lazy" decoding="async" />\n` : ""}                <div class="team-info">
                  <h3 id="team-${m.slug}">${esc(m.name)}</h3>
                  <p>${esc(m.role)}</p>
                </div>
                <span class="team-index" aria-hidden="true">0${i + 1} / 0${TEAM.length}</span>
              </article>
            </li>`;
}

// The story in stars. Our mark has 18 stars on its outline and one big one at its tip (points on the 860 mark).
const MARK_STARS = [[734, 139], [520, 70], [300, 120], [135, 273], [70, 489], [124, 708], [280, 870], [498, 930], [715, 872], [874, 712], [930, 494], [868, 277], [906, 452], [781, 662], [539, 699], [356, 536], [366, 291], [560, 143], [801.6, 208.8]];
const STORY = { size: 420, x: 170, y: 104 }; // where the mark sits on the 760 x 640 drawing
const onStory = ([x, y]) => [STORY.x + ((x - 70) / 860) * STORY.size, STORY.y + ((y - 70) / 860) * STORY.size].map((v) => +v.toFixed(1));
const STORY_SERVICES = [ // service, its star, side of the name
  ["Brand strategy", 2, "l"], ["Brand identity", 4, "l"], ["Websites & products", 6, "l"],
  ["Growth & search", 18, "r"], ["3D & motion", 10, "r"], ["CRM & operations", 9, "r"], ["AI & automation", 8, "r"],
];
const STORY_PEOPLE = [["Designer", 3], ["Developer", 11], ["Automation", 7]]; // three people, and the stars they become

function storySky(base) {
  const stars = MARK_STARS.map(onStory);
  const label = ([name, n, side]) => {
    const [x, y] = stars[n];
    const gap = n === 18 ? 58 : 16; // that one sits in the middle of our small moon
    return `<text class="story-service" x="${side === "l" ? x - gap : x + gap}" y="${y + 5}" text-anchor="${side === "l" ? "end" : "start"}">${esc(name)}</text>`;
  };
  return `<svg class="story-svg" viewBox="0 0 760 640" aria-hidden="true">
            <image class="story-mark" href="${base}assets/cc-mark-light.svg" x="${STORY.x}" y="${STORY.y}" width="${STORY.size}" height="${STORY.size}" />
            <path class="story-line" pathLength="1" d="M${stars.slice(0, 18).map((p) => p.join(" ")).join("L")}Z" />
            <g class="story-bonds"><path /><path /><path /></g>
            <g class="story-stars">${stars.map(([x, y], n) => `<circle cx="${x}" cy="${y}" r="${[4.6, 3.2, 3.9, 3.2, 5, 3.4, 4.3, 3.2, 4.8, 3.6, 4.3, 3.4, 3, 3.6, 3.2, 3.9, 3.2, 3.4, 5][n]}" />`).join("")}</g>
            ${STORY_SERVICES.map(label).join("")}
            <g class="story-people">${STORY_PEOPLE.map(([name, n]) => `<g data-star="${n}"><circle class="halo" r="26" /><circle r="8" /><text y="${name === "Automation" ? 54 : -40}">${name}</text></g>`).join("")}</g>
          </svg>`;
}

const orbitRings = (cls) => `<svg class="${cls}" viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <g fill="none"><circle cx="1180" cy="680" r="260" /><circle cx="1180" cy="680" r="430" /><circle cx="1180" cy="680" r="600" /><circle cx="1180" cy="680" r="770" /></g>
            <circle class="ring-path" cx="1180" cy="680" r="515" fill="none" />
            <circle class="ring-star" cx="815" cy="316" r="7" />
          </svg>`;

function aboutPage() {
  const base = "";
  const body = `
    <main id="main">
      <section class="about-hero" aria-labelledby="about-title">
        <div class="about-stage">
          ${orbitRings("portrait-rings")}
          <div class="about-words">
            <p class="eyebrow about-eyebrow"><span class="star-dot" aria-hidden="true"></span>About the studio</p>
            <h1 id="about-title" class="about-title">
              <span class="line-mask"><span>One studio.</span></span>
              <span class="line-mask"><span>Connected <em>thinking.</em></span></span>
            </h1>
          </div>
          <img class="about-duo" src="${base}assets/studio-duo.webp?v=2" srcset="${base}assets/studio-duo-sm.webp?v=1 960w, ${base}assets/studio-duo.webp?v=2 1600w" sizes="(max-width: 900px) 114vw, min(48vw, 800px)" alt="Our illustrated coder and designer, side by side" width="1600" height="1113" fetchpriority="high" />
          <div class="about-intro">
            <p>A creative technology studio that designs, builds and grows ambitious brands.</p>
            <dl class="about-facts">
              <div><dt>Founded by</dt><dd>Sanjai K</dd></div>
              <div><dt>Based in</dt><dd>Tamil Nadu, India</dd></div>
              <div><dt>Working</dt><dd>Worldwide</dd></div>
            </dl>
          </div>
        </div>
      </section>

      <section class="about-mission" aria-label="Mission and vision">
        <div class="mission-col">
          <p class="eyebrow">Mission</p>
          <p class="mission-copy">Give ambitious companies the design, engineering and AI of a complete team, connected into one system that makes them look better, work smarter and grow faster.</p>
        </div>
        <div class="mission-col">
          <p class="eyebrow">Vision</p>
          <p class="mission-copy">A world where any ambitious business, wherever it starts, can launch and run like a global brand.</p>
          <p class="annot-line">Built from Tamil Nadu, for the world.</p>
        </div>
      </section>

      <section class="story" aria-label="Our story">
        <div class="story-sky">
          ${storySky(base)}
        </div>
        <div class="story-copy">
          <article class="story-text">
            <p class="eyebrow"><span class="story-num">01</span> Why we started</p>
            <h2>Good ideas deserve a connected team.</h2>
            <p>Founders and teams often juggle a designer, a developer and an automation freelancer who never talk to each other. Code Constellation was built so one team owns the whole job, from the first impression to the systems that run the business.</p>
          </article>
          <article class="story-text">
            <p class="eyebrow"><span class="story-num">02</span> Where we are going</p>
            <h2>Every service is a star. Together, a shape people recognise.</h2>
            <p>Brand, product and growth connect into one system. We bring design thinking and thoughtful engineering to the same table, with a focus on clarity, craft and work that lasts.</p>
          </article>
        </div>
      </section>

      <section class="team" aria-labelledby="team-title">
        <div class="team-night">
          <div class="team-head">
            <p class="eyebrow">The team</p>
            <h2 id="team-title">The people behind the possibilities.</h2>
            <p class="block-sub">Meet the team connecting creativity, technology and execution.</p>
          </div>
          <ul class="team-row" data-later="${base}js/about-stars.js?v=${V}">
${TEAM.map((m, i) => teamCard(m, i, base)).join("\n")}
          </ul>
        </div>
      </section>

      <section class="values" aria-labelledby="values-title">
        <div class="values-side">
          <p class="eyebrow">Core values</p>
          <h2 id="values-title">Five values. One way of working.</h2>
          <div class="values-guide" aria-hidden="true">
            <span class="values-orbit"><i></i></span>
${VALUES.map(([, , pose], i) => `            <img class="${i ? "" : "is-on"}" src="${base}hero/companion-pose-${pose}.webp" alt="" width="516" height="560" loading="lazy" decoding="async" />`).join("\n")}
          </div>
        </div>
        <ol class="value-list">
${VALUES.map(
  ([t, c, pose], i) => `          <li class="value-row">
            <span class="value-num">0${i + 1}</span>
            <div>
              <h3>${esc(t)}</h3>
              <p>${esc(c)}</p>
            </div>
            <img class="value-pose" src="${base}hero/companion-pose-${pose}.webp" alt="" width="516" height="560" loading="lazy" decoding="async" />
          </li>`,
).join("\n")}
        </ol>
      </section>

      <section class="journey-about" aria-labelledby="journey-title">
        <div class="block-head">
          <p class="eyebrow">The client journey</p>
          <h2 id="journey-title">How a client travels.</h2>
          <p class="block-sub">Every client enters through one pillar and grows into all three. Project, then retainer, then long-term partnership.</p>
        </div>
        <div class="journey-track">
          <svg class="journey-line-about" viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true"><path d="M20 20 H1180" /></svg>
          <span class="journey-star" aria-hidden="true"></span>
          <ol class="journey-steps">
${JOURNEY.map(
  ([stage, pillar, copy, kind, services], i) => `            <li>
              <span class="step-dot" aria-hidden="true"></span>
              <p class="eyebrow">0${i + 1} · ${esc(stage)}</p>
              <h3>${esc(pillar)} <span class="step-kind">${esc(kind)}</span></h3>
              <p>${esc(copy)}</p>
              <ul class="step-list">${services.map((it) => `<li>${esc(it)}</li>`).join("")}</ul>
            </li>`,
).join("\n")}
          </ol>
        </div>
        <a class="cta journey-all" href="${base}index.html#services"><span class="label">See all services</span>${arrowChip}</a>
      </section>
    </main>
`;
  return page(
    {
      base,
      css: "about",
      current: "about",
      title: "About | Code Constellation",
      description: "Code Constellation is a creative technology studio founded by Sanjai K in Tamil Nadu, India, working worldwide.",
    },
    body,
  );
}

/* ------------------------------------------------------------------ */
/* Case studies                                                        */
/* ------------------------------------------------------------------ */
// Image slots, in layout order: wide 16:9, tall 4:5, 4:3, strip 21:9, three squares.
// Replace a slot's .slot-frame with <img src="..." alt="..."> when an approved image exists.
const SLOT_SHAPES = [
  ["wide", "16 / 9", "2400 × 1350"],
  ["tall", "4 / 5", "1600 × 2000"],
  ["half", "4 / 3", "2000 × 1500"],
  ["strip", "21 / 9", "2520 × 1080"],
  ["square", "1 / 1", "1600 × 1600"],
  ["square", "1 / 1", "1600 × 1600"],
  ["square", "1 / 1", "1600 × 1600"],
];
const SLOTS = {
  poppio: ["Hero visual", "Brand mark", "Key visual: detail", "Wide brand scene", "Colour", "Typography", "Application"],
  "tesla-roadster": ["Product page: desktop hero", "Product page: mobile", "Storytelling section", "Scroll sequence strip", "Detail module 01", "Detail module 02", "Detail module 03"],
  vespera: ["Hero visual", "Detail", "Key frame", "Wide scene", "Frame 01", "Frame 02", "Frame 03"],
  "sanjai-portfolio": ["Interactive 3D head: hero", "Mobile view", "Interaction still", "Process strip", "Still 01", "Still 02", "Still 03"],
  "instant-lead-reply": ["Enquiry in, reply out", "Replies in the lead's language", "Urgent messages go first", "Every opening checked by code", "One row per lead", "The team knows who to call", "One gentle follow-up"],
  "audit-to-proposal": ["Address in, audit out", "A quote behind every point", "Made-up quotes are dropped", "A second AI checks the first", "Mobile speed from Google", "A proposal outline, no prices", "It stops at the draft"],
  "catalogue-concierge": ["Message in, product cards out", "Prices worked out by code", "The AI never writes a price", "Every opening checked before sending", "No rate today, no price", "Unusual requests go to a person", "One follow-up, never a second"],
  "enquiry-to-site-visit": ["An enquiry in, a visit booked", "Only residences still for sale", "Floor plans sent with the reply", "The AI never states a price", "One buyer for each time", "A reminder the day before", "Investment questions go to a person"],
};
/* Only client work and lab projects carry a tag. */
const KIND = { "Client work": "client", Lab: "lab" };
const chip = (p, cls = "") => (p.label ? `<span class="${cls}kind-chip kind-${KIND[p.label]}">${esc(p.label)}</span>` : "");

// Hover colour (brand palette only) and the focal point of the detail crop revealed on hover.
const CARD_STYLE = {
  poppio: ["#C9CAEE", "42% 55%"],
  "tesla-roadster": ["#0A1033", "40% 62%"],
  vespera: ["#8A90EE", "56% 42%"],
  "sanjai-portfolio": ["#0A1033", "50% 35%"],
  "instant-lead-reply": ["#0A1033", "69% 69%"],
  "audit-to-proposal": ["#C9CAEE", "54% 50%"],
  "catalogue-concierge": ["#C9CAEE", "50% 55%"],
  "enquiry-to-site-visit": ["#0A1033", "62% 60%"],
  "breathe-out": ["#2B45D8", "46% 42%"],
  aurelle: ["#C9CAEE", "58% 46%"],
  neige: ["#0A1033", "50% 58%"],
  "commit-city": ["#2B45D8", "50% 50%"],
  solenne: ["#8A90EE", "50% 48%"],
  aeris: ["#C9CAEE", "50% 42%"],
  kesar: ["#8A90EE", "50% 45%"],
  sidera: ["#0A1033", "50% 45%"],
  attar: ["#C9CAEE", "60% 45%"],
  kaamos: ["#2B45D8", "52% 58%"],
  "pearl-pop": ["#C9CAEE", "50% 45%"],
  aerie: ["#0A1033", "44% 42%"],
  arca: ["#0A1033", "48% 48%"],
  "pixel-worlds": ["#2B45D8", "50% 50%"],
  cascada: ["#2F6BFF", "62% 48%"],
  "under-construction": ["#2B45D8", "56% 44%"],
  "seven-deserts": ["#0A1033", "46% 48%"],
  "somebody-lives-here": ["#8A90EE", "58% 45%"],
  "the-morning-of": ["#0A1033", "50% 44%"],
  "pull-the-thread": ["#C9CAEE", "42% 50%"],
};

/* The pictures of the first cards are on their way at once, all others when they come near. Small phones get the small copy. */
function card(p, base, indent = "          ", first = 9) {
  const [accent, focus] = CARD_STYLE[p.slug];
  const kind = KIND[p.label] || "own";
  const img = `${base}assets/${p.image}.webp`;
  return `${indent}<li class="project-card" data-kind="${kind}" style="--accent: ${accent}; --focus: ${focus}">
${indent}  <a href="${base}work/${p.slug}.html" data-cursor="View case">
${indent}    <div class="project-media">
${indent}      <div class="project-mask"><img src="${img}" srcset="${base}assets/${p.image}-sm.webp 768w, ${img} 1536w" sizes="(max-width: 760px) 92vw, 1536px" alt="${esc(p.alt)}" width="1536" height="1024" loading="${first < 3 ? "eager" : "lazy"}"${first ? "" : ' fetchpriority="high"'} decoding="async" /></div>
${indent}      <span class="blob blob-fill" aria-hidden="true"></span>
${indent}      <span class="blob blob-detail" aria-hidden="true"><img src="${img}" alt="" width="1536" height="1024" loading="lazy" decoding="async" /></span>
${p.label ? `${indent}      ${chip(p, "project-tag ")}\n` : ""}${indent}    </div>
${indent}    <div class="project-meta">
${indent}      <h3>${esc(p.name)}</h3>
${indent}      <p>${esc(p.category)}</p>
${indent}      <span class="arrow-chip"></span>
${indent}    </div>
${indent}  </a>
${indent}</li>`;
}

/* ------------------------------------------------------------------ */
/* Work index                                                          */
/* ------------------------------------------------------------------ */
/* The last card of the Work page: a new planet with a flag, for the next client.
   It takes the places that are left open in the last row, and only shows when there are any. */
function yoursCard(base) {
  const left = (cols) => (cols - (PROJECTS.length % cols)) % cols;
  if (!left(3) && !left(2)) return "";
  return `          <li class="work-yours${left(3) ? " fill-3" : ""}${left(2) ? " fill-2" : ""}" style="--in3: ${left(3)}; --in2: ${left(2)}">
            <div class="yours-sky">
              <img class="yours-planet" src="${base}assets/home/planet-sm.webp" alt="" width="1300" height="380" loading="lazy" decoding="async" />
              <img class="yours-guide" src="${base}assets/home/guide-flag.webp" alt="" width="495" height="481" loading="lazy" decoding="async" />
              <div class="yours-copy">
                <h3>This one is yours.</h3>
                <button class="cta" type="button" data-contact><span class="label">Book a discovery call</span>${arrowChip}</button>
              </div>
            </div>
          </li>`;
}

function workPage() {
  const base = "";
  const counts = PROJECTS.reduce((m, p) => ((m[KIND[p.label] || "own"] = (m[KIND[p.label] || "own"] || 0) + 1), m), {});
  const filters = [
    ["all", "All", PROJECTS.length],
    ["client", "Client work", counts.client || 0],
    ["lab", "Lab", counts.lab || 0],
  ].filter(([, , c]) => c > 0);
  const body = `
    <main id="main">
      <section class="work-hero" aria-labelledby="work-page-title">
        <div>
          <p class="eyebrow"><span class="star-dot" aria-hidden="true"></span>Work</p>
          <h1 id="work-page-title" class="work-page-title">
            <span class="line-mask"><span>Ideas,</span></span>
            <span class="line-mask"><span>made <em>tangible.</em></span></span>
          </h1>
        </div>
        <div class="work-intro">
          <img class="work-mascot" src="${base}assets/characters/mascot-point.webp?v=2" alt="" width="701" height="900" decoding="async" />
          <p>Projects of our own and lab experiments.${SHOW_3D_PAGE ? ` <a href="${base}3d-websites.html">How we build 3D websites</a>` : ""}</p>
        </div>
      </section>

      <section class="work-list" aria-label="All projects">
        <h2 class="sr-only">All projects</h2>
        <div class="work-filters" role="group" aria-label="Filter projects">
${filters.map(([key, label, c], i) => `          <button class="filter-chip" type="button" data-filter="${key}" aria-pressed="${i === 0}">${esc(label)} <span>${String(c).padStart(2, "0")}</span></button>`).join("\n")}
        </div>
        <p class="sr-only" aria-live="polite" data-filter-status></p>
        <ul class="work-grid work-index">
${PROJECTS.map((p, i) => card(p, base, undefined, i)).join("\n")}
${yoursCard(base)}
        </ul>
      </section>
    </main>
`;
  return page(
    {
      base,
      css: "work",
      current: "work",
      title: "Work | Code Constellation",
      description: "Projects of our own and lab experiments by Code Constellation.",
    },
    body,
  );
}

function shot(slug, [file, label], [shape, ar, px], n) {
  const [w, h] = px.split(" × ");
  return `          <figure class="shot slot-${shape}">
            <div class="slot" style="--ar: ${ar}"><img src="../assets/work/${slug}/${file}.webp" alt="${esc(label)}" width="${w}" height="${h}" loading="lazy" decoding="async" /></div>
            <figcaption class="annot-line"><span>Fig. ${String(n).padStart(2, "0")}</span> ${esc(label)}</figcaption>
          </figure>`;
}

function slot(label, [shape, ar, px], n, pending) {
  return `          <figure class="slot slot-${shape}" style="--ar: ${ar}">
            <div class="slot-frame">
              <span class="slot-icon" aria-hidden="true"></span>
              <span class="slot-label">${esc(label)}</span>
              <span class="slot-annot">IMG ${String(n).padStart(2, "0")} · ${ar.replace(/ /g, "")} · ${px} · ${pending}</span>
            </div>
          </figure>`;
}

/* Phones get a smaller copy of the big pictures: <name>-m.webp next to <name>.webp. */
function webpSize(file) {
  const b = Buffer.alloc(30);
  const f = openSync(file, "r");
  readSync(f, b, 0, 30, 0);
  closeSync(f);
  const kind = b.toString("latin1", 12, 16);
  if (kind === "VP8X") return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  if (kind === "VP8L") {
    const bits = b.readUInt32LE(21);
    return [(bits & 0x3fff) + 1, ((bits >>> 14) & 0x3fff) + 1];
  }
  return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
}
const webpWidth = (file) => webpSize(file)[0];
function phoneCopy(base, dir, file, phoneSize) {
  const small = join(DIST, dir, `${file}-m.webp`);
  if (!existsSync(small)) return "";
  const full = webpWidth(join(DIST, dir, `${file}.webp`));
  return ` srcset="${base}${dir}/${file}-m.webp ${webpWidth(small)}w, ${base}${dir}/${file}.webp ${full}w" sizes="(max-width: 760px) ${phoneSize}, ${full}px"`;
}

function storyPage(p, i) {
  const base = "../";
  const s = p.story;
  const phone = (file, size = "103vw") => phoneCopy(base, `assets/work/${p.slug}`, file, size);
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const kind = KIND[p.label] || "own";
  const src = (file) => `${base}assets/work/${p.slug}/${file}.webp`;
  // Every picture says how big it is, so the browser keeps its place before it arrives.
  const size = (file) => {
    const [w, h] = webpSize(join(DIST, "assets/work", p.slug, `${file}.webp`));
    return ` width="${w}" height="${h}"`;
  };
  const media = ([file, alt, ar]) =>
    `<div class="story-media" style="--ar: ${ar}"><img src="${src(file)}"${phone(file)} alt="${esc(alt)}"${size(file)} loading="lazy" decoding="async" /></div>`;
  const rows = s.blocks
    .map((b) =>
      b[0] === "film"
        ? `        <div class="story-row"><div class="story-media story-film" style="--ar: ${b[3]}"><img src="${src(b[1])}" alt="${esc(b[2])}"${size(b[1])} loading="lazy" decoding="async" /><video muted loop playsinline preload="none" aria-label="${esc(b[4])}"><source src="${base}assets/work/${p.slug}/${b[1]}.webm" type='video/webm; codecs="av01.0.08M.08"' /><source src="${base}assets/work/${p.slug}/${b[1]}.mp4" type="video/mp4" /></video></div></div>`
        : b[0] === "pair"
        ? `        <div class="story-row story-pair">${media(b[1])}${media(b[2])}</div>`
        : `        <div class="story-row">${media([b[1], b[2], b[3]])}</div>`,
    )
    .join("\n");
  const body = `
    <main id="main" class="case case-story case-${kind}">
      <section class="case-hero" aria-labelledby="case-title">
        <div class="case-topline">
          <a class="back-link" href="${base}work.html"><span aria-hidden="true">←</span> All work</a>
          <span class="case-index">${String(i + 1).padStart(2, "0")} / ${String(PROJECTS.length).padStart(2, "0")}</span>
        </div>
        <p class="case-label">${chip(p)}<span class="eyebrow">${esc(s.sector)}</span></p>
        <h1 id="case-title" class="case-title"><span class="line-mask"><span>${esc(p.name)}</span></span></h1>
      </section>

      <figure class="case-cover story-cover">
        <div class="cover-mask">
          <img src="${src(s.hero[0])}"${phone(s.hero[0], "133vw")} alt="${esc(s.hero[1])}"${size(s.hero[0])} fetchpriority="high"${s.heroPos ? ` style="object-position: ${s.heroPos}"` : ""} />
        </div>
      </figure>

      <section class="story-intro" aria-label="About the project">
        <aside class="story-facts">
          <dl>
${s.facts.map(([k, v]) => `            <div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("\n")}
          </dl>${p.live ? `
          <a class="cta case-live" href="${esc(p.live)}" target="_blank" rel="noopener"><span class="label">${esc(p.liveLabel || "Visit the live site")}</span><span class="arrow-chip"></span></a>` : ""}
        </aside>
        <div class="story-text">
          <h2 class="story-h">The context</h2>
${s.context.map((t) => `          <p>${esc(t)}</p>`).join("\n")}
          <h2 class="story-h">The solution</h2>
${s.solution.map((t) => `          <p>${esc(t)}</p>`).join("\n")}
          <ul class="story-tags" aria-label="What we did">
${s.tags.map((t) => `            <li>${esc(t)}</li>`).join("\n")}
          </ul>
        </div>
      </section>

      <section class="story-gallery" aria-label="Project images">
${rows}
      </section>
      <p class="story-note">${esc(s.note)}</p>

      <nav class="case-nav" aria-label="More projects">
        <a class="case-prev" href="${prev.slug}.html"><span aria-hidden="true">←</span> ${esc(prev.name)}</a>
        <a class="case-next" href="${next.slug}.html" data-cursor="Next case">
          <span class="eyebrow">Next project${next.label ? ` · ${esc(next.label)}` : ""}</span>
          <span class="next-name">${esc(next.name)}</span>
          <span class="next-media"><img src="${base}assets/${next.image}-sm.webp" alt="" width="768" height="512" loading="lazy" /></span>
        </a>
      </nav>
    </main>
`;
  return page(
    { base, css: "case", current: "work", title: `${p.name} | Code Constellation`, description: p.label ? `${p.label}: ${p.lead}` : p.lead },
    body,
  );
}

function casePage(p, i) {
  const base = "../";
  const next = PROJECTS[(i + 1) % PROJECTS.length];
  const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length];
  const kind = KIND[p.label] || "own";
  const unofficial = Boolean(p.unofficial);
  const pending = "Placeholder";
  const did = p.did
    ? `<ol class="case-list">${p.did.map((d, k) => `<li><span>0${k + 1}</span>${esc(d)}</li>`).join("")}</ol>`
    : `<p class="awaiting"><span class="awaiting-dot" aria-hidden="true"></span>Brief and deliverables awaiting content.</p>`;
  const results = p.results
    ? `
      <section class="case-results" aria-labelledby="results-title">
        <p class="eyebrow" id="results-title">Results</p>
        <ul>
${p.results.map(([big, small]) => `          <li><strong>${esc(big)}</strong><span>${esc(small)}</span></li>`).join("\n")}
        </ul>
      </section>`
    : "";
  const disclaimer = unofficial ? `<p class="unofficial-banner"><span class="star-dot" aria-hidden="true"></span>${esc(p.notes[0])}</p>` : "";
  const body = `
    <main id="main" class="case case-${kind}">
      <section class="case-hero" aria-labelledby="case-title">
        <div class="case-topline">
          <a class="back-link" href="${base}work.html"><span aria-hidden="true">←</span> All work</a>
          <span class="case-index">${String(i + 1).padStart(2, "0")} / ${String(PROJECTS.length).padStart(2, "0")}</span>
        </div>
        <p class="case-label">${chip(p)}<span class="eyebrow">${esc(p.category)}</span></p>
        <h1 id="case-title" class="case-title"><span class="line-mask"><span>${esc(p.name)}</span></span></h1>
        <div class="case-intro">
          <div class="case-lead-col">
            <p class="case-lead">${esc(p.lead)}</p>${p.live ? `
            <a class="cta case-live" href="${esc(p.live)}" target="_blank" rel="noopener"><span class="label">Visit the live site</span><span class="arrow-chip"></span></a>` : ""}
          </div>
          <dl class="case-meta">
${p.meta.map(([k, v]) => `            <div><dt>${esc(k)}</dt><dd${/awaiting/i.test(v) ? ' class="is-awaiting"' : ""}>${esc(v)}</dd></div>`).join("\n")}
          </dl>
        </div>
      </section>

      <figure class="case-cover">
        <div class="cover-mask">
          <img src="${base}assets/${p.image}.webp" alt="${esc(p.alt)}" width="1536" height="1024" fetchpriority="high" />
        </div>
        <figcaption class="annot-line"><span>Fig. 01</span> ${p.cover ? esc(p.cover) : "Illustrative cover artwork"}${unofficial ? " · Unofficial" : ""}</figcaption>
      </figure>
      ${disclaimer}

      <section class="case-body" aria-label="Case study">
        <div class="case-col">
          <p class="eyebrow">Overview</p>
          <p class="case-overview">${esc(p.overview)}</p>
        </div>
        <div class="case-col">
          <p class="eyebrow">What we did</p>
          ${did}
        </div>
      </section>
${results}
      <section class="case-gallery" aria-labelledby="gallery-title">
        <div class="gallery-title-row">
          <p class="eyebrow" id="gallery-title">Selected frames</p>
          <p class="gallery-note">${p.gallery ? "Real captures of the site." : "Image slots reserved for project visuals."}</p>
        </div>
        <div class="slot-grid">
${p.gallery ? p.gallery.map((g, k) => shot(p.slug, g, SLOT_SHAPES[k], k + 2)).join("\n") : SLOTS[p.slug].map((label, k) => slot(label, SLOT_SHAPES[k], k + 2, pending)).join("\n")}
        </div>
      </section>

      <aside class="case-notes" aria-label="Notes on this project">
        <p class="eyebrow">Notes</p>
        <ul>
${p.notes.map((n) => `          <li>${esc(n)}</li>`).join("\n")}
        </ul>
      </aside>

      <nav class="case-nav" aria-label="More projects">
        <a class="case-prev" href="${prev.slug}.html"><span aria-hidden="true">←</span> ${esc(prev.name)}</a>
        <a class="case-next" href="${next.slug}.html" data-cursor="Next case">
          <span class="eyebrow">Next project${next.label ? ` · ${esc(next.label)}` : ""}</span>
          <span class="next-name">${esc(next.name)}</span>
          <span class="next-media"><img src="${base}assets/${next.image}-sm.webp" alt="" width="768" height="512" loading="lazy" /></span>
        </a>
      </nav>
    </main>
`;
  return page(
    {
      base,
      css: "case",
      current: "work",
      title: `${p.name} | Code Constellation`,
      description: p.label ? `${p.label}: ${p.lead}` : p.lead,
    },
    body,
  );
}

/* ------------------------------------------------------------------ */
/* 3D websites: the page for people who look for a studio that builds them */
/* ------------------------------------------------------------------ */
/* false: the page is online at its address, but no page links to it and search engines are told to leave it out.
   true: it is linked from Home, Work and the footer, and it is in the sitemap and in llms.txt. */
const SHOW_3D_PAGE = false;
const THREE_BUILT = ["under-construction", "somebody-lives-here", "seven-deserts", "the-morning-of", "pull-the-thread", "commit-city", "poppio", "kaamos", "solenne"];
const THREE_ASKED = [
  ["What is a 3D website?", "A website where part of the page is a three-dimensional scene. People can turn a product, walk through a place or play with it, right in the browser. There is nothing to install."],
  ["What does a 3D website cost?", "It depends on how much has to be modelled, what people can do with it and how many pages there are. One product to turn around is a small job, a whole world is a big one. Tell us what you have in mind, and you get a clear proposal before work begins."],
  ["How long does it take?", "The 3D decides that. One scene is much quicker than a website with many. We agree on the dates with you before we start, and you can follow the work while it grows."],
  ["Does it work on a phone?", "Yes. We make a phone version of every scene: lighter models, smaller pictures, and a still picture where a phone cannot show 3D. People who prefer less motion get a calm version."],
  ["Will 3D make our website slow?", "Not when the page comes first and the 3D after it. That is how we build. On 28 December 2026 the home page of this website, with its films and its night sky, scored 100 of 100 for speed in Google’s PageSpeed test on a phone."],
  ["Can Google and AI assistants read a 3D website?", "They read words. So we keep the words as real text on the page, with clear titles and descriptions, and put the scene around them. People get the 3D, search engines get the text."],
  ["Can you add 3D to the website we already have?", "Yes. A product to turn around or one moving scene can live inside an existing page. We look at how your website is built and tell you what is possible."],
  ["What do you need from us to start?", "What you sell, and what people should do at the end: book, buy or ask. Photos, drawings and 3D files help if you have them. If you don’t, we make them."],
];
function threePage() {
  const base = "";
  const film = (slug, file, alt, label) => `<div class="three-film story-film"><img src="${base}assets/work/${slug}/${file}.webp" alt="${esc(alt)}" width="1920" height="1080" loading="lazy" decoding="async" /><video muted loop playsinline preload="none" aria-label="${esc(label)}"><source src="${base}assets/work/${slug}/${file}.webm" type="video/webm" /><source src="${base}assets/work/${slug}/${file}.mp4" type="video/mp4" /></video></div>`;
  const row = (what, live, movie) => `            <tr><th scope="row">${what}</th><td data-kind="Live 3D">${live}</td><td data-kind="A film you scroll">${movie}</td></tr>`;
  const built = THREE_BUILT.map((slug) => PROJECTS.find((p) => p.slug === slug));
  const body = `
    <main id="main" class="three">
      <section class="three-hero" aria-labelledby="three-title">
        <p class="eyebrow">3D websites</p>
        <h1 id="three-title">
          <span class="line-mask"><span>3D websites</span></span>
          <span class="line-mask"><span>you can <em>walk into.</em></span></span>
        </h1>
        <div class="three-intro">
          <p>We design and build 3D websites for brands worldwide: live scenes people can turn and explore, and films that play as they scroll. One studio does the idea, the design, the 3D and the code.</p>
          <div class="three-actions">
            <button class="cta" type="button" data-contact><span class="label">Let’s talk</span>${arrowChip}</button>
            <button class="three-jump" type="button" data-go="three-built">See some we built</button>
          </div>
        </div>
      </section>

      <section class="three-live" aria-labelledby="three-live-title">
        <div class="three-window story-film">
          <img src="${base}assets/work/breathe-out/photo-letting-go.webp" srcset="${base}assets/work/breathe-out/photo-letting-go-m.webp 1600w, ${base}assets/work/breathe-out/photo-letting-go.webp 2800w" sizes="(max-width: 760px) 180vw, 100vw" alt="A dandelion letting its seeds go at sunrise, with windmills and tulips behind it" width="2800" height="1400" fetchpriority="high" />
          <video muted loop playsinline preload="none" aria-hidden="true"><source src="${base}assets/work/breathe-out/film-one-round.webm" type="video/webm" /><source src="${base}assets/work/breathe-out/film-one-round.mp4" type="video/mp4" /></video>
          <div class="three-window-copy">
            <h2 id="three-live-title">This one is live.</h2>
            <p>Press start. The film stops and the real world opens, right here in your browser.</p>
            <button class="cta" type="button" data-live="${base}play/breathe-out"><span class="label">Start</span>${arrowChip}</button>
          </div>
        </div>
        <p class="three-note">Breathe Out, a small 3D world we made. It loads when you press start, about 7 MB. <a href="${base}work/breathe-out.html">Read how we made it</a></p>
      </section>

      <section class="three-kinds" aria-labelledby="three-kinds-title">
        <h2 id="three-kinds-title">Two kinds of 3D website.</h2>
        <div class="three-pair">
          <article>
            ${film("under-construction", "film-under-construction", "A blue work jacket on a yellow building site, with tiny builders on it", "A film of the Under Construction website: tiny builders sew a jacket while the page scrolls.")}
            <h3>Live 3D</h3>
            <p>The scene is made in the browser while people look at it. They can turn it, walk around in it and change it.</p>
            <p class="three-good">Good for products people want to inspect, places they want to enter, games and data.</p>
          </article>
          <article>
            ${film("aurelle", "film-aurelle", "A ring rising out of a pool of molten gold", "A film of the AURELLE website: the scroll takes a ring from raw gold to a hand.")}
            <h3>A film you scroll</h3>
            <p>We make a film for your brand, shot by shot, with AI tools and by hand. The scroll plays it, forwards and backwards.</p>
            <p class="three-good">Good for jewellery, hotels, property and food: things that have to look real.</p>
          </article>
        </div>
        <table class="three-table">
          <caption class="sr-only">Live 3D and a film you scroll, side by side</caption>
          <thead>
            <tr><th scope="col"><span class="sr-only">Question</span></th><th scope="col">Live 3D</th><th scope="col">A film you scroll</th></tr>
          </thead>
          <tbody>
${row("What people do", "Turn, zoom, walk, choose, play", "Scroll forwards and backwards")}
${row("How it looks", "Like a model or a small world", "Like a film or a photograph")}
${row("On a phone", "A lighter copy of the scene", "The same film in a smaller size")}
${row("What we need from you", "The product, or its 3D files if they exist", "Photos, or only the idea")}
          </tbody>
        </table>
        <p class="three-both">Some websites use both. <a href="${base}work/kaamos.html">KAAMOS</a> starts as a film and ends in a cabin you can walk around.</p>
      </section>

      <section id="three-built" class="three-built" aria-labelledby="three-built-title">
        <div class="three-head">
          <h2 id="three-built-title">Some we built.</h2>
          <p>Our own projects. The brands are made up, unless a page says otherwise.</p>
        </div>
        <ul class="work-grid three-grid">
${built.map((p) => card(p, base)).join("\n")}
        </ul>
        <a class="cta" href="${base}work.html"><span class="label">See all ${PROJECTS.length} projects</span>${arrowChip}</a>
      </section>

      <section class="three-how" aria-labelledby="three-how-title">
        <h2 id="three-how-title">How we build one.</h2>
        <ol>
          <li><span class="three-no" aria-hidden="true">01</span><h3>The idea</h3><p>What should people do on the page, and what should they remember? We agree on that before anything is drawn.</p></li>
          <li><span class="three-no" aria-hidden="true">02</span><h3>The look</h3><p>You see still pictures of the main moments first. A picture is quick to change, a finished scene is not.</p></li>
          <li><span class="three-no" aria-hidden="true">03</span><h3>The 3D</h3><p>We model, light and move the scene, or we make the film. You watch it grow in your own browser.</p></li>
          <li><span class="three-no" aria-hidden="true">04</span><h3>The website</h3><p>Words, pages, forms, speed and search. We test it on phones and computers before it goes live.</p></li>
        </ol>
      </section>

      <section class="faq three-faq" aria-labelledby="three-faq-title">
        <div class="faq-aside">
          <h2 id="three-faq-title">Before you ask.</h2>
          <img class="faq-companion" src="${base}assets/characters/mascot-point.webp?v=2" alt="" width="701" height="900" loading="lazy" decoding="async" />
        </div>
        <div class="faq-list">
${THREE_ASKED.map(([q, a]) => `          <details name="three-faq">
            <summary>${esc(q)}<span class="faq-icon" aria-hidden="true"></span></summary>
            <div class="faq-body"><p>${esc(a)}</p></div>
          </details>`).join("\n")}
        </div>
      </section>
    </main>

    <dialog id="live" class="three-stage" aria-label="Breathe Out, a live 3D world">
      <button class="close" type="button" aria-label="Close the 3D world">×</button>
      <div class="three-stage-room"></div>
    </dialog>
`;
  return page({ base, css: "three", current: "", title: "3D website design and development studio | Code Constellation", description: "We design and build 3D websites for brands worldwide: live 3D scenes, products people can turn, and films that play as you scroll. See some we built." }, body);
}

/* ------------------------------------------------------------------ */
/* Privacy: say here what the form and the visitor counter really do.   */
/* ------------------------------------------------------------------ */
function privacyPage() {
  const base = "";
  const parts = [
    ["When you write to us", `<p>The form asks for your name, your email and what you have in mind. With it we save the time, the page you were on and the site that led you to us.</p><p>It arrives in our inbox and in our list of enquiries. Both are kept with Google. We use it to answer you and to plan the work with you. We do not sell it, and we do not put you on a mailing list.</p>`],
    ["When you look around", `<p>We count visits with a service called Metricool, to see which pages people like. Your browser sends it the page you open, the size of your window and the site you came from. As with every website, your IP address is part of that request, and it shows the country.</p><p>No cookies are set for this, and we do not know who you are, unless you tell us.</p>`],
    ["What stays in your browser", `<p>Your browser remembers small things for you, such as whether sound and motion are on. They never leave your device, and they are gone when you close the tab.</p>`],
    ["Links to other places", `<p>Some projects open on other addresses, and we have pages on Instagram and LinkedIn. Once you are there, their own rules apply.</p>`],
    ["Your details, your choice", `<p>We keep an enquiry for as long as we need it to answer you or to work with you. You can ask us what we have about you, correct it or have it deleted. One email is enough.</p><p><a class="plain-mail" href="mailto:${EMAIL}">${EMAIL}</a></p>`],
  ];
  const body = `
    <main id="main" class="plain-page">
      <p class="eyebrow">Privacy</p>
      <h1>Your details, in plain words.</h1>
      <p class="plain-lead">This website belongs to Code Constellation, a creative technology studio in Tamil Nadu, India. Here is what happens to your details, and what does not.</p>
${parts.map(([title, text]) => `      <section>
        <h2>${title}</h2>
        <div>${text}</div>
      </section>`).join("\n")}
      <p class="plain-date">Last changed on 29 December 2026.</p>
    </main>
`;
  return page({ base, css: "plain", script: false, current: "", title: "Privacy | Code Constellation", description: "How Code Constellation handles your details: what the contact form saves, how visits are counted, and how to have your data corrected or deleted." }, body);
}

/* ------------------------------------------------------------------ */
/* 404                                                                 */
/* ------------------------------------------------------------------ */
function notFound() {
  // Root-relative so it works from any missing path on a root-hosted site.
  const base = "/";
  const crewPart = (name) => `<div class="lost-character lost-${name}" data-character data-animated="/assets/404/${name}-loop.webp?v=28"><img class="lost-poster" src="/assets/404/${name}-poster.webp?v=28" alt="" width="720" height="1280" draggable="false" fetchpriority="high" /><video class="lost-loop" data-lost-video muted loop playsinline preload="metadata" controlslist="nodownload noremoteplayback" disablepictureinpicture disableremoteplayback draggable="false" poster="/assets/404/${name}-poster.webp?v=28"><source src="/assets/404/${name}-loop.webm?v=28" type="video/webm" /></video></div>`;
  const body = `
    <main id="main" class="lost-page">
      <section class="lost-sector" aria-labelledby="lost-heading">
        <div class="lost-topline"><p class="eyebrow"><span class="lost-status-dot"></span>404 / Coordinates unknown</p><span class="lost-coordinate" aria-hidden="true">CC · DEEP SPACE</span></div>
        <div class="lost-scene" role="img" aria-label="Our coder searches the sky, our designer checks a star map, and our companion points the way home.">
          <div class="lost-code" aria-hidden="true">4<span>0</span>4</div>
          <svg class="lost-orbit" viewBox="0 0 1200 560" fill="none" aria-hidden="true"><ellipse cx="600" cy="290" rx="535" ry="140" transform="rotate(-13 600 290)" /><path class="lost-trail" d="M92 369C171 481 1062 359 1113 181" /><g class="lost-star"><path d="m1070 100 6 19 19 6-19 6-6 19-6-19-19-6 19-6Z"/></g><circle cx="134" cy="402" r="5"/><circle cx="1010" cy="208" r="3"/></svg>
          <div class="lost-crew lost-crew-separate">${crewPart("coder")}${crewPart("companion")}${crewPart("designer")}</div>
          <span class="lost-scene-note" aria-hidden="true">THREE EXPLORERS. ONE WRONG TURN.</span>
        </div>
        <div class="lost-copy">
          <h1 id="lost-heading">A little off <em>orbit.</em></h1>
          <p>Our crew couldn’t find this page.<br />Let’s get you back to somewhere good.</p>
          <div class="lost-actions"><a class="cta" href="/index.html"><span class="label">Back to Earth</span>${arrowChip}</a><a class="lost-work-link" href="/work.html">Explore our work <span aria-hidden="true">↗</span></a></div>
          <button class="lost-signal" type="button" aria-label="Send a signal to our crew"><span aria-hidden="true">✦</span> Send a signal</button>
          <p class="lost-reply" role="status" aria-live="polite"></p>
        </div>
      </section>
    </main>
`;
  return page({ base, css: "lost", current: "", title: "A little off orbit | Code Constellation", description: "Our crew couldn’t find this page. Head home or explore Code Constellation’s work." }, body);
}

/* ------------------------------------------------------------------ */
const seo = makeSeo({ DIST, PROJECTS, TEAM, hidden: SHOW_3D_PAGE ? [] : ["3d-websites"] });
const out = (rel, html) => {
  const file = join(DIST, rel);
  mkdirSync(dirname(file), { recursive: true });
  writeFileSync(file, seo.page(rel, html));
  console.log("wrote", rel);
};
out("about.html", aboutPage());
PROJECTS.forEach((p, i) => out(`work/${p.slug}.html`, p.story ? storyPage(p, i) : casePage(p, i)));
out("privacy.html", privacyPage());
out("3d-websites.html", threePage());
out("404.html", notFound());
out("work.html", workPage());

/* ---------- Homepage: the constellation and the big screen ----------
   HOME_SKY: every website in the night sky, in flying order.
   HOME_REEL: the films on the big screen, with the line under each one. */
const HOME_SKY = [
  // [project, colour of its light]
  ["aurelle", "#ff8a3c"], ["the-morning-of", "#7fa3e6"], ["sidera", "#d99a6c"], ["attar", "#e0568b"], ["neige", "#59c8e8"],
  ["solenne", "#f0b35e"], ["kaamos", "#4f8cff"], ["aeris", "#46c3d9"], ["aerie", "#ef9c7a"], ["vespera", "#ff9d4a"],
  ["arca", "#f07a45"], ["cascada", "#4fbf8a"], ["somebody-lives-here", "#f0b48a"], ["poppio", "#ff9a2e"], ["kesar", "#c36bf0"],
  ["seven-deserts", "#e8673a"], ["pearl-pop", "#ff8fc0"], ["pull-the-thread", "#ff8fb0"], ["under-construction", "#ffc629"],
  ["tesla-roadster", "#7c94c8"], ["commit-city", "#9a7cf5"], ["pixel-worlds", "#9fcf4f"], ["breathe-out", "#f06fa8"], ["sanjai-portfolio", "#3aa8ff"],
];
/* "up to star number: words" */
const HOME_SKY_WORDS = [
  "3: Jewellery, watches and perfume.",
  "6: A chalet, a yacht, a glass cabin.",
  "11: Towers, villas and a canyon hotel.",
  "12: A house that arrives by crane.",
  "16: Soda, saffron, spices and bubble tea.",
  "18: Knitwear and a work jacket.",
  "19: One very fast car.",
  "23: Apps, games and small worlds.",
];
const HOME_REEL = [
  ["aurelle", "One ring, from raw gold to a hand."],
  ["solenne", "A yacht site that starts under the water."],
  ["pearl-pop", "Build your own bubble tea, one tap at a time."],
  ["kaamos", "A glass cabin under the northern lights."],
  ["arca", "Scroll, and a canyon hotel gets built."],
  ["kesar", "Saffron, from a purple field to a glass vial."],
  ["commit-city", "Your GitHub profile, as a living city."],
  ["sidera", "A watch with a dial cut from a meteorite."],
];
const bySlug = (slug) => {
  const p = PROJECTS.find((x) => x.slug === slug);
  if (!p) throw new Error(`homepage: no project called ${slug}`);
  return p;
};
const shortName = (p) => (p.slug === "sanjai-portfolio" ? "Sanjai" : p.name);

function homeSky() {
  const items = HOME_SKY.map(([slug, tint]) => [bySlug(slug), tint])
    .map(
      ([p, tint]) => `            <li class="sky-item" style="--tint:${tint}"><a href="work/${p.slug}.html"><img src="assets/home/sky/${p.slug}-sm.webp" srcset="assets/home/sky/${p.slug}-sm.webp 640w, assets/home/sky/${p.slug}.webp 1280w" sizes="(max-width: 760px) 68vw, 36vw" alt="The ${esc(shortName(p))} website" width="1280" height="800" loading="lazy" decoding="async" /><span>${esc(shortName(p))}</span></a></li>`,
    )
    .join("\n");
  return `      <!-- The constellation: the stars draw our logo, every star opens into a website -->
      <section class="sky" aria-labelledby="sky-title">
        <div class="sky-pin">
          <div class="sky-nebula" aria-hidden="true"></div>
          <canvas class="sky-canvas" aria-hidden="true"></canvas>
          <div class="sky-home" aria-hidden="true">
            <img class="sky-planet" src="assets/home/planet-sm.webp" srcset="assets/home/planet-sm.webp 1300w, assets/home/planet.webp 2600w" sizes="(max-width: 760px) 136vw, 105vw" alt="" width="2600" height="760" loading="lazy" decoding="async" />
            <div class="sky-guide"><img src="assets/home/guide-telescope.webp" alt="" width="440" height="524" loading="lazy" decoding="async" /></div>
          </div>
          <div class="sky-copy">
            <p class="eyebrow">A few things in our world</p>
            <h2 id="sky-title">Every star here is a website we built.</h2>
            <p class="sky-hint" aria-hidden="true"><span></span>Point at a star, or scroll to fly in</p>
          </div>
          <ul class="sky-field">
${items}
            <li class="sky-item sky-yours"><div><p class="eyebrow">The next star</p><h3>This one is yours.</h3><button class="cta" type="button" data-contact><span class="label">Book a discovery call</span>${arrowChip}</button></div></li>
          </ul>
          <div class="sky-new" aria-hidden="true">
            <img class="sky-planet" src="assets/home/planet-sm.webp" srcset="assets/home/planet-sm.webp 1300w, assets/home/planet.webp 2600w" sizes="(max-width: 760px) 136vw, 105vw" alt="" width="2600" height="760" loading="lazy" decoding="async" />
            <div class="sky-guide"><img src="assets/home/guide-flag.webp" alt="" width="495" height="481" loading="lazy" decoding="async" /></div>
          </div>
          <p class="sky-caption" aria-hidden="true" data-lines="${esc(HOME_SKY_WORDS.join("|"))}"></p>
          <button class="sky-skip" type="button" data-go="work">Skip the flight</button>
        </div>
      </section>`;
}

function homeReel() {
  const list = HOME_REEL.map(([slug, line]) => [bySlug(slug), line]);
  const slides = list
    .map(([p, line], i) => {
      const film = p.story?.blocks?.find((x) => x[0] === "film");
      return `              <article class="reel-slide" data-name="${esc(p.name)}" data-href="work/${p.slug}.html" data-live="${esc(p.live)}" data-line="${esc(line)}" data-film="assets/home/reel/${p.slug}" data-full="assets/work/${p.slug}/${film ? film[1] : "film"}.mp4">
                <div class="reel-bar" aria-hidden="true"><i><b></b></i><span>${esc(p.live.replace(/^https?:\/\//, "").replace(/\/$/, ""))}</span></div>
                <div class="reel-screen"><img src="assets/home/reel/${p.slug}.webp" srcset="assets/home/reel/${p.slug}-sm.webp 900w, assets/home/reel/${p.slug}.webp 1600w" sizes="(max-width: 760px) 92vw, 75vw" alt="The ${esc(p.name)} website: ${esc(line)}" width="1600" height="900" loading="lazy" decoding="async" /></div>
              </article>`;
    })
    .join("\n");
  const tabs = list.map(([p], i) => `              <li><button type="button"${i ? "" : ' aria-current="true"'}>${esc(p.name)}</button></li>`).join("\n");
  const [first, line] = list[0];
  return `      <!-- Selected work: the big screen -->
      <section id="work" class="work reel" aria-labelledby="work-title">
        <div class="reel-head">
          <p class="eyebrow">Selected work</p>
          <h2 id="work-title" class="split-heading">Ideas, made tangible.</h2>
        </div>
        <div class="reel-stage">
          <img class="reel-coder" src="assets/characters/coder-present.webp?v=2" alt="" width="536" height="1000" loading="lazy" decoding="async" />
          <div class="reel-window" tabindex="0" role="region" aria-roledescription="carousel" aria-label="Selected work. Use the left and right arrow keys to change the website.">
${slides}
          </div>
          <div class="reel-foot">
            <ol class="reel-tabs">
${tabs}
            </ol>
            <div class="reel-info">
              <p class="reel-line" aria-live="polite">${esc(line)}</p>
              <div class="reel-actions">
                <a class="reel-live" href="${esc(first.live)}" target="_blank" rel="noopener">Open the website</a>
                <a class="cta" href="work/${first.slug}.html"><span class="label">View project</span>${arrowChip}</a>
              </div>
            </div>
          </div>
        </div>

        <div class="work-more">
          <h3 class="split-heading">We could keep going. There’s a whole page for that.</h3>
          <a class="cta" href="work.html"><span class="label">See all work</span>${arrowChip}</a>
        </div>
      </section>`;
}

/* The home page is written by hand. These parts of it are generated and sit between two markers. */
function fillHome(name, part) {
  const file = join(DIST, "index.html");
  const html = readFileSync(file, "utf8");
  const start = `<!-- ${name}:start (generated by tools/build-pages.mjs) -->`;
  const a = html.indexOf(start);
  const z = html.indexOf(`<!-- ${name}:end -->`);
  if (a < 0 || z < 0) throw new Error(`${name} markers missing in index.html`);
  writeFileSync(file, html.slice(0, a + start.length) + part + html.slice(z));
}
fillHome("home-work", "\n" + homeSky() + "\n\n" + homeReel() + "\n      ");
fillHome("contact", "\n" + contactDialog("") + "    ");
fillHome("comes-next", "\n" + comesNext("home", "") + "    ");
fillHome("link-3d-tag", SHOW_3D_PAGE ? '<li><a href="3d-websites.html">3D websites ↗</a></li>' : "");
fillHome("link-3d-footer", SHOW_3D_PAGE ? '<a class="footer-link" href="3d-websites.html">3D websites</a>' : "");
console.log("updated index.html: the constellation, the big screen and the contact form");

/* ---------- Search: the tags of the home page, then sitemap.xml, robots.txt and llms.txt ---------- */
seo.home();
seo.files();
if (process.env.VERCEL) seo.cleanLinks(["index.html", "about.html", "work.html", "3d-websites.html", "privacy.html", "404.html", ...PROJECTS.map((p) => `work/${p.slug}.html`)]);
// Only the Vercel project that owns the domain speaks up (the same repository is connected to two).
if (process.env.VERCEL_ENV === "production" && /codeconstellation\.in$/.test(process.env.VERCEL_PROJECT_PRODUCTION_URL || "")) await seo.announce();
