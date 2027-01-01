// The moving pictures of the README: `npm run motion [name]`. Nothing is
// filmed: the page's clock stands still and is put forward one frame at a time,
// so every frame is there and every run is the same.
//   .gif    solid things on nothing at all (a GIF's edge is there or not, so it
//           is drawn large and shown small)
//   .webp   glass, which needs something behind it: a scene with round corners
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { ROOT, open } from "./browser.mjs";

const OUT = path.join(ROOT, "docs/motion/");
fs.mkdirSync(OUT, { recursive: true });

// The clock. Animations are stopped as soon as they are there and set by hand.
const CLOCK = () => {
  let now = 0;
  let id = 1;
  const [frames, waits, born] = [new Map(), new Map(), new WeakMap()];
  performance.now = () => now;
  window.requestAnimationFrame = (f) => (frames.set(id, f), id++);
  window.cancelAnimationFrame = (n) => frames.delete(n);
  window.setTimeout = (f, ms = 0, ...a) => (waits.set(id, [now + ms, f, a]), id++);
  window.clearTimeout = (n) => waits.delete(n);
  Object.defineProperty(Event.prototype, "timeStamp", { get: () => now });
  const hold = () => {
    for (const a of document.getAnimations()) {
      if (!born.has(a)) (born.set(a, now), a.pause());
      const t = now - born.get(a);
      if (t >= a.effect.getComputedTiming().endTime) a.finish();
      else a.currentTime = t;
    }
  };
  window.__to = async (t) => {
    now = t;
    for (const [n, [at, f, a]] of [...waits].sort((p, q) => p[1][0] - q[1][0])) if (at <= now) (waits.delete(n), f(...a));
    const due = [...frames.values()];
    frames.clear();
    due.forEach((f) => f(now));
    hold();
    await null;
    hold();
  };
};

const page = (css, body, more = "") => `<!doctype html><html lang="en" data-theme="light"><meta charset="utf-8"><link rel="stylesheet" href="/liquid-glass.css"><link rel="stylesheet" href="/liquid-glass-icons.css"><link rel="stylesheet" href="/showcase/showcase.css"><script src="/liquid-glass.js"></script><script src="/liquid-glass-icons.js"></script><style>html, body { margin: 0; background: none !important; } body::before, body::after { display: none !important; } body { display: grid; place-items: center; width: 100vw; height: 100vh; overflow: hidden; } .scene { box-sizing: border-box; width: 100vw; height: 100vh; border-radius: 32px; display: flex; align-items: center; justify-content: center; gap: 16px; position: relative; overflow: hidden; } ${css}</style><body>${body}${more}</body></html>`;
const bead = (icon, hue) => `<i class="lg-bead" data-icon="${icon}"${hue ? ` data-hue="${hue}"` : ""}></i>`;
const $ = (s) => `document.querySelector(${JSON.stringify(s)})`;
const at = (s) => (pg) => pg.$eval(s, (e) => { const r = e.getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; });
// What the hand does: [ms, (page) => …]
const point = (t, s) => [t, async (pg) => pg.mouse.move(...(await at(s)(pg)))];
const down = (t, s) => [t, async (pg) => (await pg.mouse.move(...(await at(s)(pg))), pg.mouse.down())];
const up = (t) => [t, (pg) => pg.mouse.up()];
const away = (t) => [t, (pg) => pg.mouse.move(1, 1)];
const run = (t, js) => [t, (pg) => pg.evaluate(js)];
const press = (t, s, hold = 130) => [down(t, s), up(t + hold)];
const ease = (x) => x * x * (3 - 2 * x);
const pull = (from, to, a, b, n = Math.round((to - from) / 30)) => Array.from({ length: n + 1 }, (_, i) => [from + i * 30, (pg) => { const k = ease(i / n); return pg.mouse.move(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k); }]);

const SHOW = ["copy", "download", "trash", "star", "heart", "bell", "mail", "edit", "palette", "layers", "camera", "gallery", "mic", "sound", "clipboard", "folder", "visible", "lock", "settings", "sparkle", "timer"];
const DOCK = [["camera", "Capture"], ["gallery", "Gallery"], ["clipboard", "Clipboard"], ["film", "Media"], ["settings", "Settings"]];

