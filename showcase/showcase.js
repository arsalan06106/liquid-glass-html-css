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

// ── What lies behind ──
const SCENES = { lagoon: "Lagoon", dunes: "Dunes", violet: "Violet", train: "Train", dawn: "Dawn", pines: "Pines", aurora: "Aurora" };
const scenes = $(".scenes");
scenes.innerHTML = Object.entries(SCENES).map(([id, name], i) => `<button class="lg-gem" type="button" role="radio" aria-checked="${!i}" tabindex="${i ? -1 : 0}" value="${id}" aria-label="${name}" data-tip="${name}" style="--gem-paint: url(showcase/scenes/${id}.webp)"></button>`).join("");
scenes.addEventListener("lg-change", (e) => {
  const old = $(".hero-scene");
  const next = old.cloneNode();
  next.dataset.scene = e.detail.value;
  old.after(next);
  // The new picture is there before the old one goes
  const show = () => next.animate({ opacity: [0, 1] }, { duration: 420, easing: "ease-in-out" }).finished.finally(() => old.remove());
  const img = new Image();
  next.style.opacity = 0;
  img.onload = img.onerror = () => ((next.style.opacity = ""), show());
  img.src = `showcase/scenes/${e.detail.value}.webp`;
});
LG.drag($("#bar"), { within: $(".hero") });

// ── Glass, taken apart ──
const slab = $("#slab");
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
  for (const [name, value] of css) slab.style.setProperty(name, value);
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

// ── Two drops ──
{
  const field = $("#pull");
  const [a, b] = $$(".drop", field);
  const path = $("path", field);
  const paint = $("linearGradient", field);
  let joined = null;
  const at = (el) => {
    const t = (el.style.translate || "0px 0px").split(" ").map(parseFloat);
    return { x: el.offsetLeft + el.offsetWidth / 2 + t[0], y: el.offsetTop + el.offsetHeight / 2 + (t[1] || 0), r: el.offsetWidth / 2 - 1 };
  };
  const draw = () => {
    const [p, q] = [at(a), at(b)];
    const d = LG.neck(p, q);
    path.setAttribute("d", d);
    for (const [k, v] of Object.entries({ x1: p.x, y1: p.y, x2: q.x, y2: q.y })) paint.setAttribute(k, v);
    if (joined !== null && joined !== !!d) {
      // It tears, or it takes: both of them feel it
      const flat = Math.abs(q.x - p.x) > Math.abs(q.y - p.y) ? 0.09 : -0.07;
      for (const el of [a, b]) LG.wobble(el.firstElementChild, { x: d ? flat : -flat, duration: 760 });
    }
    joined = !!d;
  };
  for (const el of [a, b]) LG.drag(el, { within: field, onmove: draw, give: 0.6 });
  new ResizeObserver(draw).observe(field);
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
  const hues = { sky: "visible", azure: "person", blue: "share", iris: "copy", indigo: "chat", violet: "film", pink: "edit", red: "trash", orange: "camera", amber: "bulb", gold: "star", green: "check", teal: "convert", slate: "settings" };
  $("#hues").innerHTML = Object.entries(hues).map(([h, n]) => `<i class="lg-bead" data-hue="${h}" data-icon="${n}" data-lively></i>`).join("");
  for (const s of $$("[data-verdict]")) {
    const yes = s.dataset.verdict === "yes";
    s.insertAdjacentHTML("beforeend", `<i class="lg-bead verdict" data-hue="${yes ? "green" : "red"}" data-icon="${yes ? "check" : "close"}" aria-label="${yes ? "Like this" : "Not like this"}" role="img"></i>`);
  }
  requestAnimationFrame(() => requestAnimationFrame(() => LG.melt($("#hues"))));
  new ResizeObserver(() => LG.melt($("#hues"))).observe($("#hues"));
});
