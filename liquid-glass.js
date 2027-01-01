/*! Liquid Glass · the jelly. One script, no build, no dependencies.
 *  https://github.com/arsalan06106/liquid-glass-html-css
 *
 *  Put it on the page and everything in liquid-glass.css comes alive: keys give
 *  where they are pressed, the chosen drop glides, switches, ticks, tools and
 *  sliders work, data-tip="…" has a tooltip, data-melt beads melt together.
 *
 *  One soft material, described once. It keeps its volume: pressed flat it gets
 *  wider, pulled along it gets thinner. It never stops dead: it runs a little
 *  past, comes back, and is still.
 *
 *    LiquidGlass.in(el)  .out(el)        a surface comes, and goes
 *    LiquidGlass.dropIn(el) .dropOut(el) a small piece swells out of nothing
 *    LiquidGlass.wobble(el)              something bumped into it
 *    LiquidGlass.glide(row, chosen)      the drop runs to what is chosen
 *    LiquidGlass.softBody(el)            it is carried: .move(x, y, time) .rest()
 *    LiquidGlass.drag(el)                carried by the pointer, with a soft body
 *    LiquidGlass.toast({ … })            a message
 *    LiquidGlass.refract(el)             it bends what lies behind it (Chromium)
 *    LiquidGlass.neck(a, b)              the liquid between two round drops
 *    LiquidGlass.start(root)             wire up a shadow root
 *    LiquidGlass.springCurve(damping)    the spring as a CSS linear() curve
 *
 *  Only scale, translate and opacity are animated, added to what an element's
 *  own rules say. Everything is still with prefers-reduced-motion.
 *
 *  Events: "lg-change" on a row, switch, tick, flip or tool, detail.value.
 */
