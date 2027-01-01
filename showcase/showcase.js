/* The page round the kit. Runs before LiquidGlass wires the page, so what the
   copy keys hand out is the markup as it was written. */
const $ = (s, root = document) => root.querySelector(s);
const $$ = (s, root = document) => [...root.querySelectorAll(s)];
const LG = window.LiquidGlass;

// ── Copying ──
const say = (title) => LG.toast({ icon: "check", hue: "green", title, stay: 2600 });
async function copy(text, title) {
  try {
    await navigator.clipboard.writeText(text);
    say(title);
  } catch {
    LG.toast({ icon: "alert", hue: "red", title: "The browser did not allow copying", text: "Select the text instead" });
  }
}
const dedent = (html) => {
  const lines = html.replace(/^\n+|\s+$/g, "").split("\n");
  const by = Math.min(...lines.filter((l) => l.trim()).map((l) => /^ */.exec(l)[0].length));
  return lines.map((l) => l.slice(by)).join("\n");
};
for (const stage of $$("[data-take]")) {
  const html = dedent(stage.innerHTML);
  const cap = stage.nextElementSibling;
  const name = $("b", cap).textContent;
  cap.insertAdjacentHTML("beforeend", `<button class="lg-key is-round" type="button" aria-label="Copy the HTML: ${name}" data-tip="Copy the HTML"><i class="lg-bead" data-icon="copy"></i></button>`);
  cap.lastElementChild.onclick = () => copy(html, `${name} copied`);
}
document.addEventListener("click", (e) => {
  const key = e.target.closest("[data-copy]");
  if (key) copy($(key.dataset.copy).textContent, "Copied");
});

// ── Theme ──
const root = document.documentElement;
const dark = () => (root.dataset.theme || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")) === "dark";
const sign = () => ($("#theme > i").dataset.icon = dark() ? "sun" : "moon");
$("#theme").onclick = () => {
  root.dataset.theme = dark() ? "light" : "dark";
  try { localStorage.setItem("lg-theme", root.dataset.theme); } catch {}
  delete $("#theme > i").dataset.hue;
  sign();
  lab();
};
sign();

// ── Where you are ──
const dock = $(".top .lg-dock");
const links = $$("a", dock);
// Where there is room every place says its name (on a phone only the one you are at)
const roomy = matchMedia("(min-width: 900px)");
const names = () => dock.classList.toggle("is-named", roomy.matches);
roomy.addEventListener("change", names);
names();
const seen = new Map();
const spy = new IntersectionObserver((list) => {
  for (const e of list) seen.set(e.target.id, e.isIntersecting);
  const now = links.find((a) => seen.get(a.hash.slice(1)));
  for (const a of links) a.setAttribute("aria-current", String(a === now));
  LG.glide(dock, now || null);
}, { rootMargin: "-45% 0px -54% 0px" });
$$("main > section").forEach((s) => spy.observe(s));
new IntersectionObserver(([e]) => $(".top").classList.toggle("is-over", !e.isIntersecting), { rootMargin: "-90px 0px 0px" }).observe($(".hero"));
matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => (sign(), lab()));

// ── What lies behind ──
const SCENES = { lagoon: "Lagoon", dunes: "Dunes", violet: "Violet", train: "Train", dawn: "Dawn", pines: "Pines", viaduct: "Viaduct", aurora: "Aurora" };
const gems = Object.entries(SCENES).map(([id, name], i) => `<button class="lg-gem" type="button" role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" value="${id}" aria-label="${name}" data-tip="${name}" style="--gem-paint: url(showcase/scenes/${id}.webp)"></button>`).join("");
const pickers = $$(".scenes, .walls");
for (const row of pickers) {
  row.innerHTML = gems;
  row.addEventListener("lg-change", (e) => (e.stopPropagation(), setScene(e.detail.value)));
}
let scene = "lagoon";
/** One scene for the whole page: the head, the app, the pool, and the ground under all of it. */
async function setScene(id) {
  if (id === scene) return;
  scene = id;
  for (const row of pickers) for (const g of row.children) (g.ariaChecked = String(g.value === id)), (g.tabIndex = g.value === id ? 0 : -1);
  const img = new Image();
  img.src = `showcase/scenes/${id}.webp`;
  await img.decode().catch(() => {});
  if (scene !== id) return;
  const sky = $(".sky");
  sky.insertAdjacentHTML("beforeend", `<i data-scene="${id}"></i>`);
  const [old, next] = [sky.firstElementChild, sky.lastElementChild];
  next.animate({ opacity: [0, 1] }, { duration: 500, easing: "ease-in-out" }).finished.finally(() => old.remove());
  // The old wall lies over the new one and goes
  for (const wall of $$("[data-wall]")) {
    const r = wall.getBoundingClientRect();
    if (r.bottom < 0 || r.top > innerHeight) continue;
    const ghost = document.createElement("i");
    ghost.style.cssText = `position:absolute;z-index:-1;inset:0;border-radius:inherit;background:${getComputedStyle(wall).backgroundImage} ${getComputedStyle(wall).backgroundPosition} / cover`;
    wall.prepend(ghost);
    wall.style.isolation = "isolate";
    ghost.animate({ opacity: [1, 0] }, { duration: 500, easing: "ease-in-out", fill: "forwards" }).finished.finally(() => ghost.remove());
  }
  root.style.setProperty("--wall", `url("${img.src}")`);
}

