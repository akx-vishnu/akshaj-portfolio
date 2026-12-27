/* =========================================================
   AKSHAJ V NAIR, portfolio runtime (vanilla JS, no deps)
   All content comes from data.js.
   ========================================================= */
(() => {
  const D = window.PORTFOLIO;
  const P = D.profile;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const { html, esc, merged, counts, matches, hue, shot, mono, C, R } = window.RENDER(D);
  // the deployed page already holds this content (see build.js); without a build it is filled in here
  for (const [sel, h] of Object.entries(html)) { const el = $(sel); if (!el.firstChild) el.innerHTML = h; }
  $("#resume-btn").href = P.resume;
  // the contact résumé link opens the PDF in a new tab (its own href) and saves a copy too
  $("#contact-links").addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (!a || a.getAttribute("href") !== P.resume) return;
    const save = document.createElement("a");
    save.href = P.resume;
    save.download = P.resume;
    document.body.append(save);
    save.click();
    save.remove();
  });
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

  $("#boot-role").textContent = P.roles[0];

  /* ---------------- render: stack ---------------- */
  const allSkills = D.skills.filter((g) => !/soft|productivity/i.test(g.group)).flatMap((g) => g.items);
  const row = (list) => [...list, ...list].map((w) => `<span>${esc(w)}</span>`).join("");
  $("#mq1").innerHTML = row(allSkills.filter((_, i) => i % 2 === 0));
  $("#mq2").innerHTML = row(allSkills.filter((_, i) => i % 2));
  /* ---------------- render: projects rail ---------------- */
  $("#project-filters").innerHTML = D.projectFilters
    .map((f, i) => `<button class="chip" aria-pressed="${!i}" data-f="${f.id}">${esc(f.label)}<sup>${D.projects.filter((p) => matches(p, f.id)).length}</sup></button>`)
    .join("");
  const rail = $("#projects");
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

  /* ---------------- open source: projects orbit the total; pick one and it swings to the front; tours on its own when idle ---------------- */
  const sky = $(".oss-sky"), moons = $$(".oss-moon"), ossPanels = $$(".oss-panel");
  if (moons.length) {
    const TAU = Math.PI * 2, n = moons.length, front = Math.PI / 2;
    const plan = n < 7 ? [n] : n < 17 ? [Math.round(n * 0.38), n - Math.round(n * 0.38)] : [Math.round(n * 0.2), Math.round(n * 0.33), n - Math.round(n * 0.2) - Math.round(n * 0.33)];
    const reach = { 1: [1], 2: [0.56, 1], 3: [0.42, 0.71, 1] }[plan.length], speed = [0.11, -0.07, 0.05]; // radians a second
    const nodes = plan.flatMap((c, ring) => Array.from({ length: c }, (_, k) => ({ ring, a: (k / c) * TAU + ring * 0.4 })));
    const turn = plan.map(() => 0), goal = plan.map(() => null);
    const rings = $(".oss-rings");
    rings.innerHTML = plan.map(() => "<ellipse/>").join("") + '<line/><circle r="4.5"/>';
    const ellipses = $$("ellipse", rings), beam = $("line", rings), spark = $("circle", rings);
    let cur = moons.findIndex((b) => b.classList.contains("on")), grow = reduced ? 1 : 0, W = 0, H = 0, hold = false, drag = null, moved = false, picked = false, seen = false, raf = 0, last = 0, idle = 0, beat = 0;
    const measure = () => {
      W = sky.clientWidth; H = sky.clientHeight;
      ellipses.forEach((e, i) => { e.setAttribute("cx", W / 2); e.setAttribute("cy", H / 2); });
      place();
    };
    const place = () => {
      const rx = W / 2 - (W < 520 ? 38 : 62), ry = H / 2 - 62, g = 1 - Math.pow(1 - grow, 3);
      ellipses.forEach((e, i) => { e.setAttribute("rx", Math.max(0, rx * reach[i] * g)); e.setAttribute("ry", Math.max(0, ry * reach[i] * g)); });
      nodes.forEach((o, i) => {
        const a = o.a + turn[o.ring] + (1 - g) * 1.6, z = Math.sin(a), x = W / 2 + Math.cos(a) * rx * reach[o.ring] * g, y = H / 2 + z * ry * reach[o.ring] * g;
        const on = i === cur;
        moons[i].style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -27px) scale(${((0.88 + z * 0.14) * (on ? 1.12 : 1) * (0.4 + 0.6 * g)).toFixed(3)})`;
        moons[i].style.opacity = on ? g : (0.8 + z * 0.2) * g;
        moons[i].style.zIndex = on ? 30 : 12 + Math.round(z * 8);
        if (on) {
          beam.setAttribute("x1", W / 2); beam.setAttribute("y1", H / 2); beam.setAttribute("x2", x); beam.setAttribute("y2", y);
          const f = 1 - beat; // the spark runs from the project into the total: a merge
          spark.setAttribute("cx", W / 2 + (x - W / 2) * f); spark.setAttribute("cy", H / 2 + (y - H / 2) * f);
        }
      });
    };
    const pick = (i, swing = true) => {
      cur = i; beat = 0;
      moons.forEach((b, k) => { b.classList.toggle("on", k === i); b.setAttribute("aria-selected", k === i); b.tabIndex = k === i ? 0 : -1; });
      ossPanels.forEach((p, k) => p.classList.toggle("on", k === i));
      sky.style.setProperty("--pick", getComputedStyle(moons[i]).getPropertyValue("--a"));
      const o = nodes[i], off = front - o.a - turn[o.ring], d = off - TAU * Math.round(off / TAU);
      if (reduced) { if (swing) turn[o.ring] += d; place(); }
      else if (swing) goal[o.ring] = turn[o.ring] + d;
    };
    const tick = (t) => {
      const dt = Math.min((t - last) / 1000, 0.05); last = t;
      if (grow < 1) grow = Math.min(1, grow + dt / 1.3);
      beat = (beat + dt / 1.7) % 1;
      turn.forEach((v, r) => {
        if (goal[r] !== null) {
          turn[r] += (goal[r] - v) * (1 - Math.exp(-dt * 4.2));
          if (Math.abs(goal[r] - turn[r]) < 0.004) goal[r] = null;
        } else if (!hold && !drag) turn[r] += speed[r] * dt;
      });
      if (hold || drag || picked) idle = 0;
      else if ((idle += dt) > 5) { idle = 0; pick((cur + 1) % n); }
      place();
      raf = requestAnimationFrame(tick);
    };
    const run = (on) => { cancelAnimationFrame(raf); if (on && !reduced) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    new IntersectionObserver((es) => { seen = es[es.length - 1].isIntersecting; run(seen); }, { threshold: 0.12 }).observe(sky);

    const show = $(".oss-show");
    show.addEventListener("pointerenter", (e) => e.pointerType === "mouse" && (hold = true));
    show.addEventListener("pointerleave", () => (hold = show.contains(document.activeElement) && document.activeElement.matches(":focus-visible")));
    show.addEventListener("focusin", (e) => e.target.matches(":focus-visible") && (hold = true));
    show.addEventListener("focusout", () => (hold = show.matches(":hover")));
    moons.forEach((b, i) => {
      b.addEventListener("click", () => {
        if (moved) return;
        picked = true; // the visitor is reading, so the tour stays off
        pick(i);
        if (innerWidth <= 1020) ossPanels[i].scrollIntoView({ behavior: reduced ? "instant" : "smooth", block: "nearest" });
      });
      b.addEventListener("keydown", (e) => {
        const d = /^Arrow(Down|Right)$/.test(e.key) ? 1 : /^Arrow(Up|Left)$/.test(e.key) ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        const to = (i + d + n) % n;
        pick(to); moons[to].focus();
      });
    });
    sky.addEventListener("pointerdown", (e) => { drag = { x: e.clientX, from: [...turn] }; moved = false; });
    addEventListener("pointermove", (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 6) moved = true;
      if (moved) { goal.fill(null); turn.forEach((_, r) => (turn[r] = drag.from[r] - dx * (r % 2 ? 0.005 : 0.007))); if (reduced) place(); }
    });
    const drop = () => (drag = null);
    addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
    new ResizeObserver(measure).observe(sky);
    measure();
    pick(cur);
    if (!reduced) { const r = nodes[cur].ring; turn[r] = goal[r]; goal[r] = null; }
  }

  /* ---------------- certs: a fan of cards ---------------- */
  {
    const fan = $("#certs"), cards = $$(".cc"), [prev, next] = $$(".cc-nav button");
    const small = matchMedia("(max-width: 760px)");
    let list = cards, cur = 0, x0 = null, from = 0, moved = false;
    const lay = () => {
      const [first, step] = small.matches ? [120, 40] : [190, 112];
      list.forEach((el, k) => {
        const d = k - cur, a = Math.abs(d), n = Math.min(a, 6), s = Math.sign(d);
        el.classList.toggle("on", !d);
        el.classList.toggle("far", a > 4);
        el.style.zIndex = 50 - a;
        el.style.transform = d ? `translateX(${s * (first + (n - 1) * step)}px) translateZ(${-90 - n * 70}px) rotateY(${-s * 38}deg)` : "none";
      });
      $("#cert-pos").innerHTML = `${cur + 1} of ${list.length}<span class="sr-only">: ${list[cur].querySelector("h3").innerHTML}</span>`;
      prev.disabled = !cur;
      next.disabled = cur === list.length - 1;
    };
    const go = (k) => {
      k = Math.max(0, Math.min(list.length - 1, k));
      if (k !== cur) { cur = k; lay(); }
    };
    const show = (g) => {
      cards.forEach((c) => (c.hidden = g !== "All" && c.dataset.g !== g));
      list = cards.filter((c) => !c.hidden);
      cur = Math.min(4, Math.floor(list.length / 2));
      lay();
    };
    const topics = [...new Set(cards.map((c) => c.dataset.g))];
    $("#cert-filters").innerHTML = ["All", ...topics]
      .map((g, i) => `<button class="chip tp${i ? (i - 1) % 5 : 0}" aria-pressed="${!i}" data-g="${esc(g)}">${esc(g)}<sup>${i ? cards.filter((c) => c.dataset.g === g).length : cards.length}</sup></button>`)
      .join("");
    $("#cert-filters").addEventListener("click", (e) => {
      const b = e.target.closest(".chip");
      if (!b) return;
      $$("#cert-filters .chip").forEach((c) => c.setAttribute("aria-pressed", c === b));
      show(b.dataset.g);
    });
    prev.addEventListener("click", () => go(cur - 1));
    next.addEventListener("click", () => go(cur + 1));
    fan.addEventListener("click", (e) => { const c = e.target.closest(".cc"); if (c && !moved) go(list.indexOf(c)); });
    fan.addEventListener("keydown", (e) => {
      const to = { ArrowRight: cur + 1, ArrowLeft: cur - 1, Home: 0, End: list.length - 1 }[e.key];
      if (to !== undefined) { e.preventDefault(); go(to); }
    });
    fan.addEventListener("pointerdown", (e) => { if (e.button) return; x0 = e.clientX; from = cur; moved = false; });
    addEventListener("pointermove", (e) => {
      if (x0 === null) return;
      const d = e.clientX - x0;
      if (Math.abs(d) > 8) moved = true;
      if (moved) go(from - Math.round(d / 90));
    });
    const drop = () => (x0 = null);
    addEventListener("pointerup", drop); addEventListener("pointercancel", drop);
    small.addEventListener("change", lay);
    show("All");
  }

  /* ---------------- render: contact ---------------- */
  $("#copy-mail").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(P.email);
      toast("Email copied, talk soon");
    } catch {
      location.href = "mailto:" + P.email;
    }
  });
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
    e.preventDefault();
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
  let clockT = 0;
  new IntersectionObserver((es) => { clearInterval(clockT); if (es[0].isIntersecting) { tick(); clockT = setInterval(tick, 1000); } }).observe($("#term"));

  /* ---------------- endless animations rest while they are off screen ---------------- */
  const sleepers = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("asleep", !e.isIntersecting)), { rootMargin: "200px 0px" });
  $$(".marquee, .pcard, .roleline").forEach((el) => sleepers.observe(el));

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
  const initScene = () => {
    if (reduced) return;
    try {
      scene = window.HeroScene(canvas, { small: innerWidth < 800 });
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
    // the laptop screen is drawn with the mono font, so that comes first
    const assets = Promise.all([load("assets/laptop.webp").catch(() => {}), document.fonts ? document.fonts.load('600 31px "Martian Mono"').catch(() => {}) : null].map((p) => Promise.resolve(p).then(() => loaded++)));
    const ready = assets.then(initScene).catch(() => {});
    // the intro is used as loading time: fonts, the first images and one full layout all happen behind it
    const timeout = (ms) => new Promise((r) => setTimeout(r, ms));
    const firstImages = ["assets/profile-card.webp", ...$$(".card .shot img").slice(0, 3).map((i) => i.getAttribute("src"))];
    const warm = Promise.race([
      Promise.all([
        document.fonts ? document.fonts.ready : null,
        ...firstImages.map((src) => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); }),
      ]),
      timeout(5000),
    ]).then(() => { void document.body.offsetHeight; });
    let warmed = false;
    warm.then(() => (warmed = true));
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
          const time = clamp((t - t0) / 1700), cap = (loaded === 2 && warmed) || t - t0 > 6000 ? 1 : 0.9;
          const p = skip ? 1 : Math.min(cap, 1 - Math.pow(1 - time, 2));
          if (p >= 1) { $("#boot-pct").textContent = 100; $("#boot-fill").classList.add("full"); }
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
