/* =========================================================
   Turns data.js into the page's HTML.
   Used twice: by build.js at deploy time, so the text is in the page
   for search engines and AI readers, and by main.js in the browser.
   ========================================================= */
window.RENDER = (D) => {
  const P = D.profile, html = {};
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const merged = D.openSource.reduce((s, r) => s + r.prs.length, 0);
  const counts = { projects: D.projects.length, certs: D.certifications.length, exp: D.experience.length };
  const HEADS = [
    { a: "AI Product", b: "Engineer", k: "Intelligent, scalable systems", t: P.tagline },
    { a: "Forward Deployed", b: "Engineer", k: "From idea to production", t: "From AI-powered food analysis to real-time fleet management, React, Python, and everything in between." },
    { a: "Full Stack", b: "Developer", k: "AI-native, end to end", t: "Fast, scalable, and visually engaging digital experiences from frontend to backend." },
  ];
  html["#heads"] = HEADS.map((h, i) => `<p class="ph${i ? "" : " on"}"><span>${esc(h.a)}</span> <span class="fade">${esc(h.b)}</span></p>`).join("");
  html["#hero-side"] = HEADS.map((h, i) => `<div class="ph${i ? "" : " on"}"><b class="mono">${esc(h.k)}</b><p>${esc(h.t)}</p></div>`).join("");
  html["#status-text"] = esc(P.status);
  html["#about-body"] = [P.summary, ...P.about].map((t, i) => `<p${i ? "" : ' class="lead"'}>${esc(t)}</p>`).join("");
  html["#roles-list"] = P.roles.map((r) => `<li>${esc(r)}</li>`).join("");
  const stats = [
    { n: counts.projects, label: "Projects shipped" },
    { n: counts.certs, label: "Certifications" },
    { n: counts.exp, label: "Work experiences" },
    { n: merged, label: "Merged open-source PRs" },
    ...D.stats.filter((s) => !/project|certif|experience/i.test(s.label)),
  ];
  html["#stats"] = stats
    .map((s) => `<div class="stat reveal"><b><span data-count="${s.n}">${s.n}</span>${s.suffix ? `<small>${esc(s.suffix)}</small>` : ""}</b> <span>${esc(s.label)}</span></div>`)
    .join("");
  html["#pillars"] = D.pillars.map((p) => `<div class="tile reveal spot"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join("");
  const facts = [
    ["Based in", P.location],
    ["Works", P.remote],
    ["Degree", "B.Sc. Computer Science, 2026"],
    ["Currently", "Amazon US HR Ops @ Sutherland"],
    ["Speaks", D.languages.map((l) => l.name).join(" · ")],
    ["Builds with", "Claude Code · Cursor · Antigravity"],
  ];
  html["#about-facts"] = facts.map(([k, v]) => `<div class="reveal"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");

  const C = D.promptCraft;
  const used = C.window.layers.reduce((s, l) => s + l.pct, 0);
  html["#craft"] = `
    <div class="craft-copy">
      <p class="tagpill"><i></i>${esc(C.eyebrow)}</p>
      <h3>${esc(C.title)}</h3>
      ${C.text.map((t) => `<p>${esc(t)}</p>`).join("")}
      <ul>${C.practices.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      <p class="proof">${esc(C.proof)}</p>
    </div>
    <div class="ctx stage" aria-label="Diagram of an LLM context window">
      <div class="ctx-head mono"><span>context_window</span> <span class="ctx-used">${used}% used</span></div>
      <div class="ctx-meter">${C.window.layers.map((l, i) => `<i style="--w:${l.pct}%;--d:${i * 160}ms"></i>`).join("")}</div>
      ${C.window.layers.map((l, i) => `<div class="ctx-layer"><span class="mono">${esc(l.k)}</span> <span>${esc(l.v)}</span> <b class="mono">${l.pct}%</b></div>`).join("")}
      <p class="ctx-arrow mono">↓ model output</p>
      <pre class="ctx-out mono">${esc(C.window.output)}</pre>
      <p class="ctx-cap">${esc(C.window.caption)}</p>
    </div>`;
  const R = D.research;
  html["#research"] = `
    <div><p class="tagpill"><i></i>${esc(R.eyebrow)}</p><h3>“${esc(R.title)}”</h3></div>
    <dl>${R.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;

  html["#skills"] = D.skills
    .map((g) => `<div class="stack-row reveal"><h3>${esc(g.group)}</h3><ul>${g.items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`)
    .join("");

  const matches = (p, k) => k === "all" || p.kind === k || (k === "ai" && p.tags.some((t) => /llama|groq|ocr|mcp|ai agents/i.test(t)));
  const kindLabel = (k) => D.projectFilters.find((f) => f.id === k)?.label || "";
  const HUES = ["coral", "sky", "pink", "mint", "amber"];
  const hue = (i) => HUES[i % HUES.length];
  const shot = (p) => `assets/shots/${slug(p.name)}.webp`;
  const mono = (p) => esc(p.name.replace(/[^A-Z0-9]/g, ""));
  html["#projects"] = D.projects
    .map((p, i) => {
      const pts = p.points ? `<details class="more" open><summary>How it works</summary><ul class="pts">${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>` : "";
      return `<article class="card" id="project-${slug(p.name)}" style="--a:var(--${hue(i)})">
        ${p.live || p.shot ? `<a class="shot" href="${esc(p.live || p.code)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${shot(p)}" alt="${esc(p.name)} screenshot" width="880" height="550" loading="lazy" /></a>` : `<div class="shot" aria-hidden="true"><b>${mono(p)}</b></div>`}
        <div class="card-body">
          <div class="card-top mono"><span>${[p.year, kindLabel(p.kind)].filter(Boolean).map(esc).join(" / ")}</span> ${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}</div>
          <h3>${esc(p.name)}</h3>
          <p class="blurb">${esc(p.blurb)}</p>
          ${pts}
          <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join(" ")}</div>
          <div class="links">${p.live ? `<a class="btn btn-solid" href="${esc(p.live)}" target="_blank" rel="noopener" aria-label="${esc(p.name)} live site">Live site</a>` : ""} ${p.code && p.kind !== "client" ? `<a class="btn btn-ghost" href="${esc(p.code)}" target="_blank" rel="noopener" aria-label="${esc(p.name)} source code">Code</a>` : ""}</div>
        </div>
      </article>`;
    })
    .join("");
  html["#oss-note"] = esc(`${merged} pull requests merged into ${D.openSource.length} projects maintained by other people.`);
  // merged PRs grouped by kind, read from conventional-commit style titles
  const KINDS = [["Fixes", /^fix/i], ["Features", /^(feat|add)\b/i], ["Tests", /^test/i], ["Docs", /^(docs|document|explain)\b/i]];
  const kindOf = (t) => (KINDS.find(([, re]) => re.test(t.replace(/^\[[^\]]*\]\s*/, "").replace(/^[^A-Za-z]+/, ""))) || ["Upkeep"])[0];
  const byKind = {};
  D.openSource.forEach((r) => r.prs.forEach(([, t]) => (byKind[kindOf(t)] = (byKind[kindOf(t)] || 0) + 1)));
  const kinds = [...KINDS.map(([k]) => k), "Upkeep"].filter((k) => byKind[k]);
  const repos = [...D.openSource].sort((a, b) => b.prs.length - a.prs.length);
  const top = repos[0].prs.length;
  const search = "https://github.com/pulls?q=" + encodeURIComponent(`is:pr is:merged author:${P.handle} -user:${P.handle}`);
  const kindClass = (t) => kindOf(t).toLowerCase();
  html["#oss-list"] = `<div class="oss-strip reveal">
      <p><b>${merged}</b> <span>merged PRs</span></p>
      <p><b>${D.openSource.length}</b> <span>projects</span></p>
      ${kinds.map((k) => `<p><b>${byKind[k]}</b> <span>${k.toLowerCase()}</span></p>`).join("")}
      <a class="btn btn-ghost" href="${esc(search)}" target="_blank" rel="noopener">See them on GitHub ↗</a>
    </div>
    <div class="oss-show reveal">
      <div class="oss-tabs" role="tablist" aria-label="Projects I contributed to">${repos
        .map((r, i) => {
          const [owner, name] = r.repo.split("/");
          return `<button class="oss-tab${i ? "" : " on"}" role="tab" id="oss-tab-${i}" aria-controls="oss-panel-${i}" aria-selected="${!i}" data-i="${i}"><img src="https://github.com/${esc(owner)}.png?size=96" alt="" width="32" height="32" loading="lazy" /> <span><span class="mono">${esc(owner)} /</span> <b>${esc(name)}</b></span> <i>${r.prs.length}</i></button>`;
        })
        .join("")}</div>
      <div class="oss-stage">
        <div class="oss-glow" aria-hidden="true"></div>
        ${repos
          .map((r, i) => {
            const [owner, name] = r.repo.split("/");
            const url = "https://github.com/" + r.repo;
            return `<article class="oss-panel${i ? "" : " on"}" role="tabpanel" id="oss-panel-${i}" aria-labelledby="oss-tab-${i}">
          <img class="oss-bg" src="https://github.com/${esc(owner)}.png?size=96" alt="" width="240" height="240" loading="lazy" aria-hidden="true" />
          <div class="oss-win mono"><span><i></i><i></i><i></i></span> ${esc(r.repo)} · merged pull requests</div>
          <div class="oss-head"><b>${r.prs.length}</b> <span>${r.prs.length > 1 ? "pull requests merged" : "pull request merged"} into <a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a></span></div>
          <ol class="oss-prs">${r.prs.map(([n, t]) => `<li class="k-${kindClass(t)}"><a href="${esc(url)}/pull/${n}" target="_blank" rel="noopener"><span class="mono">#${n}</span> ${esc(t)}</a></li>`).join("")}</ol>
          <div class="oss-cap"><img src="https://github.com/${esc(owner)}.png?size=96" alt="${esc(owner)} on GitHub" width="40" height="40" loading="lazy" /> <div><b>${esc(name)}</b> <span>${esc(r.about)}</span></div> <a class="oss-go" href="${esc(url)}" target="_blank" rel="noopener" aria-label="Open ${esc(r.repo)} on GitHub">↗</a></div>
        </article>`;
          })
          .join("")}
        <div class="oss-dots" aria-hidden="true">${repos.map((_, i) => `<i${i ? "" : ' class="on"'}></i>`).join("")}</div>
      </div>
    </div>`;

  html["#timeline"] = D.experience
    .map(
      (j) => `<article class="root spot reveal${j.current ? " now" : ""}">
      <div class="when mono"><span>${esc(j.date)}</span> <span>${j.current ? `<i class="dot"></i>` : ""}${esc(j.span)}</span></div>
      <h3>${esc(j.role)}</h3>
      <p class="org">${esc(j.org)}</p>
      <p class="place">${esc(j.place)}</p>
      <ul>${j.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    </article>`
    )
    .join("");
  html["#education"] = D.education
    .map((e) => `<div class="edu reveal"><div><h4>${esc(e.title)}</h4><p>${esc(e.where)}</p></div><div class="edu-r mono"><span>${esc(e.when)}</span> <b>${esc(e.score)}</b></div></div>`)
    .join("");
  html["#languages"] = D.languages
    .map((l) => `<div class="lang reveal"><b>${esc(l.name)}</b> <span>${esc(l.level)}</span><div class="bar"><i style="--w:${l.pct}%"></i></div></div>`)
    .join("");

  html["#cert-count"] = esc(`${counts.certs} certificates`);
  html["#certs"] = D.certifications
    .map((c) => `<div class="cert${c.top ? " top" : ""}" data-g="${esc(c.group)}"><div><h4>${esc(c.name)}</h4><p>${esc(c.org)}</p></div><span class="mono">${esc(c.meta)}</span></div>`)
    .join("");
  const T = D.twin;
  html["#twin-body"] = `
    <div class="twins">
      <div class="twin me"><span class="twin-pic"><img src="assets/twin-akshaj.webp" alt="Akshaj V Nair" width="560" height="560" loading="lazy" /></span> <b>${esc(T.me.name)}</b> <span>${esc(T.me.line)}</span></div>
      <a class="twin other" href="${esc(T.url)}" target="_blank" rel="noopener"><span class="twin-pic" role="img" aria-label="Pencil sketch of ${esc(T.other.name)}"><i></i></span> <b>${esc(T.other.name)}</b> <span>${esc(T.other.line)}</span> <em class="twin-says">${esc(T.says)}</em></a>
    </div>
    <p class="twin-text">${esc(T.text)}</p>
    <a class="btn btn-solid" href="${esc(T.url)}" target="_blank" rel="noopener">${esc(T.cta)}</a>`;
  html["#services-list"] = D.services
    .map((s) => `<a class="svc spot" href="#contact"><b>${esc(s.title)}</b> <span>${esc(s.text)}</span></a>`)
    .join("");

  html["#remote-line"] = esc(P.remote + ".");
  html["#copy-mail"] = `${esc(P.email)} <small>Copy</small>`;
  const links = [
    ["Email", P.email, "mailto:" + P.email],
    ["Phone", P.phone, "tel:+" + P.phoneRaw],
    ["WhatsApp", "Chat directly", "https://wa.me/" + P.phoneRaw],
    ...P.socials.map((s) => [s.label, s.handle, s.url]),
    ["Résumé", "View & download PDF", P.resume],
  ];
  html["#contact-links"] = links
    .map(([k, v, h]) => `<a href="${esc(h)}" ${/^https?:/.test(h) || k === "Résumé" ? 'target="_blank" rel="noopener"' : ""}><span>${esc(k)}</span> <b>${esc(v)}</b></a>`)
    .join("");

  return { html, esc, merged, counts, matches, kindLabel, hue, shot, mono, C, R };
};
