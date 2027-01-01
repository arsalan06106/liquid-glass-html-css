// The pictures of the README: `npm run pictures`. Light and dark of each, with
// see-through corners, taken from the showcase page itself.
import fs from "node:fs";
import path from "node:path";
import { ROOT, open, sleep } from "./browser.mjs";

const OUT = path.join(ROOT, "docs/images/");
const only = process.argv[2];
fs.mkdirSync(OUT, { recursive: true });

// name → the specimen on the page, by its heading
const PARTS = { keys: "Main key", bar: "Bar and clear keys", dock: "Dock", options: "Options", tools: "Tools", switch: "Switch", slider: "Slider and meter", gem: "Colour gem", card: "Card and tray", toast: "Toast", menu: "Menu", field: "Field and flip", label: "Label, tag, tick, waiting" };
const shot = (on, file, more = {}) => on.screenshot({ path: OUT + file, ...(file.endsWith("webp") ? { type: "webp", quality: 90 } : {}), ...more });

for (const theme of ["light", "dark"]) {
  const { page, url, wrong, close } = await open({ theme, width: 1280, height: 760, scale: 2 });
  await page.goto(url, { waitUntil: "networkidle0" });
  await sleep(600);

  // The head: the bar lies over the letters
  const bar = await page.$eval("#bar", (b) => { const r = b.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
  if (theme === "dark") await page.click('.scenes [value="violet"]');
  await page.mouse.move(bar.x + 6, bar.y + bar.h / 2);
  await page.mouse.down();
  await page.mouse.move(bar.x - 60, bar.y + bar.h / 2 - 96, { steps: 10 });
  await page.mouse.up();
  await page.mouse.move(5, 5);
  await sleep(1400);
  await shot(page, `hero-${theme}.webp`);
  if (theme === "light") await shot(page, "hero.jpg", { type: "jpeg", quality: 88 });

  // Everything else stands by itself: no page behind it, no bar above it
  await page.addStyleTag({ content: "html, body { background: none !important; } body::before, body::after { display: none !important; } .top, .stage > .is-copied { display: none !important; }" });
  const take = async (handle, file) => {
    // Alone: what lies beside it would show in its see-through corners
    await page.evaluate((e) => { for (const s of document.querySelectorAll(".stage")) s.style.visibility = s === e || s.contains(e) || e.contains(s) ? "" : "hidden"; }, handle);
    await handle.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
    await sleep(450);
    await shot(handle, file, { omitBackground: true });
  };
  for (const [name, title] of Object.entries(PARTS)) {
    if (only && only !== name) continue;
    const stage = await page.evaluateHandle((t) => [...document.querySelectorAll("figure")].find((f) => f.querySelector("figcaption b")?.textContent === t)?.querySelector(".stage"), title);
    if (!stage.asElement()) throw Error(`no specimen called ${title}`);
    // All of one size, so they lie in even rows
    if (name !== "dock") await stage.evaluate((e) => Object.assign(e.style, { width: "600px", height: "340px", minHeight: 0 }));
    await take(stage, `${name}-${theme}.webp`);
    await stage.evaluate((e) => (e.style.cssText = ""));
  }
  await take(await page.$("#glass .stage"), `lab-${theme}.webp`);
  const rules = await page.$$(".pair");
  for (const [i, pair] of rules.entries()) await take(pair, `rule-${i + 1}-${theme}.webp`);
  await take(await page.$(".icons"), `icons-${theme}.webp`);
  await take(await page.$("#hues"), `hues-${theme}.webp`);
  if (wrong.length) console.log(wrong);
  await close();
}
for (const f of fs.readdirSync(OUT)) console.log(f.padEnd(24), `${Math.round(fs.statSync(OUT + f).size / 1024)} KB`);
