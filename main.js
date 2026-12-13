/* =========================================================
   AKSHAJ V NAIR, portfolio runtime (vanilla JS, no deps)
   All content comes from data.js.
   ========================================================= */
(() => {
  const D = window.PORTFOLIO;
  const P = D.profile;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ---------------- theme ---------------- */
  const root = document.documentElement;
  const store = { get: (k, s = localStorage) => { try { return s.getItem(k); } catch { return null; } }, set: (k, v, s = localStorage) => { try { s.setItem(k, v); } catch {} } };
  const savedTheme = store.get("avn-theme");
  const themeBtn = $("#theme-toggle");
  // hero lamp colours are read from CSS for a moment after a theme or headline change
  let lampUntil = 0;
  const recolor = () => { lampUntil = performance.now() + 1100; };
  const setTheme = (t) => {
    root.dataset.theme = t;
    themeBtn.setAttribute("aria-label", `Switch to ${t === "dark" ? "light" : "dark"} theme`);
    $('meta[name="theme-color"]').content = t === "dark" ? "#08080b" : "#f4f4f9";
    recolor();
  };
  setTheme(savedTheme || root.dataset.theme);
  // the new theme opens as a circle from the button while the sun and moon morph into each other
  const toggleTheme = () => {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    store.set("avn-theme", next);
    toast(next === "dark" ? "Dark mode on" : "Light mode on");
    if (reduced || !document.startViewTransition) return setTheme(next);
    const b = themeBtn.getBoundingClientRect(), x = b.left + b.width / 2, y = b.top + b.height / 2;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(() => setTheme(next)).ready
      .then(() => root.animate({ clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] }, { duration: 650, easing: "cubic-bezier(0.5, 0, 0.2, 1)", pseudoElement: "::view-transition-new(root)" }))
      .catch(() => {});
  };
  themeBtn.addEventListener("click", toggleTheme);

  /* ---------------- toast ---------------- */
  let toastT;
  const toast = (msg) => {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove("show"), 2200);
  };

  /* ---------------- render: hero ---------------- */
  const merged = D.openSource.reduce((s, r) => s + r.prs.length, 0);
  const counts = { projects: D.projects.length, certs: D.certifications.length, exp: D.experience.length };
  const HEADS = [
    { a: "AI Product", b: "Engineer", k: "Intelligent, scalable systems", t: P.tagline },
    { a: "Forward Deployed", b: "Engineer", k: "From idea to production", t: "From AI-powered food analysis to real-time fleet management, React, Python, and everything in between." },
    { a: "Full Stack", b: "Developer", k: "AI-native, end to end", t: "Fast, scalable, and visually engaging digital experiences from frontend to backend." },
  ];
  $("#heads").innerHTML = HEADS.map((h, i) => `<p class="ph${i ? "" : " on"}"><span>${esc(h.a)}</span><span class="fade">${esc(h.b)}</span></p>`).join("");
  $("#hero-side").innerHTML = HEADS.map((h, i) => `<div class="ph${i ? "" : " on"}"><b class="mono">${esc(h.k)}</b><p>${esc(h.t)}</p></div>`).join("");
  $("#resume-btn").href = P.resume;
  $("#status-text").textContent = P.status;
  $("#boot-role").textContent = P.roles[0];

  /* ---------------- render: about ---------------- */
  $("#about-body").innerHTML = [P.summary, ...P.about].map((t, i) => `<p${i ? "" : ' class="lead"'}>${esc(t)}</p>`).join("");
  $("#roles-list").innerHTML = P.roles.map((r) => `<li>${esc(r)}</li>`).join("");
  const stats = [
    { n: counts.projects, label: "Projects shipped" },
    { n: counts.certs, label: "Certifications" },
    { n: counts.exp, label: "Work experiences" },
    { n: merged, label: "Merged open-source PRs" },
    ...D.stats.filter((s) => !/project|certif|experience/i.test(s.label)),
  ];
  $("#stats").innerHTML = stats
    .map((s) => `<div class="stat reveal"><b><span data-count="${s.n}">${s.n}</span>${s.suffix ? `<small>${esc(s.suffix)}</small>` : ""}</b><span>${esc(s.label)}</span></div>`)
    .join("");
  $("#pillars").innerHTML = D.pillars.map((p) => `<div class="tile reveal spot"><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div>`).join("");
  const facts = [
    ["Based in", P.location],
    ["Works", P.remote],
    ["Degree", "B.Sc. Computer Science, 2026"],
    ["Currently", "Amazon US HR Ops @ Sutherland"],
    ["Speaks", D.languages.map((l) => l.name).join(" · ")],
    ["Builds with", "Claude Code · Cursor · Antigravity"],
  ];
  $("#about-facts").innerHTML = facts.map(([k, v]) => `<div class="reveal"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");

  const C = D.promptCraft;
  const used = C.window.layers.reduce((s, l) => s + l.pct, 0);
  $("#craft").innerHTML = `
    <div class="craft-copy">
      <p class="tagpill"><i></i>${esc(C.eyebrow)}</p>
      <h3>${esc(C.title)}</h3>
      ${C.text.map((t) => `<p>${esc(t)}</p>`).join("")}
      <ul>${C.practices.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      <p class="proof">${esc(C.proof)}</p>
    </div>
    <div class="ctx stage" aria-label="Diagram of an LLM context window">
      <div class="ctx-head mono"><span>context_window</span><span class="ctx-used">${used}% used</span></div>
      <div class="ctx-meter">${C.window.layers.map((l, i) => `<i style="--w:${l.pct}%;--d:${i * 160}ms"></i>`).join("")}</div>
      ${C.window.layers.map((l, i) => `<div class="ctx-layer"><span class="mono">${esc(l.k)}</span><span>${esc(l.v)}</span><b class="mono">${l.pct}%</b></div>`).join("")}
      <p class="ctx-arrow mono">↓ model output</p>
      <pre class="ctx-out mono">${esc(C.window.output)}</pre>
      <p class="ctx-cap">${esc(C.window.caption)}</p>
    </div>`;
  const R = D.research;
  $("#research").innerHTML = `
    <div><p class="tagpill"><i></i>${esc(R.eyebrow)}</p><h3>“${esc(R.title)}”</h3></div>
    <dl>${R.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;

  /* ---------------- render: stack ---------------- */
  const allSkills = D.skills.filter((g) => !/soft|productivity/i.test(g.group)).flatMap((g) => g.items);
  const row = (list) => [...list, ...list].map((w) => `<span>${esc(w)}</span>`).join("");
  $("#mq1").innerHTML = row(allSkills.filter((_, i) => i % 2 === 0));
  $("#mq2").innerHTML = row(allSkills.filter((_, i) => i % 2));
  $("#skills").innerHTML = D.skills
    .map((g) => `<div class="stack-row reveal"><h3>${esc(g.group)}</h3><ul>${g.items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`)
    .join("");

  /* ---------------- render: projects rail ---------------- */
  const matches = (p, k) => k === "all" || p.kind === k || (k === "ai" && p.tags.some((t) => /llama|groq|ocr|mcp|ai agents/i.test(t)));
  const kindLabel = (k) => D.projectFilters.find((f) => f.id === k)?.label || "";
  $("#project-filters").innerHTML = D.projectFilters
    .map((f, i) => `<button class="chip" aria-pressed="${!i}" data-f="${f.id}">${esc(f.label)}<sup>${D.projects.filter((p) => matches(p, f.id)).length}</sup></button>`)
    .join("");
  const rail = $("#projects");
  const HUES = ["coral", "sky", "pink", "mint", "amber"];
  const hue = (i) => HUES[i % HUES.length];
  const shot = (p) => `assets/shots/${slug(p.name)}.webp`;
  const mono = (p) => esc(p.name.replace(/[^A-Z0-9]/g, ""));
  rail.innerHTML = D.projects
    .map((p, i) => {
      const pts = p.points ? `<details class="more"><summary>How it works</summary><ul class="pts">${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul></details>` : "";
      return `<article class="card" style="--a:var(--${hue(i)})">
        ${p.live || p.shot ? `<a class="shot" href="${esc(p.live || p.code)}" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><img src="${shot(p)}" alt="" width="880" height="550" loading="lazy" /></a>` : `<div class="shot" aria-hidden="true"><b>${mono(p)}</b></div>`}
        <div class="card-body">
          <div class="card-top mono"><span>${[p.year, kindLabel(p.kind)].filter(Boolean).map(esc).join(" / ")}</span>${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}</div>
          <h3>${esc(p.name)}</h3>
          <p class="blurb">${esc(p.blurb)}</p>
          ${pts}
          <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
          <div class="links">${p.live ? `<a class="btn btn-solid" href="${esc(p.live)}" target="_blank" rel="noopener" aria-label="${esc(p.name)} live site">Live site</a>` : ""}${p.code && p.kind !== "client" ? `<a class="btn btn-ghost" href="${esc(p.code)}" target="_blank" rel="noopener" aria-label="${esc(p.name)} source code">Code</a>` : ""}</div>
        </div>
      </article>`;
    })
    .join("");
  const cards = $$(".card", rail);
  const film = $("#rail-index"), details = $$(".more", rail);
  film.innerHTML = D.projects
    .map((p, i) => `<button data-i="${i}" style="--a:var(--${hue(i)})" aria-label="${esc(p.name)}" title="${esc(p.name)}">${p.live || p.shot ? `<img src="${shot(p)}" alt="" width="880" height="550" loading="lazy" />` : `<b>${mono(p)}</b>`}</button>`)
    .join("");
  // project notes stay open beside the screenshot on wide screens, fold away on phones
  const wide = matchMedia("(min-width: 901px)");
  const foldNotes = () => details.forEach((d) => (d.open = wide.matches));
  foldNotes();
  wide.addEventListener("change", () => { foldNotes(); toCard(Math.max(0, cur), false); });
  new IntersectionObserver((es) => $("#dock").classList.toggle("show", es[0].isIntersecting), { rootMargin: "100000px 0px -45% 0px" }).observe(rail);
  const idxBtns = $$("#rail-index button");
  let cur = -1;
  const shown = () => cards.map((c, i) => i).filter((i) => !cards[i].hidden);
  const nearest = () => {
    const r = rail.getBoundingClientRect(), mid = r.left + r.width / 2;
    let best = 0, bd = 1e9;
    shown().forEach((i) => { const b = cards[i].getBoundingClientRect(), d = Math.abs(b.left + b.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
    return best;
  };
  const syncRail = () => {
    const i = nearest(), list = shown();
    $("#rail-pos").textContent = `${list.indexOf(i) + 1} / ${list.length}`;
    if (i === cur) return;
    cur = i;
    cards.forEach((c, j) => c.classList.toggle("on", j === i));
    idxBtns.forEach((b, j) => b.setAttribute("aria-current", j === i));
    $("#rail-name").textContent = D.projects[i].name;
    $("#work").style.setProperty("--a", `var(--${hue(i)})`);
    if (!wide.matches) details.forEach((d) => { if (!cards[i].contains(d)) d.open = false; });
    const b = idxBtns[i];
    film.scrollTo({ left: b.offsetLeft - (film.clientWidth - b.offsetWidth) / 2, behavior: reduced ? "instant" : "smooth" });
  };
  const toCard = (i, smooth = true) => {
    const c = cards[i];
    rail.scrollTo({ left: c.offsetLeft - (rail.clientWidth - c.offsetWidth) / 2, behavior: smooth && !reduced ? "smooth" : "instant" });
  };
  const stepRail = (d) => { const l = shown(), k = l.indexOf(nearest()); toCard(l[clamp(k + d, 0, l.length - 1)]); };
  let railT = 0;
  rail.addEventListener("scroll", () => { if (!railT) railT = requestAnimationFrame(() => { railT = 0; syncRail(); }); }, { passive: true });
  $("#rail-prev").addEventListener("click", () => stepRail(-1));
  $("#rail-next").addEventListener("click", () => stepRail(1));
  rail.addEventListener("keydown", (e) => {
    if (e.target !== rail) return;
    if (e.key === "ArrowRight") { e.preventDefault(); stepRail(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); stepRail(-1); }
  });
  cards.forEach((c, i) => c.addEventListener("click", (e) => { if (i !== cur) { e.preventDefault(); toCard(i); } }));
  $("#rail-index").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) toCard(+b.dataset.i); });
  $("#project-filters").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $$("#project-filters .chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
    cards.forEach((c, i) => { c.hidden = idxBtns[i].hidden = !matches(D.projects[i], b.dataset.f); });
    cur = -1;
    toCard(shown()[0], false);
    syncRail();
  });

  /* ---------------- render: open source ---------------- */
  $("#oss-note").textContent = `${merged} pull requests merged into ${D.openSource.length} projects maintained by other people.`;
  $("#oss-list").innerHTML = D.openSource
    .map((r) => {
      const [owner, name] = r.repo.split("/");
      const url = "https://github.com/" + r.repo;
      return `<article class="oss-card spot reveal">
        <div class="oss-top"><span class="mono">${esc(owner)}</span><b>${r.prs.length}<small>merged</small></b></div>
        <h3><a href="${esc(url)}" target="_blank" rel="noopener">${esc(name).replace(/([a-z])([A-Z])/g, "$1<wbr>$2")}</a></h3>
        <p>${esc(r.about)}</p>
        <details>
          <summary>${r.prs.length > 1 ? "Show pull requests" : "Show pull request"}<span class="sr-only"> for ${esc(name)}</span></summary>
          <ul>${r.prs.map(([n, t]) => `<li><a href="${esc(url)}/pull/${n}" target="_blank" rel="noopener"><span class="mono">#${n}</span> ${esc(t)}</a></li>`).join("")}</ul>
        </details>
      </article>`;
    })
    .join("");

  /* ---------------- render: journey ---------------- */
  $("#timeline").innerHTML = D.experience
    .map(
      (j) => `<article class="root spot reveal${j.current ? " now" : ""}">
      <div class="when mono"><span>${esc(j.date)}</span><span>${j.current ? `<i class="dot"></i>` : ""}${esc(j.span)}</span></div>
      <h3>${esc(j.role)}</h3>
      <p class="org">${esc(j.org)}</p>
      <p class="place">${esc(j.place)}</p>
      <ul>${j.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    </article>`
    )
    .join("");
  $("#education").innerHTML = D.education
    .map((e) => `<div class="edu reveal"><div><h4>${esc(e.title)}</h4><p>${esc(e.where)}</p></div><div class="edu-r mono"><span>${esc(e.when)}</span><b>${esc(e.score)}</b></div></div>`)
    .join("");
  $("#languages").innerHTML = D.languages
    .map((l) => `<div class="lang reveal"><b>${esc(l.name)}</b><span>${esc(l.level)}</span><div class="bar"><i style="--w:${l.pct}%"></i></div></div>`)
    .join("");

  /* ---------------- render: certs ---------------- */
  const groups = ["All", ...new Set(D.certifications.map((c) => c.group))];
  $("#cert-count").textContent = `${counts.certs} certificates`;
  $("#cert-filters").innerHTML = groups
    .map((g, i) => `<button class="chip" aria-pressed="${!i}" data-g="${esc(g)}">${esc(g)}<sup>${g === "All" ? counts.certs : D.certifications.filter((c) => c.group === g).length}</sup></button>`)
    .join("");
  $("#certs").innerHTML = D.certifications
    .map((c) => `<div class="cert${c.top ? " top" : ""}" data-g="${esc(c.group)}"><div><h4>${esc(c.name)}</h4><p>${esc(c.org)}</p></div><span class="mono">${esc(c.meta)}</span></div>`)
    .join("");
  $("#cert-filters").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $$("#cert-filters .chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
    $$(".cert").forEach((c) => (c.hidden = b.dataset.g !== "All" && c.dataset.g !== b.dataset.g));
  });

  /* ---------------- render: services ---------------- */
  $("#services-list").innerHTML = D.services
    .map((s) => `<button class="svc spot"><b>${esc(s.title)}</b><span>${esc(s.text)}</span></button>`)
    .join("");

  /* ---------------- render: contact ---------------- */
  $("#remote-line").textContent = P.remote + ".";
  $("#copy-mail").innerHTML = `${esc(P.email)} <small>Copy</small>`;
  $("#copy-mail").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(P.email);
      toast("Email copied, talk soon");
    } catch {
      location.href = "mailto:" + P.email;
    }
  });
  const links = [
    ["Email", P.email, "mailto:" + P.email],
    ["Phone", P.phone, "tel:+" + P.phoneRaw],
    ["WhatsApp", "Chat directly", "https://wa.me/" + P.phoneRaw],
    ...P.socials.map((s) => [s.label, s.handle, s.url]),
    ["Résumé", "View PDF", P.resume],
  ];
  $("#contact-links").innerHTML = links
    .map(([k, v, h]) => `<a href="${esc(h)}" ${/^https?:/.test(h) || k === "Résumé" ? 'target="_blank" rel="noopener"' : ""}><span>${esc(k)}</span><b>${esc(v)}</b></a>`)
    .join("");
  const F = { sender: $("#f-name"), email: $("#f-email"), message: $("#f-msg") };
  const payload = () => {
    const cut = (s) => { const t = s.replace(/\s+/g, " ").trim(); return t.length > 60 ? t.slice(0, 60) + "…" : t; };
    $("#payload").innerHTML = "{\n" + Object.entries(F).map(([k, el]) => `  <i>"${k}"</i>: ${cut(el.value) ? `"${esc(cut(el.value))}"` : `<em>[awaiting ${k}]</em>`}`).join(",\n") + "\n}";
  };
  payload();
  $("#contact-form").addEventListener("input", payload);
  $("#services-list").addEventListener("click", (e) => {
    const s = e.target.closest(".svc");
    if (!s) return;
    F.message.value = `Hi Akshaj, I'm interested in: ${s.querySelector("b").textContent}.\n\n`;
    payload();
    $("#contact-form").scrollIntoView({ behavior: "smooth", block: "center" });
    if (fine) setTimeout(() => F.sender.focus({ preventScroll: true }), 800);
  });
  $("#contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = `Hi Akshaj,\n\nName: ${F.sender.value}\nEmail: ${F.email.value}\n\n${F.message.value}`;
    window.open("https://wa.me/" + P.phoneRaw + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  });
  $("#year").textContent = new Date().getFullYear();

  /* ---------------- live Kochi clock ---------------- */
  const tick = () => {
    const t = new Date().toLocaleTimeString("en-GB", { timeZone: P.timezone, hour12: false });
    const h = +t.slice(0, 2);
    const mood = h < 6 ? "probably asleep" : h < 10 ? "coffee & commits" : h < 18 ? "building things" : h < 23 ? "late-night shipping" : "one more bug…";
    $("#clock").textContent = `Kochi ${t} IST, ${mood}`;
  };
  tick();
  setInterval(tick, 1000);

  /* ---------------- typed roles ---------------- */
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const typeRoles = async () => {
    const el = $("#typed");
    if (reduced) { el.textContent = P.roles[0]; return; }
    for (let i = 0; ; i++) {
      const w = P.roles[i % P.roles.length];
      for (let c = 1; c <= w.length; c++) { el.textContent = w.slice(0, c); await wait(42); }
      await wait(2000);
      for (let c = w.length; c >= 0; c--) { el.textContent = w.slice(0, c); await wait(18); }
    }
  };

  /* ---------------- reveal + counters ---------------- */
  const countUp = (el) => {
    const end = +el.dataset.count, t0 = performance.now();
    const step = (t) => {
      const p = clamp((t - t0) / 1200);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(
    (entries) => {
      let k = 0;
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.style.setProperty("--rd", Math.min(k++, 6) * 70 + "ms");
        e.target.classList.add("in");
        if (!reduced) $$("[data-count]", e.target).forEach(countUp);
        io.unobserve(e.target);
      });
    },
    { threshold: 0.08, rootMargin: "0px 0px -6% 0px" }
  );
  $$(".reveal").forEach((el) => io.observe(el));

  /* ---------------- hero: scroll-scrubbed scene ---------------- */
  const hero = $("#hero"), canvas = $("#scene"), phs = [$$("#heads .ph"), $$("#hero-side .ph")];
  let scene = null, target = 0, eased = 0, heroOn = true, tx = 0, ty = 0, mx = 0, my = 0, phase = 0;
  const heroProgress = () => {
    const span = hero.offsetHeight - innerHeight;
    target = span > 0 ? clamp(scrollY / (span * 0.94)) : 0;
    $("#scrub").style.transform = `scaleX(${target})`;
    const ph = target < 0.27 ? 0 : target < 0.73 ? 1 : 2;
    if (ph !== phase) { phase = ph; hero.dataset.ph = ph; recolor(); phs.forEach((set) => set.forEach((el, i) => { el.classList.toggle("on", i === ph); el.classList.toggle("past", i < ph); })); }
  };
  const lamp = { A: [1, 1, 1], B: [1, 1, 1], lift: 0 };
  const rgb = (v) => {
    v = v.trim();
    if (v[0] === "#") return [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16) / 255);
    return (v.match(/[\d.]+/g) || [255, 255, 255]).slice(0, 3).map((n) => n / 255);
  };
  const readLamps = () => {
    const s = getComputedStyle(hero);
    lamp.A = rgb(s.getPropertyValue("--a")); lamp.B = rgb(s.getPropertyValue("--b"));
    lamp.lift = root.dataset.theme === "dark" ? 0.75 : 0;
  };
  let last = 0;
  const loop = (t) => {
    requestAnimationFrame(loop);
    if (!scene || !heroOn || document.hidden) return;
    const dt = Math.min(0.05, (t - last) / 1000); last = t;
    eased += (target - eased) * (1 - Math.exp(-dt * 7));
    tx += (mx - tx) * (1 - Math.exp(-dt * 5)); ty += (my - ty) * (1 - Math.exp(-dt * 5));
    const sway = fine ? 0 : Math.sin(t / 1700) * 0.07; // phones have no pointer: gentle idle sway
    if (t < lampUntil) readLamps();
    scene.draw(eased, t / 1000, tx + sway, ty, lamp.A, lamp.B, lamp.lift);
  };
  if (fine) hero.addEventListener("pointermove", (e) => { mx = (e.clientX / innerWidth - 0.5) * 0.42; my = (e.clientY / innerHeight - 0.5) * 0.16; });
  const initScene = (img, depth) => {
    if (reduced) return;
    try {
      scene = window.HeroScene(canvas, img, depth, { small: innerWidth < 800 });
      if (!scene) return;
      canvas.addEventListener("webglcontextlost", () => { scene = null; hero.classList.remove("gl"); });
      heroProgress(); eased = target;
      readLamps(); recolor();
      scene.draw(eased, 0, 0, 0, lamp.A, lamp.B, lamp.lift);
      hero.classList.add("gl");
      requestAnimationFrame(loop);
    } catch (err) { console.warn("hero scene unavailable:", err.message); scene = null; }
  };
  let lastW = innerWidth, lastH = innerHeight;
  addEventListener("resize", () => {
    // ignore phone URL-bar height jitter
    if (innerWidth !== lastW || Math.abs(innerHeight - lastH) > 140) { lastW = innerWidth; lastH = innerHeight; scene?.resize(); }
    onScroll();
  });
  new IntersectionObserver((es) => (heroOn = es[0].isIntersecting)).observe(hero);

  /* ---------------- scroll: nav + active link ---------------- */
  const nav = $("#nav"), sections = $$("main section[id]"), navLinks = $$(".nav-links a");
  const onScroll = () => {
    heroProgress();
    nav.classList.toggle("scrolled", scrollY > 40);
    let id = "";
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) id = s.id; });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + id));
  };
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- mobile menu ---------------- */
  const setMenu = (on) => { document.body.classList.toggle("menu-open", on); $("#menu-toggle").setAttribute("aria-expanded", on); };
  $("#menu-toggle").addEventListener("click", () => setMenu(!document.body.classList.contains("menu-open")));
  $$("#mobile-menu a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  /* ---------------- spotlight that follows the pointer ---------------- */
  if (fine) document.addEventListener("pointermove", (e) => {
    const s = e.target.closest?.(".spot");
    if (!s) return;
    const r = s.getBoundingClientRect();
    s.style.setProperty("--mx", e.clientX - r.left + "px");
    s.style.setProperty("--my", e.clientY - r.top + "px");
  });

  /* ---------------- terminal ---------------- */
  const body = $("#term-body");
  const tin = $("#term-in");
  const hist = [];
  let hi = 0;
  const out = (html) => { body.insertAdjacentHTML("beforeend", html + "\n"); body.scrollTop = body.scrollHeight; };
  const link = (h, t) => `<a href="${esc(h)}" target="_blank" rel="noopener">${esc(t || h)}</a>`;
  const CMDS = {
    help: () => `<span class="k">available commands</span>
  <span class="h">whoami</span>       who is this guy
  <span class="h">projects</span>     list all ${counts.projects} projects
  <span class="h">open &lt;n&gt;</span>     open project n  (e.g. <span class="h">open 1</span>)
  <span class="h">oss</span>          merged open-source PRs
  <span class="h">experience</span>   work history
  <span class="h">skills</span>       the full stack
  <span class="h">education</span>    degrees & schools
  <span class="h">certs</span>        ${counts.certs} certifications
  <span class="h">prompt</span>       prompt & context engineering
  <span class="h">research</span>     the MESKCON paper
  <span class="h">contact</span>      ways to reach me
  <span class="h">resume</span>       view résumé (PDF)
  <span class="h">hire</span>         ;)
  <span class="h">theme</span>        toggle light / dark
  <span class="h">clear</span>        clear screen
<span class="d">tip: ↑/↓ for history, tab to autocomplete</span>`,
    whoami: () => `<span class="g">${esc(P.name)}</span>, ${esc(P.roles[0])}
${esc(P.location)} · ${esc(P.remote)}
${esc(P.summary)}`,
    projects: () => D.projects.map((p, i) => `<span class="h">${String(i + 1).padStart(2, "0")}</span>  ${esc(p.name.padEnd(26))}<span class="d">${esc(p.tags.slice(0, 3).join(" · "))}</span>`).join("\n") + `\n<span class="d">→ type</span> <span class="h">open 1</span> <span class="d">to launch one</span>`,
    oss: () => D.openSource.map((r) => `<span class="h">${String(r.prs.length).padStart(3)}</span>  ${link("https://github.com/" + r.repo, r.repo)}`).join("\n") + `\n<span class="g">${merged} merged pull requests</span>`,
    experience: () => D.experience.map((j) => `<span class="k">${esc(j.date)}</span>  ${esc(j.role)}\n             <span class="d">${esc(j.org)}</span>`).join("\n"),
    skills: () => D.skills.map((g) => `<span class="h">${esc(g.group.padEnd(16))}</span>${esc(g.items.join(", "))}`).join("\n"),
    education: () => D.education.map((e) => `<span class="k">${esc(e.when)}</span>  ${esc(e.title)} <span class="g">[${esc(e.score)}]</span>\n  <span class="d">${esc(e.where)}</span>`).join("\n"),
    certs: () => {
      const g = {};
      D.certifications.forEach((c) => (g[c.group] = g[c.group] || []).push(c.name));
      return Object.entries(g).map(([k, v]) => `<span class="h">${esc(k)}</span> (${v.length})\n  ${esc(v.join(" · "))}`).join("\n");
    },
    prompt: () => `<span class="k">${esc(C.title)}</span>\n` + C.practices.map((p) => `  <span class="h">▸</span> ${esc(p)}`).join("\n") + `\n<span class="d">${esc(C.proof)}</span>`,
    research: () => `<span class="k">“${esc(R.title)}”</span>\n` + R.rows.map(([k, v]) => `  <span class="d">${esc(k.padEnd(11))}</span>${esc(v)}`).join("\n"),
    contact: () => `email     <a href="mailto:${esc(P.email)}">${esc(P.email)}</a>
phone     <a href="tel:+${P.phoneRaw}">${esc(P.phone)}</a>
whatsapp  ${link("https://wa.me/" + P.phoneRaw, "wa.me/" + P.phoneRaw)}
` + P.socials.map((s) => `${s.label.toLowerCase().padEnd(10)}${link(s.url, s.handle)}`).join("\n"),
    resume: () => { window.open(P.resume, "_blank", "noopener"); return `<span class="g">✓</span> opening ${esc(P.resume)}…`; },
    hire: () => { setTimeout(() => $("#contact").scrollIntoView({ behavior: "smooth" }), 600); return `<span class="g">✓ excellent decision.</span> scrolling you to the contact section…`; },
    theme: () => { const next = root.dataset.theme === "dark" ? "light" : "dark"; toggleTheme(); return `theme → ${next}`; },
    sudo: () => `<span class="h">nice try.</span> you're not in the sudoers file. this incident will be reported to akshaj.`,
    ls: () => `about/  work/  journey/  stack/  creds/  services/  contact/  <span class="g">resume.pdf</span>`,
    date: () => new Date().toString(),
    party: () => { document.body.classList.toggle("party"); return "🎉 party mode " + (document.body.classList.contains("party") ? "ON" : "off"); },
    clear: () => { body.innerHTML = ""; return null; },
  };
  const run = (raw) => {
    const line = raw.trim();
    out(`<span class="cmd"><b>❯</b> ${esc(line)}</span>`);
    if (!line) return;
    hist.push(line); hi = hist.length;
    const [cmd, ...args] = line.toLowerCase().split(/\s+/);
    if (cmd === "open") {
      const n = parseInt(args[0], 10);
      const p = D.projects[n - 1];
      if (!p) return out(`<span class="h">usage:</span> open 1-${counts.projects}`);
      window.open(p.live || p.code, "_blank", "noopener");
      return out(`<span class="g">✓</span> opening ${esc(p.name)} → ${link(p.live || p.code)}`);
    }
    const fn = CMDS[cmd];
    const res = fn ? fn() : `command not found: <span class="h">${esc(cmd)}</span>, try <span class="h">help</span>`;
    if (res !== null) out(res);
  };
  $("#term-form").addEventListener("submit", (e) => { e.preventDefault(); run(tin.value); tin.value = ""; });
  tin.addEventListener("keydown", (e) => {
    if (e.key === "ArrowUp") { e.preventDefault(); if (hi > 0) tin.value = hist[--hi]; }
    else if (e.key === "ArrowDown") { e.preventDefault(); tin.value = hi < hist.length - 1 ? hist[++hi] : ((hi = hist.length), ""); }
    else if (e.key === "Tab") {
      e.preventDefault();
      const m = Object.keys(CMDS).concat("open").filter((c) => c.startsWith(tin.value));
      if (m.length === 1) tin.value = m[0] + " ";
      else if (m.length) out(`<span class="d">${m.join("  ")}</span>`);
    }
  });
  $("#term").addEventListener("click", (e) => { if (!e.target.closest("a,button")) tin.focus({ preventScroll: true }); });
  $("#term-chips").innerHTML = ["help", "whoami", "prompt", "projects", "experience", "skills", "contact", "hire"].map((c) => `<button data-c="${c}">${c}</button>`).join("");
  $("#term-chips").addEventListener("click", (e) => { const b = e.target.closest("button"); if (b) run(b.dataset.c); });
  out(`<span class="d">AkshajOS v2026.11, interactive shell</span>
Type <span class="h">help</span> to see what I can tell you. Or just type <span class="h">hire</span>.`);

  /* ---------------- command palette ---------------- */
  const pal = $("#palette"), pin = $("#palette-in"), plist = $("#palette-list");
  const go = (id) => () => $(id).scrollIntoView({ behavior: "smooth" });
  const actions = [
    ["About", "section", go("#about")],
    ["Prompt & Context Engineering", "section", go("#craft")],
    ["Selected Work", "section", go("#work")],
    ["Open source: merged pull requests", "section", go("#oss")],
    ["Journey: experience & education", "section", go("#journey")],
    ["The Stack, skills", "section", go("#stack")],
    ["Credentials, certifications", "section", go("#creds")],
    ["Services", "section", go("#services")],
    ["Terminal", "section", () => { go("#terminal")(); setTimeout(() => tin.focus({ preventScroll: true }), 700); }],
    ["Contact", "section", go("#contact")],
    ["View résumé", "action", () => CMDS.resume()],
    ["Copy email address", "action", () => $("#copy-mail").click()],
    ["Call " + P.phone, "action", () => (location.href = "tel:+" + P.phoneRaw)],
    ["Toggle light / dark theme", "action", toggleTheme],
    ...P.socials.map((s) => [`Open ${s.label}`, "link", () => window.open(s.url, "_blank", "noopener")]),
    ...D.projects.map((p) => [p.name, "project", () => window.open(p.live || p.code, "_blank", "noopener")]),
  ];
  let filtered = actions, sel = 0;
  const renderPal = () => {
    const q = pin.value.toLowerCase();
    filtered = actions.filter(([t, k]) => (t + " " + k).toLowerCase().includes(q));
    sel = Math.min(sel, Math.max(0, filtered.length - 1));
    plist.innerHTML = filtered.map(([t, k], i) => `<li class="${i === sel ? "sel" : ""}" data-i="${i}">${esc(t)}<span>${k}</span></li>`).join("") || `<li>nothing found <span>¯\\_(ツ)_/¯</span></li>`;
  };
  const openPal = () => { pal.hidden = false; pin.value = ""; sel = 0; renderPal(); pin.focus(); };
  const closePal = () => (pal.hidden = true);
  const choose = (i) => { const a = filtered[i]; if (a) { closePal(); a[2](); } };
  $("#palette-open").addEventListener("click", openPal);
  pin.addEventListener("input", () => { sel = 0; renderPal(); });
  pin.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = (sel + 1) % filtered.length; renderPal(); }
    if (e.key === "ArrowUp") { e.preventDefault(); sel = (sel - 1 + filtered.length) % filtered.length; renderPal(); }
    if (e.key === "Enter") choose(sel);
  });
  plist.addEventListener("click", (e) => { const li = e.target.closest("li[data-i]"); if (li) choose(+li.dataset.i); });
  pal.addEventListener("click", (e) => e.target === pal && closePal());
  addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
    else if (e.key === "Escape") { closePal(); setMenu(false); }
    else if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName) && pal.hidden) { e.preventDefault(); openPal(); }
  });

  /* ---------------- easter egg: konami ---------------- */
  const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let kp = 0;
  addEventListener("keydown", (e) => {
    kp = e.key === konami[kp] ? kp + 1 : e.key === konami[0] ? 1 : 0;
    if (kp === konami.length) { kp = 0; document.body.classList.toggle("party"); toast("🎮 cheat code accepted, party mode"); }
  });
  console.log("%cAKSHAJ V NAIR", "font:800 28px sans-serif;color:#ff6f43");
  console.log("%cpoking around the console? we should talk → " + P.email, "font:12px monospace;color:#9a9ba6");

  /* ---------------- loader ---------------- */
  const load = (src) => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const bootEl = $("#boot");
  const boot = async () => {
    const seen = store.get("avn-booted", sessionStorage);
    let loaded = 0, skip = reduced || !!seen;
    const assets = Promise.all([load("assets/mark.webp"), load("assets/mark-depth.png")].map((p) => p.then((i) => (loaded++, i))));
    const ready = assets.then(([a, b]) => initScene(a, b)).catch(() => {});
    if (skip) bootEl.remove();
    else {
      document.body.classList.add("booting");
      const finish = () => (skip = true);
      $("#boot-skip").addEventListener("click", finish);
      addEventListener("keydown", finish, { once: true });
      const steps = ["Loading scene", `Mounting ${counts.projects} projects`, `Indexing ${counts.certs} certificates`, "Assembling particles", "Ready"];
      const t0 = performance.now();
      await new Promise((done) => {
        const step = (t) => {
          const time = clamp((t - t0) / 1700), cap = loaded === 2 || t - t0 > 6000 ? 1 : 0.9;
          const p = skip ? 1 : Math.min(cap, 1 - Math.pow(1 - time, 2));
          $("#boot-pct").textContent = Math.round(p * 100);
          $("#boot-fill").style.transform = `scaleX(${p})`;
          $("#boot-log").textContent = steps[Math.min(steps.length - 1, Math.floor(p * (steps.length - 1)))];
          p < 1 ? requestAnimationFrame(step) : done();
        };
        requestAnimationFrame(step);
      });
      if (!reduced) await Promise.race([ready, wait(800)]);
      store.set("avn-booted", "1", sessionStorage);
      document.body.classList.remove("booting");
      bootEl.classList.add("done");
      setTimeout(() => bootEl.remove(), 900);
    }
    document.body.classList.add("ready");
    typeRoles();
  };
  toCard(0, false);
  syncRail();
  onScroll();
  boot();
})();