// ── The drop over the letters ──
{
  const orb = $("#orb");
  // At every width it lies on the last letter
  const words = document.createTreeWalker($(".hero h1"), NodeFilter.SHOW_TEXT);
  let last = null;
  while (words.nextNode()) if (words.currentNode.data.trim()) last = words.currentNode;
  const settle = () => {
    const at = last.data.trimEnd().length;
    const letter = new Range();
    letter.setStart(last, at - 1);
    letter.setEnd(last, at);
    const [l, hero, d] = [letter.getBoundingClientRect(), $(".hero").getBoundingClientRect(), orb.offsetWidth];
    orb.style.left = `${l.right - hero.left - d * 0.58}px`;
    orb.style.top = `${l.top - hero.top + l.height * 0.56 - d * 0.5}px`;
  };
  settle();
  document.fonts.ready.then(settle);
  new ResizeObserver(settle).observe($(".hero"));
  const wide = orb.offsetWidth;
  LG.refract(orb, { bend: wide * 0.145, rim: wide * 0.36, zoom: 0.24, split: 0.03, after: "blur(0.5px) saturate(1.25) brightness(1.03)" });
  LG.drag(orb, { within: $(".hero"), give: 0.7 });
  // It falls onto them once, lands soft, and is still
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
    orb.animate({ translate: ["0 -90vh", "0 0"] }, { duration: 620, easing: "cubic-bezier(0.5, 0, 0.9, 0.6)", delay: 250, fill: "backwards" }).finished.then(() => LG.wobble(orb, { x: 0.13, duration: 1100 }), () => {});
  }
}

// ── Glass, taken apart ──
const slab = $("#slab");
let bent = null;
$("#bend-layer").hidden = $("#bends").hidden = !LG.canBend();
function lab(e) {
  const on = Object.fromEntries($$("[data-layer]", slab).map((s) => [s.dataset.layer, s.ariaChecked === "true"]));
  const [blur, dense] = [$("#blur").value, $("#dense").value];
  for (const d of $$(".dial", slab)) $("output", d).textContent = $("input", d).value;
  const tone = dark() ? "30 32 42" : "255 255 255";
  const light = dark() ? " brightness(0.7)" : "";
  const css = [
    ["background", [on.wash && "var(--lg-wash)", `rgb(${tone} / ${on.body ? (dense / 100).toFixed(2) : 0})`].filter(Boolean).join(", ")],
    ["backdrop-filter", on.frost ? `blur(${blur}px) saturate(200%)${light}` : "none"],
    ["box-shadow", [on.rim && "var(--lg-rim)", on.lift && "var(--lg-lift)"].filter(Boolean).join(", ") || "none"],
  ];
  if (e?.target.dataset?.layer === "bend" && on.bend && +blur > 8) return ($("#blur").value = 3), $("#blur").dispatchEvent(new Event("input", { bubbles: true }));
  bent?.stop();
  bent = null;
  for (const [name, value] of css) slab.style.setProperty(name, value);
  if (on.bend) bent = LG.refract(slab, { bend: 40, rim: 52, after: on.frost ? `blur(${blur}px) saturate(200%)${light}` : "saturate(1.2)" });
  const t = getComputedStyle(slab);
  const real = (v) => v.replace(/var\((--lg-\w+)\)/g, (_, x) => t.getPropertyValue(x).trim());
  // One layer a line, split at the commas that are in no bracket
  const layers = (v) => v.split(/,\s*(?![^()]*(?:\([^()]*\)[^()]*)*\))/).join(",\n    ");
  $("#lab-css").textContent = `.glass {\n${css.map(([n, v]) => (v.includes("--lg") ? `  ${n}:\n    ${layers(real(v))};` : `  ${n}: ${v};`)).join("\n")}\n}`;
}
slab.addEventListener("lg-change", lab);
slab.addEventListener("input", lab);
lab();

