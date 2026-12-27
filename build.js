/* Runs on every Vercel deploy (see vercel.json): node build.js
   Copies the site to dist/ and writes everything from data.js into it as plain text,
   so search engines and AI tools can read the whole site without running JavaScript. */
const fs = require("fs");
const path = require("path");

global.window = {};
require("./data.js");
require("./render.js");
const D = window.PORTFOLIO, P = D.profile;
const { html, merged, counts, kindLabel, shot } = window.RENDER(D);

const SITE = "https://akshajvnair.vercel.app/";
const OUT = path.join(__dirname, "dist");
const today = new Date().toISOString().slice(0, 10);
const abs = (u) => new URL(u, SITE).href;
const codeUrl = (p) => (p.code && p.kind !== "client" ? p.code : "");

/* ---------- copy the site ---------- */
const SKIP = new Set(["dist", "node_modules", "tools", "build.js", "vercel.json", "README.md", "portfolio-updates-report.md", "github-sync.json"]);
fs.mkdirSync(OUT, { recursive: true });
for (const name of fs.readdirSync(__dirname))
  if (!name.startsWith(".") && !SKIP.has(name)) fs.cpSync(path.join(__dirname, name), path.join(OUT, name), { recursive: true });
// the resume keeps its file name in the repo and gets a link without spaces on the site
fs.copyFileSync(path.join(__dirname, "Resume - Akshaj V Nair.pdf"), path.join(OUT, P.resume));

/* ---------- structured data ---------- */
const person = {
  "@type": "Person", "@id": SITE + "#person", name: P.name, alternateName: P.handle, url: SITE,
  image: abs("assets/profile-card.webp"), jobTitle: P.roles.slice(0, 3), description: P.summary, email: "mailto:" + P.email,
  address: { "@type": "PostalAddress", addressLocality: "Kochi", addressRegion: "Kerala", addressCountry: "IN" },
  alumniOf: { "@type": "CollegeOrUniversity", name: D.education[0].where },
  knowsLanguage: D.languages.map((l) => l.name),
  knowsAbout: [...new Set(D.skills.filter((g) => !/soft|productivity/i.test(g.group)).flatMap((g) => g.items))],
  hasCredential: D.certifications.map((c) => ({ "@type": "EducationalOccupationalCredential", name: c.name, recognizedBy: { "@type": "Organization", name: c.org } })),
  sameAs: P.socials.filter((s) => s.label !== "Portfolio").map((s) => s.url),
};
const ref = { "@id": SITE + "#person" };
const graph = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": SITE + "#website", url: SITE, name: P.name, description: P.tagline, inLanguage: "en", publisher: ref },
    { "@type": "ProfilePage", "@id": SITE + "#page", url: SITE, name: `${P.name}, ${P.roles[0]}`, isPartOf: { "@id": SITE + "#website" }, mainEntity: ref, dateModified: today },
    person,
    {
      "@type": "ItemList", "@id": SITE + "#projects", name: "Projects by " + P.name, numberOfItems: counts.projects,
      itemListElement: D.projects.map((p, i) => ({
        "@type": "ListItem", position: i + 1,
        item: {
          "@type": "CreativeWork", name: p.name, description: p.blurb, url: p.live || codeUrl(p) || SITE + "#project-" + p.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""),
          image: p.live || p.shot ? abs(shot(p)) : undefined, keywords: p.tags.join(", "), creator: ref,
        },
      })),
    },
  ],
};

/* ---------- index.html ---------- */
let page = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const put = (find, text) => {
  if (page.split(find).length !== 2) throw new Error(`build: expected exactly one ${find} in index.html`);
  page = page.replace(find, () => text);
};
// line breaks between blocks, so readers that strip tags do not glue sentences together
const spaced = (h) => h.replace(/<\/(li|p|article|div|a|dd|dt|dl|ul|h3|h4|summary)>(?=<)/g, "</$1>\n");
for (const [sel, h] of Object.entries(html)) {
  const id = sel.slice(1);
  const empty = new RegExp(`(<(\\w+)[^>]*\\sid="${id}"[^>]*>)(</\\2>)`);
  if (!empty.test(page)) throw new Error(`build: no empty element with id="${id}" in index.html`);
  page = page.replace(empty, (_, open, tag, close) => open + spaced(h) + close);
}
put('<a id="resume-btn"', `<a id="resume-btn" href="${P.resume}"`);
put('<span id="year"></span>', `<span id="year">${today.slice(0, 4)}</span>`);
put("</head>", `  <script type="application/ld+json">${JSON.stringify(graph).replace(/</g, "\\u003c")}</script>\n</head>`);
fs.writeFileSync(path.join(OUT, "index.html"), page);

/* ---------- cache busting: styles.css?v=<hash> etc. ---------- */
{
  const crypto = require("crypto");
  for (const f of ["index.html", "resume.html", "404.html"]) {
    const file = path.join(OUT, f);
    let html = fs.readFileSync(file, "utf8");
    html = html.replace(/(href|src)="(\/?)(styles\.css|data\.js|render\.js|scene\.js|main\.js)"/g, (_, attr, slash, name) => {
      const v = crypto.createHash("sha1").update(fs.readFileSync(path.join(OUT, name))).digest("hex").slice(0, 10);
      return `${attr}="${slash}${name}?v=${v}"`;
    });
    fs.writeFileSync(file, html);
  }
}