(() => {
  // ── The spring ──────────────────────────────────────────────────────────

  /** A damped spring from 0 to 1, over the time it takes to settle. */
  function springAt(damping, t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const root = Math.sqrt(1 - damping * damping);
    const w = Math.log(1 / (0.004 * root)) / damping; // settled: no swing above 0.4 %
    return 1 - Math.exp(-damping * w * t) * (Math.cos(w * root * t) + (damping / root) * Math.sin(w * root * t));
  }
  const springCurve = (damping, points = 32) => `linear(${Array.from({ length: points + 1 }, (_, i) => Number(springAt(damping, i / points).toFixed(3))).join(", ")})`;

  const JELLY = springCurve(0.6); // keys, knobs, drops
  const JELLY_BIG = springCurve(0.7); // cards, panels
  const SPRING = springCurve(0.8); // what has to land in place
  const FLOW = "cubic-bezier(0.26, 0.82, 0.14, 1)"; // surfaces that open or fold: never past
  const RISE = "cubic-bezier(0.2, 0.7, 0.3, 1)";
  const FALL = "cubic-bezier(0.5, 0, 0.9, 0.5)";

  const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  function play(el, frames, timing, id = "lg") {
    for (const a of el.getAnimations()) if (a.id === id) a.cancel();
    const anim = el.animate(frames, timing);
    anim.id = id;
    return anim;
  }
  /** Some three pixels whatever its size, so a card gives as visibly as a key. */
  const giveOf = (w, h, px = 3) => ({ x: Math.min(0.12, px / Math.max(16, w)), y: Math.min(0.14, (px * 1.25) / Math.max(16, h)) });
  const swings = (x, y, at = [0.26, 0.5, 0.74]) => [
    { scale: `${1 + x} ${1 + y}`, offset: at[0], easing: "ease-in-out" },
    { scale: `${1 - x * 0.42} ${1 - y * 0.42}`, offset: at[1], easing: "ease-in-out" },
    { scale: `${1 + x * 0.14} ${1 + y * 0.14}`, offset: at[2], easing: "ease-in-out" },
    { scale: "1 1", offset: 1 },
  ];

  // ── Coming and going ────────────────────────────────────────────────────

  const HOLDS_WORDS = 72; // taller than a bar, it opens evenly: words never squash

  function jellyIn(el, { from = "0.72 0.5", shift = "0 0", duration = 620, delay = 0 } = {}) {
    if (calm()) return play(el, { opacity: [0, 1] }, { duration: 140 });
    const [w, h] = [el.offsetWidth || 100, el.offsetHeight || 40];
    if (h > HOLDS_WORDS) {
      return play(el, [
        { opacity: 0, scale: "0.93", translate: shift, easing: RISE },
        { opacity: 1, offset: 0.36 },
        { scale: "1.006", translate: "0 0", offset: 0.62, easing: "ease-in-out" },
        { opacity: 1, scale: "1", translate: "0 0" },
      ], { duration: Math.min(duration, 460), delay, fill: "backwards" });
    }
    const g = giveOf(w, h, 6);
    return play(el, [
      { opacity: 0, scale: from, translate: shift, easing: RISE },
      { opacity: 1, scale: `${1 + g.x} ${1 - g.y * 0.6}`, translate: "0 0", offset: 0.32, easing: "ease-in-out" },
      { scale: `${1 - g.x * 0.5} ${1 + g.y * 0.7}`, offset: 0.55, easing: "ease-in-out" },
      { scale: `${1 + g.x * 0.16} ${1 - g.y * 0.24}`, offset: 0.78, easing: "ease-in-out" },
      { opacity: 1, scale: "1 1", translate: "0 0" },
    ], { duration, delay, fill: "backwards" });
  }
  /** Resolves when it is gone. */
  function jellyOut(el, { to = "0.8 0.5", shift = "0 0", duration = 240 } = {}) {
    const even = el.offsetHeight > HOLDS_WORDS;
    const anim = calm()
      ? play(el, { opacity: [1, 0] }, { duration: 100, fill: "forwards" })
      : play(el, even
        ? [{ opacity: 1, scale: "1", translate: "0 0", easing: "cubic-bezier(0.4, 0, 1, 1)" }, { opacity: 0, scale: "0.95", translate: shift }]
        : [{ opacity: 1, scale: "1 1", translate: "0 0", easing: "ease-out" }, { opacity: 1, scale: "1.015 1.03", translate: "0 0", offset: 0.26, easing: FALL }, { opacity: 0, scale: to, translate: shift }],
      { duration, fill: "forwards" });
    return done(anim, duration);
  }
  // A covered window finishes nothing, so there is a clock beside it.
  const done = (anim, ms) => Promise.race([anim.finished.catch(() => {}), new Promise((r) => setTimeout(r, ms + 260))]);

  /** Out of nothing, at its own place. Never faded: half-faded glass shows the page through sharp. */
  function dropIn(el, { duration = 560, delay = 0, origin } = {}) {
    if (calm()) return null;
    const { x, y } = giveOf(el.offsetWidth || 32, el.offsetHeight || 32, 5);
    return play(el, [
      { scale: "0 0", easing: RISE },
      { scale: `${1 + x} ${1 + y * 0.5}`, offset: 0.36, easing: "ease-in-out" },
      { scale: `${1 - x * 0.7} ${1 + y * 0.7}`, offset: 0.57, easing: "ease-in-out" },
      { scale: `${1 + x * 0.35} ${1 - y * 0.3}`, offset: 0.79, easing: "ease-in-out" },
      { scale: "1 1" },
    ].map((f) => (origin ? { ...f, transformOrigin: origin } : f)), { duration, delay, fill: "backwards" });
  }
  function dropOut(el, { duration = 240, origin } = {}) {
    if (calm()) return Promise.resolve();
    const { x, y } = giveOf(el.offsetWidth || 32, el.offsetHeight || 32, 5);
    return done(play(el, [
      { scale: "1 1", easing: "ease-out" },
      { scale: `${1 + x} ${1 - y * 0.5}`, offset: 0.3, easing: FALL },
      { scale: "0 0" },
    ].map((f) => (origin ? { ...f, transformOrigin: origin } : f)), { duration, fill: "forwards" }), duration);
  }

  /** A bump: positive x stretches it sideways first, and so flattens it. */
  function wobble(el, { x = 0.05, y = -x * 0.8, duration = 620, delay = 0 } = {}) {
    if (calm()) return null;
    return play(el, [{ scale: "1 1", easing: "ease-out" }, ...swings(x, y)], { duration, delay, composite: "add" }, "lg-wobble");
  }

  // ── The drop under what is chosen ───────────────────────────────────────

  const rows = new WeakMap();
  // Registered, so that the cut-out runs along with the drop
  for (const name of ["--cut-x", "--cut-w", "--cut-h"]) {
    try { CSS.registerProperty({ name, syntax: "<length>", inherits: true, initialValue: "0px" }); } catch {}
  }
  function glide(row, active, { still = false } = {}) {
    let it = rows.get(row);
    if (!it) {
      const pill = document.createElement("i");
      pill.className = "lg-pill";
      pill.setAttribute("aria-hidden", "true");
      rows.set(row, (it = { pill }));
      let due;
      const sizes = new ResizeObserver(() => {
        cancelAnimationFrame(due);
        due = requestAnimationFrame(() => place(row, it, true));
      });
      sizes.observe(row);
      for (const key of row.children) sizes.observe(key);
      row.prepend(pill);
      row.classList.add("has-pill");
    }
    if (it.pill.parentNode !== row) row.prepend(it.pill);
    it.active = active;
    place(row, it, still);
  }
  function place(row, it, still) {
    const { pill, active } = it;
    if (!active) { // nowhere at all: the drop goes, and the bar is whole again
      pill.classList.remove("is-ready");
      row.classList.remove("has-cut");
    }
    if (!active?.isConnected || !active.offsetWidth) return;
    // As laid out: a key that is squashed under the finger is no measure.
    const [x, y, w, h] = [active.offsetLeft, active.offsetTop, active.offsetWidth, active.offsetHeight];
    const ready = pill.classList.contains("is-ready");
    if (ready && still && x === it.x && y === it.y && w === it.w) return;
    pill.classList.toggle("is-still", still || !ready);
    // Taller than its bar, and over the end of it where it stands at one.
    const over = Math.max(0, y) + 2;
    const right = row.offsetWidth - x - w;
    const more = Math.min(x, right) < 9 ? Math.max(0, Math.min(x, right)) + 2 : 0;
    const box = { x: x - more, y, w: w + more * 2, h, over };
    for (const [name, v] of Object.entries(box)) pill.style.setProperty(`--pill-${name}`, `${v}px`);
    // What is cut out of the bar for it: its shape, a little inside its rim
    const cut = { x: box.x + 1.5, w: box.w - 3, h: h + over * 2 - 3 };
    for (const [name, v] of Object.entries(cut)) row.style.setProperty(`--cut-${name}`, `${v}px`);
    row.classList.add("has-cut");
    const dx = x - it.x;
    if (ready && !still && Math.abs(dx) > 3) {
      const pull = Math.min(0.12, 0.04 + Math.abs(dx) / 1400);
      wobble(pill, { x: pull, y: -pull * 1.6 });
    }
    Object.assign(it, { x, y, w });
    pill.classList.add("is-ready");
  }

  // ── Carried ─────────────────────────────────────────────────────────────

  /** One step of a spring: the new [value, speed]. dt in seconds. */
  function springStep(value, speed, target, dt, { stiff = 24, damping = 0.3 } = {}) {
    const next = speed + (stiff * stiff * (target - value) - 2 * damping * stiff * speed) * dt;
    return [value + next * dt, next];
  }
  /**
   * It stretches along its way and thins across it, and swings to rest. The
   * stretch is a matrix with two free numbers, one for the axes and one for the
   * diagonals, each on a spring: a change of direction flows instead of turning.
   */
  function softBody(el, { give = 1 } = {}) {
    let [frame, then, last, most] = [0, 0, null, 0.2];
    let speed = { x: 0, y: 0 }; // px per ms
    const s = { a: 0, va: 0, b: 0, vb: 0 };
    function step(now) {
      const v = Math.hypot(speed.x, speed.y);
      const stretch = Math.min(most, v * 0.075 * (most / 0.2));
      const c = v ? (speed.x ** 2 - speed.y ** 2) / (v * v) : 0; // cos and sin of twice the angle
      const d = v ? (2 * speed.x * speed.y) / (v * v) : 0;
      for (let left = Math.min(0.05, (now - then) / 1000); left > 0; left -= 0.008) {
        const dt = Math.min(0.008, left);
        [s.a, s.va] = springStep(s.a, s.va, stretch * c, dt);
        [s.b, s.vb] = springStep(s.b, s.vb, stretch * d, dt);
      }
      then = now;
      speed = { x: speed.x * 0.86, y: speed.y * 0.86 }; // no news: it is slowing down
      if (Math.abs(s.a) + Math.abs(s.b) < 0.0006 && Math.abs(s.va) + Math.abs(s.vb) < 0.02 && v < 0.02) {
        el.style.removeProperty("transform");
        Object.assign(s, { a: 0, va: 0, b: 0, vb: 0 });
        frame = 0;
        return;
      }
      el.style.transform = `matrix(${(1 + s.a).toFixed(4)}, ${s.b.toFixed(4)}, ${s.b.toFixed(4)}, ${(1 - s.a * 0.85).toFixed(4)}, 0, 0)`;
      frame = requestAnimationFrame(step);
    }
    function run() {
      if (frame || calm()) return;
      most = give * Math.max(0.018, Math.min(0.2, 11 / Math.max(el.offsetWidth, el.offsetHeight, 1)));
      then = performance.now();
      frame = requestAnimationFrame(step);
    }
    return {
      move(x, y, time) {
        if (last && time > last.time) {
          const dt = time - last.time;
          speed = { x: speed.x * 0.5 + ((x - last.x) / dt) * 0.5, y: speed.y * 0.5 + ((y - last.y) / dt) * 0.5 };
        }
        last = { x, y, time };
        run();
      },
      rest() {
        last = null;
        run();
      },
    };
  }

  /** Carried by the pointer, inside `within`. `onmove(dx, dy)` with the way it has gone. Arrow keys move it too. */
  function drag(el, { within, onmove, onrest, give } = {}) {
    const body = softBody(el, { give });
    const at = { x: 0, y: 0 };
    let held = null;
    el.style.touchAction = "none";
    const go = (x, y) => {
      if (within) {
        const [a, b] = [within.getBoundingClientRect(), held?.box || boxNow()];
        x = Math.max(a.left - b.left, Math.min(a.right - b.right, x));
        y = Math.max(a.top - b.top, Math.min(a.bottom - b.bottom, y));
      }
      at.x = x;
      at.y = y;
      el.style.translate = `${x}px ${y}px`;
      onmove?.(x, y);
    };
    // Its box where it lay at first, whatever it is stretched to now
    const boxNow = () => {
      const r = el.getBoundingClientRect();
      const [cx, cy] = [(r.left + r.right) / 2 - at.x, (r.top + r.bottom) / 2 - at.y];
      const [w, h] = [el.offsetWidth / 2, el.offsetHeight / 2];
      return { left: cx - w, right: cx + w, top: cy - h, bottom: cy + h };
    };
    el.addEventListener("pointerdown", (e) => {
      if (e.button) return;
      held = { x: e.clientX - at.x, y: e.clientY - at.y, box: boxNow(), from: [e.clientX, e.clientY], id: e.pointerId };
    });
    addEventListener("pointermove", (e) => {
      if (!held || e.pointerId !== held.id) return;
      if (!held.moving) {
        if (Math.hypot(e.clientX - held.from[0], e.clientY - held.from[1]) < 4) return;
        held.moving = true;
        el.setPointerCapture?.(e.pointerId);
        el.classList.add("is-carried");
      }
      go(e.clientX - held.x, e.clientY - held.y);
      body.move(e.clientX, e.clientY, e.timeStamp);
    });
    const up = () => {
      if (!held) return;
      const { moving } = held;
      held = null;
      if (!moving) return;
      el.classList.remove("is-carried");
      // The click that ends a pull presses nothing.
      const swallow = (e) => (e.stopPropagation(), e.preventDefault());
      el.addEventListener("click", swallow, { capture: true });
      setTimeout(() => el.removeEventListener("click", swallow, { capture: true }), 0);
      body.rest();
      onrest?.(at.x, at.y);
    };
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    el.addEventListener("keydown", (e) => {
      const by = { ArrowLeft: [-16, 0], ArrowRight: [16, 0], ArrowUp: [0, -16], ArrowDown: [0, 16] }[e.key];
      if (!by || e.target !== el) return;
      e.preventDefault();
      go(at.x + by[0], at.y + by[1]);
      wobble(el, { x: by[0] ? 0.05 : -0.04 });
      onrest?.(at.x, at.y);
    });
    return { to: go, body, at };
  }

  // ── Liquid, drawn ───────────────────────────────────────────────────────

  /**
   * The neck between two round drops { x, y, r }, as path data; "" when they are
   * too far apart for one. It thins as they part. `reach`: how far apart, in
   * sums of their radii.
   */
  function neck(a, b, { reach = 1.6, full = 0.62 } = {}) {
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (a.r < 0.5 || b.r < 0.5 || d > (a.r + b.r) * reach || d <= Math.abs(a.r - b.r)) return "";
    const at = (c, angle, r = c.r) => ({ x: c.x + Math.cos(angle) * r, y: c.y + Math.sin(angle) * r });
    const xy = (p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
    const v = full * Math.min(1, 1.5 * (1 - d / ((a.r + b.r) * reach)) + 0.5);
    let [u1, u2] = [0, 0];
    if (d < a.r + b.r) {
      u1 = Math.acos((a.r ** 2 + d * d - b.r ** 2) / (2 * a.r * d));
      u2 = Math.acos((b.r ** 2 + d * d - a.r ** 2) / (2 * b.r * d));
    }
    const to = Math.atan2(b.y - a.y, b.x - a.x);
    const lean = Math.acos((a.r - b.r) / d);
    const one = u1 + (lean - u1) * v;
    const two = Math.PI - u2 - (Math.PI - u2 - lean) * v;
    const p = [at(a, to + one), at(b, to + two), at(b, to - two), at(a, to - one)];
    const pull = Math.min(v * 2.4, Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) / (a.r + b.r)) * Math.min(1, (d * 2) / (a.r + b.r));
    const q = Math.PI / 2;
    const c = [at(p[0], to + one - q, a.r * pull), at(p[1], to + two + q, b.r * pull), at(p[2], to - two - q, b.r * pull), at(p[3], to - one + q, a.r * pull)];
    return `M${xy(p[0])}C${xy(c[0])} ${xy(c[1])} ${xy(p[1])}L${xy(p[2])}C${xy(c[2])} ${xy(c[3])} ${xy(p[3])}z`;
  }

  /** Lays the neck between each two beads of a data-melt row: from one colour into the next. */
  let necks = 0;
  function melt(row) {
    row.querySelectorAll(".lg-neck").forEach((n) => n.remove());
    const beads = [...row.children];
    beads.slice(0, -1).forEach((el, i) => {
      const next = beads[i + 1];
      const r = el.offsetWidth / 2;
      const far = next.offsetLeft - el.offsetLeft;
      if (!r || far <= 0) return;
      // Two ovals that meet both drops at a slant, so no corner is seen
      const [h, thin, foot] = [r * 1.52, r * 0.3, r * 0.68];
      const [x0, x1, m] = [foot, far - foot, far / 2];
      const id = `lg-n${necks++}`;
      const hue = (n, v) => getComputedStyle(n).getPropertyValue(v).trim();
      const svg = `<svg class="lg-neck" width="${far}" viewBox="0 ${-h / 2} ${far} ${h}" aria-hidden="true"><linearGradient id="${id}"><stop offset=".2" stop-color="color-mix(in oklab, ${hue(el, "--hue-b")} 72%, ${hue(el, "--hue-a")})"/><stop offset=".8" stop-color="color-mix(in oklab, ${hue(next, "--hue-a")} 50%, ${hue(next, "--hue-b")})"/></linearGradient><path fill="url(#${id})" d="M${x0} ${-h / 2}Q${x0 + (m - x0) * 0.42} ${-thin} ${m} ${-thin}T${x1} ${-h / 2}V${h / 2}Q${x1 - (x1 - m) * 0.42} ${thin} ${m} ${thin}T${x0} ${h / 2}z"/></svg>`;
      el.insertAdjacentHTML("beforeend", svg);
      el.lastElementChild.style.height = `${h}px`;
    });
  }

  // ── Tooltips ────────────────────────────────────────────────────────────

  const TAIL = 7;
  const HALF = 9;
  /** The outline, bubble and tail in one piece. The tail is below ("top") or above ("bottom"). */
  function bubblePath(w, h, side, at, radius = 14) {
    const r = Math.min(radius, h / 2);
    const x = Math.max(r * 0.8 + HALF, Math.min(w - r * 0.8 - HALF, at));
    const k = r * 0.4477;
    const [rl, rr] = [Math.min(r, x - HALF), Math.min(r, w - x - HALF)];
    const [kl, kr] = [rl * 0.4477, rr * 0.4477];
    const p = (...n) => {
      const out = [];
      for (let i = 0; i < n.length; i += 2) out.push(`${n[i].toFixed(2)} ${(side === "top" ? n[i + 1] : h - n[i + 1]).toFixed(2)}`);
      return out.join(" ");
    };
    return `M${p(r, 0)}L${p(w - r, 0)}C${p(w - k, 0, w, k, w, r)}L${p(w, h - rr)}C${p(w, h - kr, w - kr, h, w - rr, h)}L${p(x + HALF, h)}C${p(x + HALF * 0.52, h, x + 4, h + TAIL * 0.42, x + 2.1, h + TAIL * 0.82)}Q${p(x, h + TAIL * 1.18, x - 2.1, h + TAIL * 0.82)}C${p(x - 4, h + TAIL * 0.42, x - HALF * 0.52, h, x - HALF, h)}L${p(rl, h)}C${p(kl, h, 0, h - kl, 0, h - rl)}L${p(0, r)}C${p(0, k, k, 0, r, 0)}Z`;
  }
  let tip = null;
  let waiting = 0;
  function showTip(key) {
    if (tip?.key === key) return;
    hideTip();
    const el = document.createElement("div");
    el.className = "lg-tip";
    el.setAttribute("role", "tooltip");
    if (el.showPopover) el.popover = "manual"; // above everything, dialogs too
    const [words, keys] = key.dataset.tip.split(" · ");
    el.append(words);
    if (keys) el.append(Object.assign(document.createElement("kbd"), { textContent: keys }));
    // It wears the theme of what it speaks about
    const theme = key.closest("[data-theme]")?.dataset.theme;
    if (theme) el.dataset.theme = theme;
    (key.closest("dialog") || document.body).append(el);
    el.showPopover?.();
    const k = key.getBoundingClientRect();
    const [w, h] = [el.offsetWidth, el.offsetHeight];
    const side = k.top > h + 22 ? "top" : "bottom";
    const left = Math.max(8, Math.min(innerWidth - w - 8, k.left + k.width / 2 - w / 2));
    const at = k.left + k.width / 2 - left;
    Object.assign(el.style, { left: `${left}px`, top: `${side === "top" ? k.top - h - 11 : k.bottom + 11}px` });
    const d = bubblePath(w, h, side, at);
    const M = 14;
    const moved = d.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${+a + M} ${+b + M}`);
    el.insertAdjacentHTML("afterbegin",
      `<i class="lg-tip-frost" style='clip-path:path("${moved}")'></i><svg class="lg-tip-edge" viewBox="${-M} ${-M} ${w + 2 * M} ${h + 2 * M}" aria-hidden="true"><defs><linearGradient id="lg-tr" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${Math.min(w, h * 2.4)}" y2="${h}"><stop class="lit"/><stop class="dim" offset=".45"/><stop class="back" offset="1"/></linearGradient><clipPath id="lg-tc"><path d="${d}"/></clipPath><mask id="lg-tm" maskUnits="userSpaceOnUse" x="-40" y="-40" width="${w + 80}" height="${h + 80}"><rect x="-40" y="-40" width="${w + 80}" height="${h + 80}" fill="#fff"/><path d="${d}" fill="#000"/></mask></defs><g mask="url(#lg-tm)"><path class="shade" d="${d}"/></g><g clip-path="url(#lg-tc)"><path class="inner" d="${d}"/><path class="rim" d="${d}" stroke="url(#lg-tr)"/></g></svg>`);
    const origin = `${at}px ${side === "top" ? h + 8 : -8}px`;
    tip = { el, key, origin };
    dropIn(el, { duration: 480, origin });
  }
  let lastTip = 0;
  function hideTip() {
    clearTimeout(waiting);
    if (!tip) return;
    const { el, origin } = tip;
    tip = null;
    lastTip = performance.now();
    dropOut(el, { duration: 180, origin }).then(() => el.remove());
  }

  // ── Bent light ──────────────────────────────────────────────────────────

  /**
   * Glass bends what lies behind it, most of all at its rim. This draws the map
   * of that for the size of `el` and hangs it in as a filter, again whenever
   * the size changes.
   *   bend   how far it moves at the rim, px     rim   how wide the bent rim is, px
   *   zoom   how much the middle enlarges, 0…0.5 split the colours part, 0…0.2
   *   after  what comes on top, e.g. "blur(3px) saturate(1.6)"
   * Only Chrome, Edge and their kin can do it. Elsewhere it returns null and
   * the glass stays as its own rules say. Returns { stop }.
   */
  const canBend = () => !!navigator.userAgentData?.brands?.some((b) => b.brand === "Chromium");
  let lenses = 0;
  let shelf = null;
  function refract(el, { bend = 26, rim = 22, zoom = 0, split = 0.06, after = "saturate(1.4)" } = {}) {
    if (!canBend()) return null;
    if (!shelf) {
      document.body.insertAdjacentHTML("beforeend", '<svg width="0" height="0" aria-hidden="true" style="position:absolute;pointer-events:none"></svg>');
      shelf = document.body.lastElementChild;
    }
    const id = `lg-bend-${lenses++}`;
    const filter = document.createElementNS("http://www.w3.org/2000/svg", "filter");
    filter.id = id;
    shelf.append(filter);
    let size = "";
    const draw = () => {
      const [w, h] = [el.offsetWidth, el.offsetHeight];
      if (!w || size === `${w} ${h}`) return;
      size = `${w} ${h}`;
      const r = Math.min(w / 2, h / 2, parseFloat(getComputedStyle(el).borderTopLeftRadius) * (getComputedStyle(el).borderTopLeftRadius.endsWith("%") ? w / 100 : 1) || 0);
      const most = bend + zoom * Math.max(w, h) / 2;
      const board = document.createElement("canvas");
      [board.width, board.height] = [w, h];
      const ink = board.getContext("2d");
      const map = ink.createImageData(w, h);
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) {
        const [px, py] = [x + 0.5 - w / 2, y + 0.5 - h / 2];
        // How deep inside the round box, and which way is out
        const [qx, qy] = [Math.abs(px) - (w / 2 - r), Math.abs(py) - (h / 2 - r)];
        const far = Math.hypot(Math.max(qx, 0), Math.max(qy, 0));
        const deep = r - far - Math.min(Math.max(qx, qy), 0);
        let [nx, ny] = far > 0 ? [Math.max(qx, 0) / far, Math.max(qy, 0) / far] : qx > qy ? [1, 0] : [0, 1];
        [nx, ny] = [nx * Math.sign(px || 1), ny * Math.sign(py || 1)];
        // The side of a round drop falls away ever faster towards its rim
        const t = Math.max(0, Math.min(1, 1 - deep / rim));
        const k = bend * t ** 2.6; // steep enough to bend, never so steep that it folds
        map.data[i] = 127.5 - ((nx * k + px * zoom) / most) * 127;
        map.data[i + 1] = 127.5 - ((ny * k + py * zoom) / most) * 127;
        map.data[i + 2] = 127;
        map.data[i + 3] = 255;
      }
      ink.putImageData(map, 0, 0);
      for (const [name, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" })) filter.setAttribute(name, v);
      const one = (n, by) => `<feDisplacementMap in="SourceGraphic" in2="map" scale="${most * 2 * by}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" values="${[0, 1, 2].map((c) => [0, 1, 2].map((k) => +(k === n && c === n)).join(" ") + " 0 0").join(" ")} 0 0 0 1 0" result="c${n}"/>`;
      filter.innerHTML = `<feImage href="${board.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="raw"/><feGaussianBlur in="raw" stdDeviation="1.4" result="map"/>${split ? `${one(0, 1 + split)}${one(1, 1)}${one(2, 1 - split)}<feBlend in="c0" in2="c1" mode="screen" result="c"/><feBlend in="c" in2="c2" mode="screen"/>` : `<feDisplacementMap in="SourceGraphic" in2="map" scale="${most * 2}" xChannelSelector="R" yChannelSelector="G"/>`}`;
      el.style.backdropFilter = `url(#${id}) ${after}`;
    };
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    draw();
    return { stop() { watch.disconnect(); filter.remove(); el.style.removeProperty("backdrop-filter"); } };
  }

  // ── A message ───────────────────────────────────────────────────────────

  /**
   * toast({ icon: "check", hue: "green", title: "Copied", text: "1,728 × 1,080",
   *         actions: [{ icon: "download", label: "Save", run() {} }], stay: 4000 })
   * With a pointer on it, it stays. Returns { close }.
   */
  function toast({ icon = "check", hue, title = "", text = "", actions = [], stay = 4200, theme, within = document.body } = {}) {
    let rail = within.querySelector(":scope > .lg-toasts");
    if (!rail) {
      rail = document.createElement("div");
      rail.className = "lg-toasts";
      rail.setAttribute("aria-live", "polite");
      within.append(rail);
    }
    const el = document.createElement("div");
    el.className = "lg-toast";
    el.dataset.hue = hue || window.LiquidGlassIcons?.hueOf(icon) || "green";
    if (theme) el.dataset.theme = theme;
    const sign = (name, colour) => {
      const i = document.createElement("i");
      i.className = "lg-bead";
      i.dataset.icon = name;
      if (colour) i.dataset.hue = colour;
      return i;
    };
    const words = document.createElement("span");
    words.className = "lg-toast-text";
    words.append(Object.assign(document.createElement("b"), { textContent: title }));
    if (text) words.append(Object.assign(document.createElement("small"), { textContent: text }));
    el.append(sign(icon, el.dataset.hue), words);
    for (const { icon: name, label, run } of actions) {
      const key = document.createElement("button");
      key.className = "lg-key is-round";
      key.type = "button";
      key.setAttribute("aria-label", label);
      key.dataset.tip = label;
      key.append(sign(name));
      key.onclick = () => run?.(close);
      el.append(key);
    }
    rail.append(el);
    jellyIn(el, { from: "0.7 0.5", shift: "0 14px" });
    if (!calm()) {
      [...el.children].forEach((kid, i) => play(kid, i
        ? [{ opacity: 0, translate: "0 4px" }, { opacity: 1, translate: "0 0" }]
        : [{ opacity: 0, scale: "0.6" }, { opacity: 1, offset: 0.25 }, { opacity: 1, scale: "1" }], { duration: i ? 420 : 560, delay: 90 + i * 40, easing: i ? SPRING : JELLY, fill: "backwards" }));
    }
    let clock;
    let gone = false;
    const wait = () => (clearTimeout(clock), stay && (clock = setTimeout(close, stay)));
    function close() {
      if (gone) return;
      gone = true;
      clearTimeout(clock);
      jellyOut(el, { to: "0.78 0.5", shift: "0 10px", duration: 280 }).then(() => {
        // What lies above runs into the gap
        const others = [...rail.children].filter((o) => o !== el).map((o) => [o, o.getBoundingClientRect().top]);
        el.remove();
        if (!calm()) for (const [o, top] of others) play(o, { translate: [`0 ${top - o.getBoundingClientRect().top}px`, "0 0"] }, { duration: 460, easing: FLOW }, "lg-run");
      });
    }
    el.addEventListener("pointerenter", () => clearTimeout(clock));
    el.addEventListener("pointerleave", wait);
    wait();
    return { el, close };
  }

  // ── Everything on a page ────────────────────────────────────────────────

  const KEYS = ".lg-key, .lg-main, .lg-tint, .lg-tool, .lg-tray-key, .lg-flip, .lg-gem, .lg-tick, .lg-seg > *, .lg-dock > *, .lg-row, [data-soft]";
  const CHOSEN = '[aria-selected="true"], [aria-checked="true"], [aria-current="true"], [aria-current="page"]';
  const fillOf = (input) => input.style.setProperty("--fill", `${((input.value - (input.min || 0)) / ((input.max || 100) - (input.min || 0))) * 100}%`);
  const tell = (el, value) => el.dispatchEvent(new CustomEvent("lg-change", { bubbles: true, detail: { value } }));

  /** Another key of a row is chosen: a .lg-seg, or a [data-choose] of tools or gems. */
  function choose(row, key) {
    const was = row.querySelector(`:scope > :is(${CHOSEN})`);
    if (was === key) return;
    const state = ["aria-selected", "aria-checked", "aria-current"].find((name) => key.hasAttribute(name) || was?.hasAttribute(name)) || "aria-checked";
    for (const k of row.children) {
      if (k.matches(".lg-pill")) continue;
      k.setAttribute(state, String(k === key));
      if (k.matches("button, [tabindex]")) k.tabIndex = k === key ? 0 : -1;
    }
    if (row.matches(".lg-seg, .lg-dock")) glide(row, key);
    tell(row, key.value || key.dataset.value || key.textContent.trim());
  }

  const wired = new WeakSet();
  const ROWS = ".lg-seg, .lg-dock";
  function dress(root) {
    const all = (css) => [...(root.matches?.(css) ? [root] : []), ...root.querySelectorAll(css)];
    for (const row of all(ROWS)) {
      const on = !row.classList.contains("has-pill") && row.querySelector(`:scope > :is(${CHOSEN})`);
      if (on) glide(row, on, { still: true });
    }
    all(".lg-range").forEach(fillOf);
    for (const row of all("[data-melt]")) if (!row.querySelector(".lg-neck")) melt(row);
  }
  function start(root = document) {
    dress(root);
    if (wired.has(root)) return;
    wired.add(root);

    // What comes later is dressed too, and what is chosen by other code than
    // this (a framework that sets aria-selected) is followed.
    new MutationObserver((list) => {
      for (const { type, target, addedNodes } of list) {
        if (type === "childList") for (const n of addedNodes) n.nodeType === 1 && !n.matches(".lg-pill, .lg-neck, svg *") && dress(n.parentElement || n);
        else if (target.matches(CHOSEN) && target.parentElement?.matches(ROWS)) glide(target.parentElement, target);
      }
    }).observe(root === document ? document.documentElement : root, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-selected", "aria-checked", "aria-current"] });

    root.addEventListener("click", (e) => {
      const row = e.target.closest?.(".lg-seg, .lg-dock, [data-choose]");
      const key = row && [...row.children].find((k) => k.contains(e.target));
      if (key && !key.matches(".lg-pill, a") && !key.disabled) return choose(row, key);
      const own = e.target.closest?.(".lg-switch, .lg-tick, .lg-flip, .lg-tool[aria-pressed], .lg-key[aria-pressed], .lg-pin");
      if (!own) return;
      const state = own.hasAttribute("aria-pressed") ? "aria-pressed" : "aria-checked";
      const on = own.getAttribute(state) !== "true";
      own.setAttribute(state, String(on));
      tell(own, on);
    });
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") hideTip();
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      const row = step && e.target.closest?.(".lg-seg, .lg-dock, [data-choose]");
      if (!row || e.target.parentElement !== row || e.target.matches("a")) return;
      e.preventDefault();
      const keys = [...row.children].filter((k) => !k.matches(".lg-pill") && !k.disabled);
      const next = keys[(keys.indexOf(e.target) + step + keys.length) % keys.length];
      next.focus();
      choose(row, next);
    });
    root.addEventListener("input", (e) => e.target.matches?.(".lg-range") && fillOf(e.target));

    // The press: flat and wide under the finger, and it swings back.
    let held = null;
    root.addEventListener("pointerdown", (e) => {
      hideTip();
      const key = !e.button && e.target.closest?.(KEYS);
      if (!key || key.disabled || calm()) return;
      const { x, y } = giveOf(key.offsetWidth, key.offsetHeight);
      held = { key, x, y, press: play(key, { scale: ["1 1", `${1 + x} ${1 - y}`] }, { duration: 110, easing: "ease-out", fill: "forwards", composite: "add" }, "lg-press") };
    }, { passive: true });
    const up = () => {
      if (!held) return;
      const { key, x, y, press } = held;
      held = null;
      press.cancel();
      play(key, [{ scale: `${1 + x} ${1 - y}`, easing: "ease-in-out" }, ...swings(-x * 0.8, y * 0.9, [0.24, 0.48, 0.72])], { duration: 560, composite: "add" }, "lg-wobble");
    };
    for (const type of ["pointerup", "pointercancel"]) addEventListener(type, up, { passive: true });

    // Once one has shown, the next comes at once.
    root.addEventListener("pointerover", (e) => {
      if (e.pointerType === "touch") return;
      const key = e.target.closest?.("[data-tip]");
      if (key === tip?.key) return;
      const soon = tip || performance.now() - lastTip < 400;
      hideTip();
      if (key) waiting = setTimeout(showTip, soon ? 0 : 420, key);
    });
    root.addEventListener("focusin", (e) => e.target.matches?.("[data-tip]:focus-visible") && showTip(e.target));
    root.addEventListener("focusout", hideTip);
    addEventListener("scroll", hideTip, { passive: true, capture: true });
  }

  window.LiquidGlass = { in: jellyIn, out: jellyOut, dropIn, dropOut, wobble, glide, choose, softBody, drag, neck, melt, refract, canBend, toast, tip: showTip, hideTip, start, springAt, springCurve, springStep, curves: { JELLY, JELLY_BIG, SPRING, FLOW } };
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", () => start()) : start();
})();