// ── A message ──
const MESSAGES = [
  { icon: "check", hue: "green", title: "Copied to Clipboard", text: "1,728 × 1,080", actions: [{ icon: "download", label: "Save" }, { icon: "edit", label: "Edit" }] },
  { icon: "star", title: "Added to Favourites" },
  { icon: "alert", hue: "red", title: "No room left", text: "Delete a few to go on", actions: [{ icon: "trash", label: "Clean up" }] },
];
let nth = 0;
$("#toast").onclick = () => LG.toast(MESSAGES[nth++ % MESSAGES.length]);

// ── The pool ──
// Each drop hangs on a soft spring at its place. They push each other, and
// wherever two come near, the liquid between them joins.
{
  const pool = $("#pool");
  const svg = $("svg", pool);
  const HOME = [[-0.2, -0.06], [0.0, -0.17], [0.19, -0.12], [0.235, 0.15], [0.03, 0.21], [-0.02, 0.06]];
  const drops = $$(".drop", pool).map((el, i) => ({ el, i, x: 0, y: 0, vx: 0, vy: 0, a: 0, va: 0, hue: ["--hue-a", "--hue-b"].map((v) => getComputedStyle(el).getPropertyValue(v)) }));
  const pairs = drops.flatMap((a, i) => drops.slice(i + 1).map((b) => ({ a, b, joined: null })));
  svg.innerHTML = pairs.map(({ a, b }, i) => `<linearGradient id="pool-${i}" gradientUnits="userSpaceOnUse"><stop offset=".25" stop-color="color-mix(in oklab, ${a.hue[1]} 66%, ${a.hue[0]})"/><stop offset=".75" stop-color="color-mix(in oklab, ${b.hue[1]} 66%, ${b.hue[0]})"/></linearGradient><path fill="url(#pool-${i})"/>`).join("");
  pairs.forEach((p, i) => ([p.paint, p.path] = [svg.children[i * 2], svg.children[i * 2 + 1]]));
  let [W, H, k, held, frame, then] = [0, 0, 1, null, 0, 0];
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const measure = () => {
    [W, H] = [pool.clientWidth, pool.clientHeight];
    k = Math.max(0.6, Math.min(1, W / 900, H / 520));
    for (const d of drops) {
      d.r = (parseFloat(d.el.style.getPropertyValue("--bead") || 100) / 2) * (d.size ??= 1) * k;
      d.el.style.width = d.el.style.height = `${d.r * 2}px`;
      d.el.firstElementChild.style.setProperty("--bead", `${d.r * 2}px`);
      [d.hx, d.hy] = [W / 2 + HOME[d.i][0] * Math.min(W * 1.15, 1000 * k * 1.1), H / 2 + HOME[d.i][1] * Math.min(H * 1.25, 640)];
      if (!frame) [d.x, d.y] = [d.hx, d.hy];
    }
    draw();
    wake();
  };
  const draw = () => {
    for (const d of drops) {
      const speed = Math.hypot(d.vx, d.vy);
      const s = Math.min(0.2, speed / 9000);
      const [c, q] = speed > 1 ? [(d.vx * d.vx - d.vy * d.vy) / speed ** 2, (2 * d.vx * d.vy) / speed ** 2] : [1, 0];
      // Long along its way and thin across it, plus the swing of the last knock
      d.el.style.transform = `translate(${d.x - d.r}px, ${d.y - d.r}px) matrix(${1 + s * c + d.a}, ${s * q}, ${s * q}, ${1 - s * c - d.a}, 0, 0)`;
    }
    for (const p of pairs) {
      const way = LG.neck({ x: p.a.x, y: p.a.y, r: p.a.r - 1 }, { x: p.b.x, y: p.b.y, r: p.b.r - 1 });
      p.path.setAttribute("d", way);
      for (const [n, v] of Object.entries({ x1: p.a.x, y1: p.a.y, x2: p.b.x, y2: p.b.y })) p.paint.setAttribute(n, v);
      // It tears, or it takes: both of them feel it
      if (p.joined !== null && p.joined !== !!way && !calm) for (const d of [p.a, p.b]) d.va += (way ? 1.5 : -1.5) * (Math.abs(p.a.x - p.b.x) > Math.abs(p.a.y - p.b.y) ? 1 : -1);
      p.joined = !!way;
    }
  };
  const step = (now) => {
    const dt = Math.min(0.025, (now - then) / 1000 || 0.016);
    then = now;
    let move = 0;
    for (const d of drops) {
      if (held?.d === d) {
        const [x, y] = [Math.max(d.r, Math.min(W - d.r, held.x)), Math.max(d.r, Math.min(H - d.r, held.y))];
        [d.vx, d.vy] = [(x - d.x) * 18, (y - d.y) * 18];
      } else {
        d.vx += ((d.hx - d.x) * 42 - d.vx * 5.2) * dt;
        d.vy += ((d.hy - d.y) * 42 - d.vy * 5.2) * dt;
      }
      for (const o of drops) {
        if (o === d) continue;
        const [dx, dy] = [d.x - o.x, d.y - o.y];
        const far = Math.hypot(dx, dy) || 1;
        const near = (d.r + o.r) * 0.98 - far;
        if (near > 0 && held?.d !== d) (d.vx += (dx / far) * near * 190 * dt), (d.vy += (dy / far) * near * 190 * dt);
      }
      d.va += (-d.a * 320 - d.va * 9) * dt;
      d.a += d.va * dt;
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      if (d.x < d.r || d.x > W - d.r) (d.vx *= -0.6), (d.x = Math.max(d.r, Math.min(W - d.r, d.x)));
      if (d.y < d.r || d.y > H - d.r) (d.vy *= -0.6), (d.y = Math.max(d.r, Math.min(H - d.r, d.y)));
      move += Math.abs(d.vx) + Math.abs(d.vy) + Math.abs(d.va) * 20;
    }
    draw();
    frame = move > 4 || held ? requestAnimationFrame(step) : 0;
  };
  function wake() {
    if (!frame) (then = performance.now()), (frame = requestAnimationFrame(step));
  }
  for (const d of drops) {
    d.el.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      d.el.setPointerCapture(e.pointerId);
      const r = pool.getBoundingClientRect();
      const [ox, oy] = [e.clientX - r.left - d.x, e.clientY - r.top - d.y];
      held = { d, ox, oy, x: d.x, y: d.y };
      d.el.style.zIndex = 1;
      wake();
    });
    d.el.addEventListener("pointermove", (e) => {
      if (held?.d !== d) return;
      const r = pool.getBoundingClientRect();
      [held.x, held.y] = [e.clientX - r.left - held.ox, e.clientY - r.top - held.oy];
    });
    for (const type of ["pointerup", "pointercancel"]) d.el.addEventListener(type, () => held?.d === d && ((held = null), (d.el.style.zIndex = "")));
    d.el.addEventListener("keydown", (e) => {
      const by = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!by) return;
      e.preventDefault();
      (d.vx += by[0] * 900), (d.vy += by[1] * 900);
      wake();
    });
  }
  new ResizeObserver(measure).observe(pool);
}

