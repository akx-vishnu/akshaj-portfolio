/* =========================================================
   AKSHAJ V NAIR — portfolio runtime (vanilla JS, no deps)
   ========================================================= */
(() => {
  const D = window.PORTFOLIO;
  const P = D.profile;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = matchMedia("(pointer: fine)").matches;

  /* ---------------- theme ---------------- */
  const root = document.documentElement;
  const savedTheme = localStorage.getItem("avn-theme");
  if (savedTheme) root.dataset.theme = savedTheme;
  const toggleTheme = () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    localStorage.setItem("avn-theme", root.dataset.theme);
  };
  $("#theme-toggle").addEventListener("click", toggleTheme);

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
  const counts = { projects: D.projects.length, certs: D.certifications.length, exp: D.experience.length };
  const stats = [
    { n: counts.projects, label: "Projects shipped" },
    { n: counts.certs, label: "Certifications" },
    { n: counts.exp, label: "Work experiences" },
    ...D.stats.filter((s) => !/project|certif|experience/i.test(s.label)),
  ];
  $("#status-text").textContent = P.status;
  $("#hero-tag").textContent = P.tagline + " From AI-powered food analysis to real-time fleet management — React, Python, and everything in between.";
  $("#resume-btn").href = P.resume;
  $("#stats").innerHTML = stats
    .map((s) => `<div class="stat"><b data-count="${s.n}">0${s.suffix ? `<small>${esc(s.suffix)}</small>` : ""}</b><span>${esc(s.label)}</span></div>`)
    .join("");

  const marqueeWords = ["React", "Prompt Engineering", "Python", "Context Engineering", "Groq · Llama-3", "Next.js", "FastAPI", "NestJS", "PostgreSQL", "Socket.IO", "Docker", "Flask", "TypeScript", "Tesseract OCR", "Redis", "Tailwind", "Ollama", "Astro", "Three.js", "Flutter"];
  $("#marquee").innerHTML = [...marqueeWords, ...marqueeWords].map((w) => `<span>${esc(w)}</span>`).join("");

  /* ---------------- render: about ---------------- */
  $("#about-lead").innerHTML = `I build <em>end-to-end</em> web systems where elegant interfaces meet solid backends — and where <em>well-engineered prompts</em> and context make LLMs do real work inside them.`;
  $("#about-body").innerHTML = [P.summary, ...P.about].map((t) => `<p>${esc(t)}</p>`).join("");
  const facts = [
    ["Based in", P.location],
    ["Works", P.remote],
    ["Degree", "B.Sc. Computer Science, 2026"],
    ["Currently", "HR Ops @ Sutherland (Amazon US)"],
    ["Speaks", D.languages.map((l) => l.name).join(" · ")],
    ["Builds with", "Claude Code · Cursor · Copilot"],
  ];
  $("#about-facts").innerHTML = `<dl style="display:contents">${facts.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  $("#pillars").innerHTML = D.pillars
    .map((p) => `<div class="pillar reveal spot"><span class="ic">${p.icon}</span><div><h3>${esc(p.title)}</h3><p>${esc(p.text)}</p></div></div>`)
    .join("");
  const C = D.promptCraft;
  const used = C.window.layers.reduce((s, l) => s + l.pct, 0);
  $("#craft").innerHTML = `
    <div class="craft-copy">
      <p class="mono eyebrow">${esc(C.eyebrow)}</p>
      <h3>${esc(C.title).replace("engineer", "<em>engineer</em>")}</h3>
      ${C.text.map((t) => `<p>${esc(t)}</p>`).join("")}
      <ul>${C.practices.map((p) => `<li>${esc(p)}</li>`).join("")}</ul>
      <p class="mono proof">✦ ${esc(C.proof)}</p>
    </div>
    <div class="ctx" aria-label="Diagram of an LLM context window">
      <div class="ctx-head mono"><span>context_window</span><span class="ctx-used">0% used</span></div>
      <div class="ctx-meter"><i></i></div>
      ${C.window.layers
        .map((l, i) => `<div class="ctx-layer" style="--w:${(l.pct / used) * 100}%;--d:${i * 180}ms"><span class="ctx-k mono">${esc(l.k)}</span><span class="ctx-v">${esc(l.v)}</span><b class="mono">${l.pct}%</b></div>`)
        .join("")}
      <div class="ctx-arrow mono">↓ model</div>
      <pre class="ctx-out mono" data-out="${esc(C.window.output)}"></pre>
      <p class="ctx-cap mono">// ${esc(C.window.caption)}</p>
    </div>`;
  $("#craft").classList.add("reveal");
  new IntersectionObserver((es, o) => {
    if (!es[0].isIntersecting) return;
    o.disconnect();
    const box = $("#craft .ctx");
    box.classList.add("run");
    const label = $(".ctx-used", box), out = $(".ctx-out", box), full = out.dataset.out;
    const t0 = performance.now();
    const meter = (t) => {
      const p = Math.min(1, (t - t0) / 1400);
      label.textContent = Math.round(used * p) + "% used · " + (100 - Math.round(used * p)) + "% headroom";
      if (p < 1) requestAnimationFrame(meter);
    };
    requestAnimationFrame(meter);
    let i = 0;
    setTimeout(function type() { out.textContent = full.slice(0, ++i); if (i < full.length) setTimeout(type, reduced ? 0 : 18); }, reduced ? 0 : 1500);
  }, { threshold: 0.35 }).observe($("#craft"));
  const R = D.research;
  $("#research").innerHTML = `
    <div class="stamp" aria-hidden="true">MESKCON · 2026 · PAPER ·</div>
    <div><p class="mono eyebrow">${esc(R.eyebrow)}</p><h3>“${esc(R.title)}”</h3></div>
    <dl>${R.rows.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>`;
  $("#research").classList.add("reveal");

  /* ---------------- render: projects ---------------- */
  const kindCount = (k) => (k === "all" ? D.projects.length : D.projects.filter((p) => p.kind === k || (k === "ai" && p.tags.some((t) => /llama|groq|ocr/i.test(t)))).length);
  const matches = (p, k) => k === "all" || p.kind === k || (k === "ai" && p.tags.some((t) => /llama|groq|ocr/i.test(t)));
  $("#project-filters").innerHTML = D.projectFilters
    .map((f, i) => `<button class="chip${i ? "" : " on"}" data-f="${f.id}" role="tab">${esc(f.label)}<sup>${kindCount(f.id)}</sup></button>`)
    .join("");
  $("#projects").innerHTML = D.projects
    .map((p, i) => {
      const main = p.live || p.code;
      return `<article class="card reveal spot k-${p.kind}${p.featured ? " featured" : ""}" data-kind="${p.kind}" data-href="${esc(main)}" data-cursor="${p.live ? "visit" : "code"}" tabindex="0">
        <div class="top"><span>${p.year ? esc(p.year) : "—"} · ${esc(D.projectFilters.find((f) => f.id === p.kind)?.label || "")}</span>${p.badge ? `<span class="badge">${esc(p.badge)}</span>` : ""}</div>
        <h3>${esc(p.name)}</h3>
        <p class="blurb">${esc(p.blurb)}</p>
        ${p.points ? `<ul>${p.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}
        <div class="tags">${p.tags.map((t) => `<span>${esc(t)}</span>`).join("")}</div>
        <div class="links">${p.code ? `<a href="${esc(p.code)}" target="_blank" rel="noopener">code ↗</a>` : ""}${p.live ? `<a href="${esc(p.live)}" target="_blank" rel="noopener">live ↗</a>` : ""}</div>
        <span class="num" aria-hidden="true">${String(i + 1).padStart(2, "0")}</span>
      </article>`;
    })
    .join("");
  $("#project-filters").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $$("#project-filters .chip").forEach((c) => c.classList.toggle("on", c === b));
    const k = b.dataset.f;
    $$(".card").forEach((c, i) => c.classList.toggle("hidden", !matches(D.projects[i], k)));
  });
  $$(".card").forEach((c) => {
    const open = (e) => {
      if (e.target.closest("a")) return;
      window.open(c.dataset.href, "_blank", "noopener");
    };
    c.addEventListener("click", open);
    c.addEventListener("keydown", (e) => e.key === "Enter" && open(e));
  });

  /* ---------------- render: journey ---------------- */
  $("#timeline").innerHTML =
    `<span class="line-fill"></span>` +
    D.experience
      .map(
        (j) => `<div class="job reveal">
      <div class="when mono"><span>${esc(j.date)}</span><span>· ${esc(j.span)}</span>${j.current ? `<span class="now">NOW</span>` : ""}</div>
      <h3>${esc(j.role)}</h3>
      <p class="org">${esc(j.org)}</p>
      <p class="place">${esc(j.place)}</p>
      <ul>${j.points.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
    </div>`
      )
      .join("");
  $("#education").innerHTML = D.education
    .map((e) => `<div class="edu-card reveal"><span class="w">${esc(e.when)}</span><h4>${esc(e.title)}</h4><p>${esc(e.where)}</p><span class="score">${esc(e.score)}</span></div>`)
    .join("");
  $("#languages").innerHTML = D.languages
    .map((l) => `<div class="lang reveal"><b>${esc(l.name)}</b><span>${esc(l.level)}</span><div class="bar"><i style="--w:${l.pct}%"></i></div></div>`)
    .join("");

  /* ---------------- render: stack ---------------- */
  $("#skills").innerHTML = D.skills
    .map((g) => `<div class="stack-group reveal"><h3>${esc(g.group)}<span>${String(g.items.length).padStart(2, "0")}</span></h3><ul>${g.items.map((s) => `<li>${esc(s)}</li>`).join("")}</ul></div>`)
    .join("");

  /* ---------------- render: certs ---------------- */
  const groups = ["All", ...new Set(D.certifications.map((c) => c.group))];
  $("#cert-count").textContent = `// ${counts.certs} certificates · ★ = top picks`;
  $("#cert-filters").innerHTML = groups
    .map((g, i) => `<button class="chip${i ? "" : " on"}" data-g="${esc(g)}">${esc(g)}<sup>${g === "All" ? counts.certs : D.certifications.filter((c) => c.group === g).length}</sup></button>`)
    .join("");
  $("#certs").innerHTML = D.certifications
    .map((c) => `<div class="cert reveal${c.top ? " top" : ""}" data-g="${esc(c.group)}"><span class="o">${esc(c.org)}</span><h4>${esc(c.name)}</h4><span class="m">${esc(c.meta)}</span></div>`)
    .join("");
  $("#cert-filters").addEventListener("click", (e) => {
    const b = e.target.closest(".chip");
    if (!b) return;
    $$("#cert-filters .chip").forEach((c) => c.classList.toggle("on", c === b));
    $$(".cert").forEach((c) => c.classList.toggle("gone", b.dataset.g !== "All" && c.dataset.g !== b.dataset.g));
  });

  /* ---------------- render: services ---------------- */
  $("#services-list").innerHTML = D.services
    .map((s) => `<li class="svc reveal"><h3>${esc(s.title)}</h3><p>${esc(s.text)}</p><span class="arr">→</span></li>`)
    .join("");
  $("#services-list").addEventListener("click", (e) => {
    const s = e.target.closest(".svc");
    if (!s) return;
    $("#f-msg").value = `Hi Akshaj, I'm interested in: ${s.querySelector("h3").textContent}.\n\n`;
    $("#contact-form").scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => $("#f-name").focus({ preventScroll: true }), 700);
  });

  /* ---------------- render: contact ---------------- */
  $("#remote-line").textContent = P.remote + ".";
  $("#copy-mail").innerHTML = `${esc(P.email)} <small>click to copy</small>`;
  $("#copy-mail").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(P.email);
      toast("Email copied — talk soon ✦");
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
    .map(([k, v, h]) => `<a href="${esc(h)}" ${/^https?:/.test(h) || k === "Résumé" ? 'target="_blank" rel="noopener"' : ""}><span>${esc(k)}</span><b>${esc(v)}</b><i>↗</i></a>`)
    .join("");
  $("#contact-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const text = `Hi Akshaj,\n\nName: ${$("#f-name").value}\nEmail: ${$("#f-email").value}\n\n${$("#f-msg").value}`;
    window.open("https://wa.me/" + P.phoneRaw + "?text=" + encodeURIComponent(text), "_blank", "noopener");
  });
  $("#year").textContent = new Date().getFullYear();

  /* ---------------- live Kochi clock ---------------- */
  const clock = $("#clock");
  const tick = () => {
    const t = new Date().toLocaleTimeString("en-GB", { timeZone: P.timezone, hour12: false });
    const h = +t.slice(0, 2);
    const mood = h < 6 ? "probably asleep" : h < 10 ? "coffee & commits" : h < 18 ? "building things" : h < 23 ? "late-night shipping" : "one more bug…";
    clock.textContent = `KOCHI ${t} IST — ${mood}`;
  };
  tick();
  setInterval(tick, 1000);

  /* ---------------- typed roles ---------------- */
  const typed = $("#typed");
  let ri = 0;
  const typeRole = async () => {
    const word = P.roles[ri % P.roles.length];
    for (let i = 1; i <= word.length; i++) {
      typed.textContent = word.slice(0, i);
      await new Promise((r) => setTimeout(r, 45));
    }
    await new Promise((r) => setTimeout(r, 2200));
    for (let i = word.length; i >= 0; i--) {
      typed.textContent = word.slice(0, i);
      await new Promise((r) => setTimeout(r, 22));
    }
    ri++;
    typeRole();
  };

  /* ---------------- scramble text ---------------- */
  const GLYPHS = "!<>-_\\/[]{}—=+*^?#01ABCDEFXYZ";
  const scramble = (el, finalText) => {
    if (reduced) return;
    const target = finalText ?? el.dataset.text ?? el.textContent;
    let frame = 0;
    const total = target.length * 3 + 10;
    const run = () => {
      el.textContent = target
        .split("")
        .map((ch, i) => (ch === " " ? " " : frame > i * 3 + 6 ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0]))
        .join("");
      if (++frame <= total) requestAnimationFrame(run);
      else el.textContent = target;
    };
    run();
  };

  /* ---------------- counters ---------------- */
  const countUp = (el) => {
    const end = +el.dataset.count;
    const small = el.querySelector("small")?.outerHTML || "";
    const t0 = performance.now();
    const dur = reduced ? 1 : 1400;
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      el.innerHTML = Math.round(end * (1 - Math.pow(1 - p, 3))) + small;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };

  /* ---------------- reveal on scroll ---------------- */
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        const sibs = [...el.parentElement.children].filter((c) => c.classList.contains("reveal"));
        el.style.transitionDelay = Math.min(sibs.indexOf(el), 8) * 60 + "ms";
        el.classList.add("in");
        if (el.matches(".scramble-h")) scramble(el);
        io.unobserve(el);
      });
    },
    { threshold: 0.12 }
  );
  $$(".reveal, .scramble-h").forEach((el) => io.observe(el));

  /* ---------------- scroll: progress, nav, active link, timeline ---------------- */
  const nav = $("#nav");
  const prog = $("#progress");
  const sections = $$("main section[id]");
  const navLinks = $$(".nav-links a");
  let lastY = 0;
  const onScroll = () => {
    const y = scrollY;
    const max = document.documentElement.scrollHeight - innerHeight;
    prog.style.width = (y / max) * 100 + "%";
    nav.classList.toggle("scrolled", y > 40);
    nav.classList.toggle("hide", y > lastY && y > 600 && !document.body.classList.contains("menu-open"));
    lastY = y;
    let cur = "";
    sections.forEach((s) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = s.id; });
    navLinks.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + cur));
    // timeline fill
    const tl = $("#timeline");
    const r = tl.getBoundingClientRect();
    const p = Math.max(0, Math.min(1, (innerHeight * 0.6 - r.top) / r.height));
    $(".line-fill", tl).style.height = p * (r.height - 16) + "px";
    $$(".job", tl).forEach((j) => j.classList.toggle("lit", j.getBoundingClientRect().top < innerHeight * 0.6));
  };
  addEventListener("scroll", onScroll, { passive: true });

  /* ---------------- mobile menu ---------------- */
  $("#menu-toggle").addEventListener("click", () => document.body.classList.toggle("menu-open"));
  $$("#mobile-menu a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("menu-open")));

  /* ---------------- custom cursor + magnetic + spotlight + tilt ---------------- */
  if (fine && !reduced) {
    const dot = $("#cursor-dot"), ring = $("#cursor-ring"), label = $("#cursor-label");
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener("mousemove", (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px) translate(-50%, -50%)`;
    });
    const loop = () => {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
      requestAnimationFrame(loop);
    };
    loop();
    document.addEventListener("mouseover", (e) => {
      const t = e.target.closest("[data-cursor]");
      ring.classList.toggle("big", !!t);
      label.textContent = t ? t.dataset.cursor : "";
    });

    $$(".magnetic").forEach((m) => {
      m.addEventListener("mousemove", (e) => {
        const r = m.getBoundingClientRect();
        m.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.25}px, ${(e.clientY - r.top - r.height / 2) * 0.35}px)`;
      });
      m.addEventListener("mouseleave", () => (m.style.transform = ""));
    });

    $$(".card").forEach((c) => {
      c.addEventListener("mousemove", (e) => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.transform = `rotateY(${(x - 0.5) * 8}deg) rotateX(${(0.5 - y) * 8}deg)`;
      });
      c.addEventListener("mouseleave", () => (c.style.transform = ""));
    });
  }
  document.addEventListener("pointermove", (e) => {
    const s = e.target.closest?.(".spot");
    if (!s) return;
    const r = s.getBoundingClientRect();
    s.style.setProperty("--mx", e.clientX - r.left + "px");
    s.style.setProperty("--my", e.clientY - r.top + "px");
  });

  /* ---------------- neural network canvas ---------------- */
  const neural = () => {
    const cv = $("#neural");
    const ctx = cv.getContext("2d");
    let W, H, nodes = [], mouse = { x: -999, y: -999 };
    const DPR = Math.min(devicePixelRatio || 1, 2);
    const resize = () => {
      W = cv.offsetWidth; H = cv.offsetHeight;
      cv.width = W * DPR; cv.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      const n = Math.min(110, Math.floor((W * H) / 14000));
      nodes = Array.from({ length: n }, () => ({
        x: Math.random() * W, y: Math.random() * H,
        vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 1.6 + 0.6, hot: Math.random() < 0.12,
      }));
    };
    resize();
    addEventListener("resize", resize);
    cv.parentElement.addEventListener("mousemove", (e) => {
      const r = cv.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    cv.parentElement.addEventListener("mouseleave", () => (mouse.x = mouse.y = -999));
    cv.parentElement.addEventListener("click", (e) => {
      if (e.target.closest("a,button")) return;
      const r = cv.getBoundingClientRect();
      for (let i = 0; i < 6; i++)
        nodes.push({ x: e.clientX - r.left, y: e.clientY - r.top, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, r: 1.8, hot: true });
      if (nodes.length > 180) nodes.splice(0, nodes.length - 180);
    });
    let pulses = [];
    const css = (v) => getComputedStyle(root).getPropertyValue(v).trim();
    const draw = () => {
      const fg = css("--fg"), hot = css("--hot"), cool = css("--cool");
      ctx.clearRect(0, 0, W, H);
      const LINK = 130;
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        n.vx *= 0.995; n.vy *= 0.995;
        if (Math.abs(n.vx) < 0.12) n.vx += (Math.random() - 0.5) * 0.05;
        if (Math.abs(n.vy) < 0.12) n.vy += (Math.random() - 0.5) * 0.05;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
        const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
        if (d < 180) { n.x += dx * 0.006; n.y += dy * 0.006; }
      }
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const d = Math.hypot(a.x - b.x, a.y - b.y);
          if (d < LINK) {
            ctx.globalAlpha = (1 - d / LINK) * 0.22;
            ctx.strokeStyle = a.hot || b.hot ? hot : fg;
            ctx.lineWidth = 0.6;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
            if (Math.random() < 0.0006 && pulses.length < 30) pulses.push({ a, b, t: 0 });
          }
        }
        const md = Math.hypot(mouse.x - nodes[i].x, mouse.y - nodes[i].y);
        if (md < 180) {
          ctx.globalAlpha = (1 - md / 180) * 0.6;
          ctx.strokeStyle = cool;
          ctx.beginPath(); ctx.moveTo(mouse.x, mouse.y); ctx.lineTo(nodes[i].x, nodes[i].y); ctx.stroke();
        }
      }
      for (const n of nodes) {
        ctx.globalAlpha = n.hot ? 0.95 : 0.55;
        ctx.fillStyle = n.hot ? hot : fg;
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
      pulses = pulses.filter((p) => (p.t += 0.025) < 1);
      for (const p of pulses) {
        ctx.globalAlpha = 1;
        ctx.fillStyle = cool;
        ctx.beginPath();
        ctx.arc(p.a.x + (p.b.x - p.a.x) * p.t, p.a.y + (p.b.y - p.a.y) * p.t, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (!reduced) requestAnimationFrame(draw);
    };
    draw();
  };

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
    whoami: () => `<span class="g">${esc(P.name)}</span> — ${esc(P.roles[0])}
${esc(P.location)} · ${esc(P.remote)}
${esc(P.summary)}`,
    projects: () => D.projects.map((p, i) => `<span class="h">${String(i + 1).padStart(2, "0")}</span>  ${esc(p.name.padEnd(26))}<span class="d">${esc(p.tags.slice(0, 3).join(" · "))}</span>`).join("\n") + `\n<span class="d">→ type</span> <span class="h">open 1</span> <span class="d">to launch one</span>`,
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
    theme: () => { toggleTheme(); return `theme → ${root.dataset.theme}`; },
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
    const res = fn ? fn() : `command not found: <span class="h">${esc(cmd)}</span> — try <span class="h">help</span>`;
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
  out(`<span class="d">AkshajOS v2026.11 — interactive shell</span>
Type <span class="h">help</span> to see what I can tell you. Or just type <span class="h">hire</span>.`);

  /* ---------------- command palette ---------------- */
  const pal = $("#palette"), pin = $("#palette-in"), plist = $("#palette-list");
  const go = (id) => () => $(id).scrollIntoView({ behavior: "smooth" });
  const actions = [
    ["About", "section", go("#about")],
    ["Prompt & Context Engineering", "section", go("#craft")],
    ["Selected Work", "section", go("#work")],
    ["Journey — experience & education", "section", go("#journey")],
    ["The Stack — skills", "section", go("#stack")],
    ["Credentials — certifications", "section", go("#creds")],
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
    else if (e.key === "Escape") { closePal(); document.body.classList.remove("menu-open"); }
    else if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName) && pal.hidden) { e.preventDefault(); openPal(); }
  });

  /* ---------------- easter egg: konami ---------------- */
  const konami = ["ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown", "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a"];
  let kp = 0;
  addEventListener("keydown", (e) => {
    kp = e.key === konami[kp] ? kp + 1 : e.key === konami[0] ? 1 : 0;
    if (kp === konami.length) { kp = 0; document.body.classList.toggle("party"); toast("🎮 cheat code accepted — party mode"); }
  });
  console.log("%cAKSHAJ V NAIR", "font:800 28px sans-serif;color:#ff5b1f");
  console.log("%cpoking around the console? we should talk → " + P.email, "font:12px monospace;color:#5be7ff");

  /* ---------------- boot sequence ---------------- */
  const startSite = () => {
    document.body.classList.remove("booting");
    const bootEl = $("#boot");
    if (bootEl) {
      bootEl.classList.add("done");
      setTimeout(() => bootEl.remove(), 1000);
    }
    scramble($("#name-first"), P.first);
    setTimeout(() => scramble($("#name-last"), P.last), 250);
    $$("[data-count]").forEach(countUp);
    typeRole();
    neural();
    onScroll();
  };
  const boot = () => {
    if (reduced || sessionStorage.getItem("avn-booted")) { $("#boot").remove(); return startSite(); }
    sessionStorage.setItem("avn-booted", "1");
    document.body.classList.add("booting");
    const log = $("#boot-log"), fill = $("#boot-fill");
    const lines = [
      `<span class="dim">[0.000]</span> akshaj-os 2026.11 · booting from <span class="hot">kochi, india</span>`,
      `<span class="dim">[0.112]</span> mounting /projects ........... <span class="ok">${counts.projects} found</span>`,
      `<span class="dim">[0.204]</span> loading /certifications ...... <span class="ok">${counts.certs} verified</span>`,
      `<span class="dim">[0.318]</span> connecting llm runtime ....... <span class="ok">groq · llama-3 ok</span>`,
      `<span class="dim">[0.402]</span> opening websockets ........... <span class="ok">socket.io ok</span>`,
      `<span class="dim">[0.517]</span> compiling personality ........ <span class="ok">done</span>`,
      `<span class="dim">[0.600]</span> <span class="hot">welcome.</span>`,
    ];
    let i = 0;
    let finished = false;
    const finish = () => { if (finished) return; finished = true; startSite(); };
    const next = () => {
      if (finished) return;
      if (i < lines.length) {
        log.innerHTML += lines[i] + "\n";
        fill.style.width = ((i + 1) / lines.length) * 100 + "%";
        i++;
        setTimeout(next, 170 + Math.random() * 110);
      } else setTimeout(finish, 350);
    };
    next();
    $("#boot-skip").addEventListener("click", finish);
    addEventListener("keydown", finish, { once: true });
  };
  boot();
})();