/* ---------- Google Analytics on every page ---------- */
if (P.analytics) {
  if (!/^G-[A-Z0-9]+$/.test(P.analytics)) throw new Error("build: profile.analytics must look like G-XXXXXXX");
  // loaded after the page is ready, so it never slows the first view; visits are still counted
  const tag = `  <script>window.dataLayer = window.dataLayer || []; function gtag() { dataLayer.push(arguments); } gtag("js", new Date()); gtag("config", "${P.analytics}");
  addEventListener("load", () => (window.requestIdleCallback || setTimeout)(() => { const s = document.createElement("script"); s.async = true; s.src = "https://www.googletagmanager.com/gtag/js?id=${P.analytics}"; document.head.append(s); }, { timeout: 3000 }));</script>\n</head>`;
  for (const f of ["index.html", "resume.html", "404.html"]) {
    const file = path.join(OUT, f), html = fs.readFileSync(file, "utf8");
    if (html.split("</head>").length !== 2) throw new Error(`build: expected one </head> in ${f}`);
    fs.writeFileSync(file, html.replace("</head>", () => tag));
  }
}

/* ---------- plain-text copies for AI tools ---------- */
const list = (a) => a.map((x) => `- ${x}`).join("\n");
const links = (p) => [p.live && `Live: ${p.live}`, codeUrl(p) && `Code: ${codeUrl(p)}`].filter(Boolean);
const C = D.promptCraft, R = D.research;
const full = `# ${P.name}

> ${P.tagline}

Last updated: ${today}

- Location: ${P.location}
- Availability: ${P.status}. ${P.remote}
- Email: ${P.email}
- Phone and WhatsApp: ${P.phone}
${list(P.socials.map((s) => `${s.label}: ${s.url}`))}
- Résumé: ${abs("resume.html")} (PDF: ${abs(P.resume)})

## About

${[P.summary, ...P.about].join("\n\n")}

Roles: ${P.roles.join(", ")}

Numbers: ${counts.projects} projects shipped, ${counts.certs} certifications, ${counts.exp} work experiences, ${merged} merged open-source pull requests.

${list(D.pillars.map((p) => `${p.title}: ${p.text}`))}

## Prompt and context engineering

${C.title}

${C.text.join("\n\n")}

${list(C.practices)}

${C.proof}

## Experience

${D.experience.map((j) => `### ${j.role}\n\n${j.org}\n${j.place}\n${j.date} (${j.span})\n\n${list(j.points)}`).join("\n\n")}

## Projects (${counts.projects})

${D.projects.map((p) => `### ${p.name}\n\n${[p.year, kindLabel(p.kind), p.badge].filter(Boolean).join(" · ")}\n\n${p.blurb}\n\n${list([...(p.points || []), `Built with: ${p.tags.join(", ")}`, ...links(p)])}`).join("\n\n")}

## Open source: ${merged} pull requests merged into ${D.openSource.length} projects

${D.openSource.map((r) => `### ${r.repo}\n\n${r.about}\n\n${list(r.prs.map(([n, t]) => `[#${n}](https://github.com/${r.repo}/pull/${n}) ${t}`))}`).join("\n\n")}

## Skills

${list(D.skills.map((g) => `${g.group}: ${g.items.join(", ")}`))}

## Education

${list(D.education.map((e) => `${e.title}, ${e.where}, ${e.when}, ${e.score}`))}

## Research

${R.title}

${list(R.rows.map(([k, v]) => `${k}: ${v}`))}

## Certifications (${counts.certs})

${list(D.certifications.map((c) => `${c.name}, ${c.org} (${c.meta})`))}

## Languages

${list(D.languages.map((l) => `${l.name}: ${l.level}`))}

## Services

${list(D.services.map((s) => `${s.title}: ${s.text}`))}

## Meet my twin: ${D.twin.other.name}

${D.twin.text}

- ${D.twin.other.name}: ${D.twin.other.line}
- Website: ${D.twin.url}
`;
fs.writeFileSync(path.join(OUT, "llms-full.txt"), full);
fs.writeFileSync(path.join(OUT, "llms.txt"), `# ${P.name}

> ${P.tagline} Based in ${P.location}. ${P.status}.

${P.summary}

## Read first

- [Everything on this site as plain text](${SITE}llms-full.txt): about, experience, projects, open source, skills, education, certifications and contact details
- [Portfolio](${SITE}): the website
- [Résumé](${abs("resume.html")}): web page, also as [PDF](${abs(P.resume)})

## Projects

${D.projects.map((p) => `- ${links(p).length ? `[${p.name}](${p.live || codeUrl(p)})` : p.name}: ${p.blurb}`).join("\n")}

## Profiles

${list(P.socials.filter((s) => s.label !== "Portfolio").map((s) => `[${s.label}](${s.url})`))}
`);

/* ---------- crawlers ---------- */
fs.writeFileSync(path.join(OUT, "robots.txt"), `# Everyone is welcome, AI assistants included. Plain-text copy: ${SITE}llms-full.txt\nUser-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
// IndexNow (Bing, Yandex, Seznam, Naver): the key is public by design; .github/workflows/indexnow.yml sends the URLs after each deploy
fs.writeFileSync(path.join(OUT, "43c98cd0ee8dbd4a9c7f5251d76e586c.txt"), "43c98cd0ee8dbd4a9c7f5251d76e586c");
const img = [abs("assets/profile-card.webp"), ...D.projects.filter((p) => p.live || p.shot).map((p) => abs(shot(p)))];
fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url><loc>${SITE}</loc><lastmod>${today}</lastmod>${img.map((u) => `<image:image><image:loc>${u}</image:loc></image:image>`).join("")}</url>
  <url><loc>${abs("resume.html")}</loc></url>
  <url><loc>${abs(P.resume)}</loc></url>
</urlset>
`);

console.log(`built: ${counts.projects} projects, ${merged} merged PRs, index.html ${Math.round(page.length / 1024)} KB, llms-full.txt ${Math.round(full.length / 1024)} KB`);