// ── Springs ──
const springs = $$(".spring");
for (const row of springs) {
  const name = row.dataset.curve;
  const damping = { JELLY: 0.6, JELLY_BIG: 0.7, SPRING: 0.8 }[name];
  const bez = (t) => { // the flow curve, solved for x
    let s = t;
    for (let i = 0; i < 12; i++) { const x = 3 * (1 - s) ** 2 * s * 0.26 + 3 * (1 - s) * s * s * 0.14 + s ** 3; const dx = 3 * (1 - s) ** 2 * 0.26 + 6 * (1 - s) * s * (0.14 - 0.26) + 3 * s * s * (1 - 0.14); s -= (x - t) / (dx || 1); }
    return 3 * (1 - s) ** 2 * s * 0.82 + 3 * (1 - s) * s * s + s ** 3;
  };
  const y = (t) => 100 - 100 * (damping ? LG.springAt(damping, t) : bez(t));
  const svg = $("svg", row);
  svg.dataset.hue = $(".lg-bead", row).dataset.hue;
  svg.innerHTML = `<path class="goal" d="M0 0H200"/><path class="way" d="M${Array.from({ length: 81 }, (_, i) => `${(i * 2.5).toFixed(1)} ${y(i / 80).toFixed(2)}`).join("L")}"/>`;
}
let there = false;
function run() {
  const from = there ? "100%" : "0%";
  there = !there;
  for (const row of springs) {
    const drop = $(".lg-bead", row);
    const left = (v) => `calc(${v} - ${v === "0%" ? 0 : 44}px)`;
    drop.style.left = left(there ? "100%" : "0%");
    drop.animate({ left: [left(from), drop.style.left] }, { duration: 1100, easing: LG.curves[row.dataset.curve] });
    if (row.dataset.curve !== "FLOW") LG.wobble(drop, { x: 0.16, duration: 1100 });
  }
}
$("#run").onclick = run;
const once = new IntersectionObserver(([e]) => e.isIntersecting && (once.disconnect(), setTimeout(run, 250)), { threshold: 0.6 });
once.observe($("#springs"));

