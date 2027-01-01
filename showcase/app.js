/* The small app: what the kit looks like when it has work to do. */
{
  const app = $(".app");
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // ── Places ──
  const ORDER = ["gallery", "draw", "sound", "look"];
  let place = "gallery";
  $("#app-dock").addEventListener("lg-change", (e) => {
    const to = e.detail.value;
    const from = ORDER.indexOf(to) > ORDER.indexOf(place) ? 90 : -90;
    place = to;
    for (const v of $$(".view", app)) v.hidden = v.id !== `v-${to}`;
    const view = $(`#v-${to}`);
    // It comes from its own side and stops. It does not fade, so nothing flashes.
    if (!calm) for (const el of view.querySelectorAll(":scope > :not(canvas, .waves, .none)")) el.animate({ translate: [`${from}px 0`, "0 0"] }, { duration: 420, easing: LG.curves.FLOW });
    if (to === "draw") requestAnimationFrame(open);
  });

  // ── Gallery ──
  const KIND = { lagoon: "day", pines: "day", dunes: "evening", violet: "evening", train: "evening", dawn: "evening", viaduct: "evening", aurora: "evening" };
  const HUE = { lagoon: "sky", pines: "green", dunes: "red", violet: "violet", train: "orange", dawn: "pink", viaduct: "azure", aurora: "teal" };
  const cards = $("#cards");
  let kind = "all";
  cards.innerHTML = Object.entries(SCENES).map(([id, name]) => `<article class="lg-card" data-id="${id}" data-hue="${HUE[id]}">
    <img src="showcase/scenes/${id}.webp" alt="${name}" loading="lazy" draggable="false">
    <div class="lg-tray">
      <button class="lg-tray-key" type="button" data-do="keep" aria-pressed="false" aria-label="Keep ${name}"><i class="lg-bead" data-icon="heart"></i></button>
      <button class="lg-tray-key" type="button" data-do="wall" aria-label="Make ${name} the wall"><i class="lg-bead" data-icon="gallery"></i></button>
      <button class="lg-tray-key" type="button" data-do="away" aria-label="Delete ${name}"><i class="lg-bead" data-icon="trash"></i></button>
    </div>
    <div class="lg-card-foot"><b>${name}</b></div>
  </article>`).join("");
  const kept = new Set();
  const gone = new Set();
  /** Do something to the cards, and let those that stay run to their new places. */
  function shuffle(change) {
    const was = new Map([...cards.children].filter((c) => !c.hidden).map((c) => [c, c.getBoundingClientRect()]));
    change?.();
    let n = 0;
    for (const c of cards.children) {
      c.hidden = gone.has(c.dataset.id) || !(kind === "all" || (kind === "kept" ? kept.has(c.dataset.id) : KIND[c.dataset.id] === kind));
      n += !c.hidden;
    }
    $("#count").textContent = `${n} ${n === 1 ? "picture" : "pictures"}`;
    $("#none").hidden = n > 0;
    if (!was.size || calm || app.getBoundingClientRect().bottom < 0) return;
    for (const c of cards.children) {
      if (c.hidden) continue;
      const [a, b] = [was.get(c), c.getBoundingClientRect()];
      if (!a) LG.dropIn(c);
      else if (a.left !== b.left || a.top !== b.top) c.animate({ translate: [`${a.left - b.left}px ${a.top - b.top}px`, "0 0"] }, { duration: 620, easing: LG.curves.JELLY_BIG });
    }
  }
  shuffle();
  $("#kinds").addEventListener("lg-change", (e) => shuffle(() => (kind = e.detail.value)));
  cards.addEventListener("click", async (e) => {
    const key = e.target.closest("[data-do]");
    if (!key) return;
    const card = key.closest(".lg-card");
    const { id } = card.dataset;
    if (key.dataset.do === "wall") return setScene(id);
    if (key.dataset.do === "keep") {
      const on = !kept.has(id);
      kept[on ? "add" : "delete"](id);
      key.ariaPressed = String(on);
      card.classList.toggle("is-kept", on);
      if (on) window.LiquidGlassIcons.play(key.firstElementChild);
      if (kind === "kept") shuffle();
      return;
    }
    if (!calm) await LG.dropOut(card);
    shuffle(() => gone.add(id));
    for (const a of card.getAnimations()) a.cancel();
    LG.toast({ within: app, icon: "trash", hue: "red", title: `${SCENES[id]} deleted`, actions: [{ icon: "undo", label: "Bring it back", run: (close) => (close(), shuffle(() => gone.delete(id))) }] });
  });

  // ── Draw ──
  const paper = $("#paper");
  const ink = paper.getContext("2d");
  const PAINT = { White: "#ffffff", Pink: "#ff5fa4", Amber: "#ffb52e", Green: "#2fd07f", Blue: "#3f7bff" };
  $("#paints").innerHTML = Object.entries(PAINT).map(([n, c], i) => `<button class="lg-gem" type="button" role="radio" aria-checked="${i === 1}" tabindex="${i === 1 ? 0 : -1}" value="${c}" aria-label="${n}" style="--gem: ${c}"></button>`).join("");
  const strokes = [];
  const chosen = (row) => $('[aria-checked="true"]', $(row)).value;
  /** A line through the middles of its points: no corners in it. */
  function trace(p) {
    ink.beginPath();
    ink.moveTo(p[0][0], p[0][1]);
    for (let i = 1; i < p.length - 1; i++) ink.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    ink.lineTo(p.at(-1)[0] + 0.01, p.at(-1)[1]);
  }
  function drop(x, y, r, c) {
    const g = ink.createRadialGradient(x - r * 0.35, y - r * 0.45, r * 0.1, x, y, r);
    g.addColorStop(0, `color-mix(in oklab, ${c} 42%, white)`);
    g.addColorStop(0.55, c);
    g.addColorStop(1, `color-mix(in oklab, ${c} 78%, black)`);
    ink.fillStyle = g;
    ink.beginPath();
    ink.arc(x, y, r, 0, 7);
    ink.fill();
  }
  function paint({ tool, color, size, points }) {
    ink.save();
    [ink.lineCap, ink.lineJoin] = ["round", "round"];
    if (tool === "drops") {
      let last = null;
      points.forEach(([x, y], i) => {
        if (last && Math.hypot(x - last[0], y - last[1]) < size * 1.5) return;
        last = [x, y];
        ink.shadowColor = "rgb(10 16 40 / .35)";
        [ink.shadowBlur, ink.shadowOffsetY] = [size * 0.5, size * 0.25];
        drop(x, y, size * (0.5 + 0.35 * Math.abs(Math.sin(i * 1.7))), color);
      });
    } else if (tool === "light") {
      trace(points);
      ink.globalCompositeOperation = "screen";
      for (const [w, a] of [[3.2, 0.16], [2, 0.3], [1.1, 0.7]]) ((ink.globalAlpha = a), (ink.lineWidth = size * w), (ink.strokeStyle = color), ink.stroke());
      [ink.globalAlpha, ink.globalCompositeOperation, ink.strokeStyle, ink.lineWidth] = [0.95, "source-over", "#fff", size * 0.42];
      ink.stroke();
    } else {
      trace(points);
      [ink.strokeStyle, ink.lineWidth] = [color, size];
      ink.stroke();
    }
    ink.restore();
  }
  let scale = 1;
  function redraw() {
    ink.setTransform(scale, 0, 0, scale, 0, 0);
    ink.clearRect(0, 0, paper.width, paper.height);
    strokes.forEach(paint);
    $("#undo").disabled = $("#wipe").disabled = !strokes.length;
  }
  function open() {
    const [w, h] = [paper.clientWidth, paper.clientHeight];
    if (!w) return;
    scale = Math.min(2, devicePixelRatio);
    [paper.width, paper.height] = [w * scale, h * scale];
    redraw();
    if (!strokes.length && !open.shown) hello(w, h);
    open.shown = true;
  }
  /** It writes one line by itself, so nobody meets an empty wall. */
  function hello(w, h) {
    const way = (n, f) => Array.from({ length: n }, (_, i) => f(i / (n - 1)));
    const s = Math.min(w / 1000, 1);
    const all = [
      { tool: "light", color: "#ff5fa4", size: 13 * s + 3, points: way(150, (t) => [w / 2 + (t - 0.5) * 720 * s - Math.sin(t * 25.1) * 52 * s, h / 2 + 20 + Math.cos(t * 25.1) * 74 * s * (0.55 + 0.45 * Math.sin(t * Math.PI))]) },
      { tool: "drops", color: "#ffb52e", size: 15 * s + 4, points: way(40, (t) => [w / 2 + (t - 0.5) * 640 * s, h / 2 + 158 * s + 30 - Math.sin(t * Math.PI) * 44 * s]) },
    ];
    if (calm) return strokes.push(...all), redraw();
    const t0 = performance.now();
    const go = (now) => {
      if (place !== "draw" || pen) return;
      const t = Math.min(1, (now - t0) / 1700);
      strokes.length = 0;
      all.forEach((a, i) => {
        const k = Math.max(0, Math.min(1, t * 1.6 - i * 0.6));
        const n = Math.round(k * a.points.length);
        if (n > 1) strokes.push({ ...a, points: a.points.slice(0, n) });
      });
      redraw();
      if (t < 1) requestAnimationFrame(go);
    };
    requestAnimationFrame(go);
  }
  let pen = null;
  const spot = (e) => {
    const r = paper.getBoundingClientRect();
    return [e.clientX - r.left, e.clientY - r.top];
  };
  paper.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    paper.setPointerCapture(e.pointerId);
    pen = { tool: chosen("#tools"), color: chosen("#paints"), size: +$("#thick").value, points: [spot(e)] };
    strokes.push(pen);
    redraw();
  });
  paper.addEventListener("pointermove", (e) => {
    if (!pen) return;
    for (const c of e.getCoalescedEvents?.() || [e]) pen.points.push(spot(c));
    redraw();
  });
  for (const type of ["pointerup", "pointercancel"]) paper.addEventListener(type, () => (pen = null));
  $("#undo").onclick = () => (strokes.pop(), redraw());
  $("#wipe").onclick = () => ((strokes.length = 0), redraw());
  $("#save").onclick = async () => {
    const wall = new Image();
    wall.src = `showcase/scenes/${scene}.webp`;
    await wall.decode();
    const sheet = Object.assign(document.createElement("canvas"), { width: paper.width, height: paper.height });
    const g = sheet.getContext("2d");
    const k = Math.max(sheet.width / wall.width, sheet.height / wall.height);
    g.drawImage(wall, (sheet.width - wall.width * k) / 2, (sheet.height - wall.height * k) / 2, wall.width * k, wall.height * k);
    g.drawImage(paper, 0, 0);
    try {
      const a = Object.assign(document.createElement("a"), { download: `${scene}.png`, href: URL.createObjectURL(await new Promise((r, no) => sheet.toBlob((b) => (b ? r(b) : no()), "image/png"))) });
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      LG.toast({ within: app, icon: "check", hue: "green", title: "Saved", text: `${sheet.width.toLocaleString("en")} × ${sheet.height.toLocaleString("en")}` });
    } catch {
      LG.toast({ within: app, icon: "alert", hue: "red", title: "Not saved", text: "Open the page over http, not as a file" });
    }
  };
  new ResizeObserver(() => place === "draw" && paper.clientWidth * scale !== paper.width && open()).observe(app);

  // ── Sound ──
  // Three kinds of noise, filtered and slowly swelling. Nothing is loaded.
  let sound = null;
  const bars = $("#waves");
  bars.innerHTML = "<i></i>".repeat(44);
  const level = (n) => ($(`[data-sound="${n}"]`).value / 100) ** 1.6;
  function build() {
    const ac = new AudioContext();
    const out = new GainNode(ac, { gain: 0 });
    const ear = new AnalyserNode(ac, { fftSize: 256, smoothingTimeConstant: 0.86 });
    out.connect(ear).connect(ac.destination);
    const noise = (brown) => {
      const b = ac.createBuffer(2, ac.sampleRate * 6, ac.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c);
        for (let i = 0, last = 0; i < d.length; i++) {
          const w = Math.random() * 2 - 1;
          d[i] = brown ? (last = (last + 0.02 * w) / 1.02) * 3.2 : w;
        }
      }
      const s = new AudioBufferSourceNode(ac, { buffer: b, loop: true });
      s.start();
      return s;
    };
    const swell = (to, rate, deep) => {
      const o = new OscillatorNode(ac, { frequency: rate });
      o.connect(new GainNode(ac, { gain: deep })).connect(to);
      o.start();
    };
    const vol = {};
    const voice = (name, source, ...chain) => {
      vol[name] = new GainNode(ac, { gain: level(name) });
      [source, ...chain, vol[name], out].reduce((a, b) => a.connect(b));
    };
    const surf = new GainNode(ac, { gain: 1.5 });
    swell(surf.gain, 0.11, 0.9);
    swell(surf.gain, 0.067, 0.4);
    voice("waves", noise(true), new BiquadFilterNode(ac, { type: "lowpass", frequency: 720 }), surf);
    const gust = new BiquadFilterNode(ac, { type: "bandpass", frequency: 420, Q: 1.6 });
    swell(gust.frequency, 0.09, 190);
    swell(gust.frequency, 0.23, 70);
    voice("wind", noise(true), gust, new GainNode(ac, { gain: 4.4 }));
    voice("rain", noise(false), new BiquadFilterNode(ac, { type: "highpass", frequency: 1400 }), new BiquadFilterNode(ac, { type: "lowpass", frequency: 7800 }), new GainNode(ac, { gain: 0.3 }));
    return { ac, out, ear, vol, on: false };
  }
  const play = $("#play");
  play.onclick = () => {
    sound ??= build();
    sound.on = !sound.on;
    sound.ac.resume();
    sound.out.gain.setTargetAtTime(sound.on ? 0.8 : 0, sound.ac.currentTime, sound.on ? 0.5 : 0.18);
    $("i", play).dataset.icon = sound.on ? "pause" : "play";
    $("span", play).textContent = sound.on ? "Pause" : "Listen";
    if (sound.on) requestAnimationFrame(hear);
    else setTimeout(() => !sound.on && sound.ac.suspend(), 1400);
  };
  for (const r of $$("[data-sound]")) r.addEventListener("input", () => sound?.vol[r.dataset.sound].gain.setTargetAtTime(level(r.dataset.sound), sound.ac.currentTime, 0.06));
  const tops = new Float32Array(44);
  function hear() {
    const data = new Uint8Array(sound.ear.frequencyBinCount);
    sound.ear.getByteFrequencyData(data);
    let high = 0;
    // The low notes lie in the middle and run out to both sides
    for (let i = 0; i < 44; i++) {
      const v = data[Math.round(1 + (Math.abs(i - 21.5) / 21.5) ** 1.5 * 74)] / 255;
      tops[i] += ((sound.on ? v : 0) - tops[i]) * 0.14;
      high = Math.max(high, tops[i]);
      if (place === "sound") bars.children[i].style.height = `${14 + tops[i] * 330}px`;
    }
    if (sound.on || high > 0.004) requestAnimationFrame(hear);
  }

  // ── Look ──
  const looks = $(".looks");
  const isDark = () => (root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches);
  const mine = $('[data-look="dark"]');
  const own = () => (app.dataset.theme ? app.dataset.theme === "dark" : isDark());
  mine.ariaChecked = String(isDark());
  $("#theme").addEventListener("click", () => (delete app.dataset.theme, (mine.ariaChecked = String(isDark())), look()));
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => ((mine.ariaChecked = String(own())), look()));
  let bent = null;
  function look(e) {
    const of = (n) => $(`[data-look="${n}"]`);
    const on = (n) => of(n).ariaChecked === "true";
    if (e?.target === mine) app.dataset.theme = on("dark") ? "dark" : "light";
    if (e?.target === of("bend") && on("bend") && of("frost").value > 8) (of("frost").value = 3), of("frost").dispatchEvent(new Event("input", { bubbles: true }));
    if (e?.target === of("names")) {
      $("#app-dock").classList.toggle("is-named", on("names"));
      LG.glide($("#app-dock"), $('#app-dock [aria-selected="true"]'));
    }
    const [frost, body] = [of("frost").value, of("body").value];
    const tone = own() ? "30 32 42" : "255 255 255";
    const after = `blur(${frost}px) saturate(185%)${own() ? " brightness(0.84)" : ""}`;
    if (e) for (const [n, v] of Object.entries({ "--lg-frost": after, "--lg-frost-panel": after, "--lg-body": `rgb(${tone} / ${body / 100})`, "--lg-body-panel": `rgb(${tone} / ${body / 100})` })) app.style.setProperty(n, v);
    bent?.stop();
    bent = on("bend") ? LG.refract(looks, { bend: 40, rim: 52, after }) : null;
  }
  looks.addEventListener("lg-change", look);
  looks.addEventListener("input", look);
}