const CLIPS = {
  // Three rows of icons, a wave running through them
  icons: {
    w: 560, h: 236, ms: 3000, scale: 1.6, step: 50,
    html: page("main { display: grid; grid-template-columns: repeat(7, 60px); gap: 16px 18px; --bead: 60px; } .lg-bead { box-shadow: var(--lg-bead-edge) !important; }", `<main>${SHOW.map((n) => bead(n)).join("")}</main>`),
    hand: SHOW.map((_, i) => run(120 + (i % 7) * 190 + Math.floor(i / 7) * 120, `LiquidGlassIcons.play(document.querySelectorAll("main > .lg-bead")[${i}], 1100)`)),
  },
  // Two drops, pulled until the glass between them tears
  drops: {
    w: 560, h: 200, ms: 3000,
    html: page(".pull > svg { position: absolute; inset: 0; width: 100%; height: 100%; } .pull > .drop { position: absolute; border-radius: 50%; } .pull { position: relative; width: 560px; height: 200px; min-height: 0; padding: 0; background: none; --scene: none; overflow: visible; } .pull > .drop { --bead: 112px !important; top: 44px !important; } .pull > .drop:nth-of-type(1) { left: 163px !important; } .pull > .drop:nth-of-type(2) { left: 285px !important; }",
      `<div class="stage pull" id="pull"><svg><defs><linearGradient id="g" gradientUnits="userSpaceOnUse"><stop stop-color="#8e6bf4"/><stop offset="1" stop-color="#ef5a9a"/></linearGradient></defs><path fill="url(#g)"/></svg><div class="drop" data-hue="violet">${bead("sparkle")}</div><div class="drop" data-hue="pink">${bead("heart", "pink")}</div></div>`,
      `<script>{ const f = document.querySelector("#pull"), [a, b] = f.querySelectorAll(".drop"), p = f.querySelector("path"), g = f.querySelector("linearGradient"); let was = null;
        const at = (e) => { const t = (e.style.translate || "0px 0px").split(" ").map(parseFloat); return { x: e.offsetLeft + 56 + t[0], y: e.offsetTop + 56 + (t[1] || 0), r: 55 }; };
        const draw = () => { const [u, v] = [at(a), at(b)], d = LiquidGlass.neck(u, v, {}); p.setAttribute("d", d); for (const [k, n] of Object.entries({ x1: u.x, y1: u.y, x2: v.x, y2: v.y })) g.setAttribute(k, n);
          if (was !== null && was !== !!d) for (const e of [a, b]) LiquidGlass.wobble(e.firstElementChild, { x: d ? 0.09 : -0.09, duration: 760 }); was = !!d; };
        for (const e of [a, b]) LiquidGlass.drag(e, { onmove: draw, give: 0.6 }); draw(); }</script>`),
    hand: [[150, async (pg) => (await pg.mouse.move(341, 100), pg.mouse.down())], ...pull(180, 960, [341, 100], [470, 100]), ...pull(1500, 2130, [470, 100], [341, 100]), up(2190)],
  },
  // The jelly in everything that is pressed
  controls: {
    w: 560, h: 96, ms: 3000,
    html: page("main { display: flex; align-items: center; gap: 30px; } .lg-switch { scale: 1.3; margin: 0 8px; } .lg-gem { scale: 1.25; margin: 0 4px; } .set { display: flex; gap: 12px; } .lg-dots { scale: 1.5; } .lg-switch[aria-checked=false] { background: #aab2c8 !important; }",
      `<main><button class="lg-switch" role="switch" aria-checked="false" aria-label="a" data-hue="blue"></button><button class="lg-switch" role="switch" aria-checked="true" aria-label="b" data-hue="green"></button><span class="set" data-choose role="radiogroup">${["#e63844", "#ff9a3d", "#1fb96b", "#2f6ff2"].map((h, i) => `<button class="lg-gem" role="radio" aria-checked="${i === 0}" style="--gem: ${h}" aria-label="${h}"></button>`).join("")}</span><span class="lg-dots" data-hue="iris"><i></i><i></i><i></i></span></main>`),
    hand: [...press(200, ".lg-switch", 220), ...press(560, ".lg-gem:nth-child(3)"), ...press(1000, ".lg-switch:nth-of-type(2)", 220), ...press(1300, ".lg-gem:nth-child(4)"), ...press(1700, ".lg-switch", 220), ...press(2000, ".lg-gem:nth-child(1)"), ...press(2300, ".lg-switch:nth-of-type(2)", 220), away(2600)],
  },
  // Glass: the dock
  dock: {
    w: 640, h: 200, ms: 4200, glass: true,
    html: page("", `<div class="scene stage" data-scene="lagoon"><div class="lg-dock" role="tablist">${DOCK.map(([i, n], k) => `<button role="tab" aria-selected="${k === 0}" aria-label="${n}"><i class="lg-bead" data-icon="${i}"></i><span>${n}</span></button>`).join("")}</div></div>`),
    hand: [["Clipboard", 300], ["Settings", 1150], ["Gallery", 2000], ["Capture", 2900]].flatMap(([n, t]) => press(t, `[aria-label=${n}]`, 110)).concat([away(3500)]),
  },
  // Glass: keys
  keys: {
    w: 640, h: 200, ms: 3000, glass: true,
    html: page(".lg-main { --lg-key: 54px; }", `<div class="scene stage" data-scene="violet"><button class="lg-main is-large" id="a" data-hue="iris"><i class="lg-lens" data-icon="copy"></i><span>Copy</span></button><button class="lg-main is-large" id="b" data-hue="green"><i class="lg-lens" data-icon="check"></i><span>Keep</span></button><button class="lg-main is-large" id="c" data-hue="red"><i class="lg-lens" data-icon="trash"></i><span>Delete</span></button></div>`),
    hand: [point(100, "#a"), ...press(350, "#a", 330), point(1000, "#b"), ...press(1150, "#b", 330), point(1750, "#c"), ...press(1900, "#c", 330), away(2500)],
  },
  // Glass: a clear drop carried over the letters, which bend in it
  lens: {
    w: 800, h: 320, ms: 3600, glass: true,
    html: page(".scene h1 { position: absolute; inset: 50% auto auto 50%; translate: -50% -54%; margin: 0; color: #fff; font: 750 230px/0.9 var(--lg-font); letter-spacing: -0.06em; white-space: nowrap; } #orb { position: absolute; top: 60px; left: 46px; width: 200px; }",
      `<div class="scene stage" data-scene="dunes"><h1>Liquid</h1><div class="lg-orb" id="orb"></div></div>`, `<script>LiquidGlass.refract(document.querySelector("#orb"), { bend: 29, rim: 72, zoom: 0.24, split: 0.03, after: "blur(0.5px) saturate(1.25) brightness(1.03)" }); LiquidGlass.drag(document.querySelector("#orb"), { give: 0.7 })</script>`),
    hand: [[100, async (pg) => (await pg.mouse.move(146, 160), pg.mouse.down())], ...pull(130, 1500, [146, 160], [640, 168]), ...pull(1900, 3100, [640, 168], [146, 160]), up(3130), away(3200)],
  },
  // The app of the showcase, used
  app: {
    w: 1100, h: 800, ms: 8200, step: 50, scale: 1, glass: true, out: 1000, take: ".app",
    hand: [...press(250, "#kinds [value=evening]"), ...press(1050, "#kinds [value=all]"), ...press(1900, "[data-id=dunes] [data-do=wall]"), ...press(2800, "#app-dock [value=draw]"), ...press(5100, "#app-dock [value=look]"), ...press(5750, "[data-look=dark]"), ...press(6500, "#app-dock [value=gallery]"), ...press(7200, "[data-id=lagoon] [data-do=wall]")],
  },
};