// ── Icons ──
document.addEventListener("DOMContentLoaded", () => {
  const I = window.LiquidGlassIcons;
  const set = $("#set");
  const coats = { bead: (n) => `<i class="lg-bead" data-icon="${n}"></i>`, own: (n) => `<i data-icon="${n}"></i>`, ink: (n) => `<i class="is-ink" data-icon="${n}"></i>` };
  let coat = "bead";
  const fill = () => (set.innerHTML = I.names().map((n) => `<button type="button" value="${n}">${coats[coat](n)}${n}</button>`).join(""));
  fill();
  $("#coat").addEventListener("lg-change", (e) => ((coat = e.detail.value), fill()));
  set.addEventListener("click", (e) => {
    const key = e.target.closest("button");
    if (key) copy(coats[coat](key.value), `${key.value} copied`);
  });
  // They swell towards the pointer, and sink back when it is gone
  if (matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) {
    let [at, frame, spots] = [null, 0, null];
    const near = new Map();
    const look = () => (spots ??= [...set.children].map((el) => ({ el, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + 40 })));
    const go = () => {
      let busy = false;
      for (const { el, x, y } of look()) {
        const want = at ? Math.max(0, 1 - Math.hypot(x - at.x, y - at.y) / 190) ** 2 : 0;
        const was = near.get(el) || 0;
        const now = Math.abs(want - was) < 0.002 ? want : was + (want - was) * 0.2;
        if (now === was) continue;
        busy = true;
        near.set(el, now);
        el.style.setProperty("--near", now.toFixed(3));
      }
      frame = busy ? requestAnimationFrame(go) : 0;
    };
    const wake = () => (frame ||= requestAnimationFrame(go));
    set.style.position = "relative";
    set.addEventListener("pointermove", (e) => {
      const r = set.getBoundingClientRect();
      at = { x: e.clientX - r.left, y: e.clientY - r.top };
      wake();
    });
    set.addEventListener("pointerleave", () => ((at = null), wake()));
    new ResizeObserver(() => (spots = null)).observe(set);
    $("#coat").addEventListener("lg-change", () => (spots = null));
  }
  const hues = { sky: "visible", azure: "person", blue: "share", iris: "copy", indigo: "chat", violet: "film", pink: "edit", red: "trash", orange: "camera", amber: "bulb", gold: "star", green: "check", teal: "convert", slate: "settings" };
  $("#hues").innerHTML = Object.entries(hues).map(([h, n]) => `<i class="lg-bead" data-hue="${h}" data-icon="${n}" data-lively></i>`).join("");
  for (const s of $$("[data-verdict]")) {
    const yes = s.dataset.verdict === "yes";
    s.insertAdjacentHTML("beforeend", `<i class="lg-bead verdict" data-hue="${yes ? "green" : "red"}" data-icon="${yes ? "check" : "close"}" aria-label="${yes ? "Like this" : "Not like this"}" role="img"></i>`);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => LG.melt($("#hues"))));
  new ResizeObserver(() => LG.melt($("#hues"))).observe($("#hues"));
});