const only = process.argv.slice(2);
for (const [name, c] of Object.entries(CLIPS)) {
  if (only.length && !only.includes(name)) continue;
  const scale = c.scale || (c.glass ? 2 : 1.8);
  const step = c.step || (c.glass ? 33 : 40);
  const { page: pg, url, wrong, close } = await open({ width: c.w, height: c.h, scale, before: `(${CLOCK})()`, clips: { clip: c.html || "" }, theme: "light" });
  await pg.goto(c.html ? `${url}clip` : url, { waitUntil: "load" });
  await pg.evaluate(() => document.fonts.ready.then(() => 0));
  for (let i = 0; i < 4; i++) await pg.evaluate("__to(0)");
  let box = null;
  if (c.take) {
    await pg.addStyleTag({ content: "html { background: none !important; scroll-behavior: auto !important; } .sky, .top { display: none !important; }" });
    for (let i = 0; i < 30; i++) await pg.evaluate(`__to(${i * 100 - 3000})`);
    box = await pg.$eval(c.take, async (e) => {
      e.querySelectorAll("img").forEach((i) => (i.loading = "eager"));
      e.scrollIntoView({ block: "center", behavior: "instant" });
      await Promise.all([...e.querySelectorAll("img")].map((i) => i.decode()));
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y + scrollY, width: r.width, height: r.height };
    });
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "lg-"));
  const hand = [...c.hand].sort((a, b) => a[0] - b[0]);
  const all = Math.round(c.ms / step);
  for (let i = 0; i < all; i++) {
    while (hand.length && hand[0][0] <= i * step) await hand.shift()[1](pg);
    await pg.evaluate(`__to(${i * step})`);
    await pg.screenshot({ path: path.join(dir, `${String(i).padStart(4, "0")}.png`), omitBackground: true, ...(box && { clip: box }) });
  }
  await close();
  if (wrong.length) console.log(name, wrong);
  const file = OUT + name + (c.glass ? ".webp" : ".gif");
  const from = ["-v", "error", "-y", "-framerate", String(1000 / step), "-i", path.join(dir, "%04d.png")];
  if (c.glass) execFileSync("ffmpeg", [...from, "-vf", `scale=${c.out || c.w * 1.5}:-1:flags=lanczos`, "-c:v", "libwebp_anim", "-quality", "82", "-compression_level", "6", "-loop", "0", file]);
  else execFileSync("ffmpeg", [...from, "-vf", "split[a][b];[a]palettegen=max_colors=255:reserve_transparent=1:stats_mode=full[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:alpha_threshold=128:diff_mode=rectangle", "-loop", "0", file]);
  if (process.env.KEEP) fs.cpSync(dir, path.join(process.env.KEEP, name), { recursive: true });
  fs.rmSync(dir, { recursive: true });
  console.log(path.basename(file).padEnd(16), all, "frames", `${Math.round(fs.statSync(file).size / 1024)} KB`);
}
