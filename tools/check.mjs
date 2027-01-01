// Keeps the kit honest:
//   node tools/check.mjs          says what is wrong
//   node tools/check.mjs --write  also copies the dark tokens to where the
//                                 system's choice is read (they are written twice,
//                                 because CSS has no way to say them once)
import fs from "node:fs";
import vm from "node:vm";

const at = (p) => new URL(`../${p}`, import.meta.url);
let css = fs.readFileSync(at("liquid-glass.css"), "utf8");
const wrong = [];

// 1. Dark, twice
const dark = css.slice(css.indexOf("/* dark-tokens */") + 17, css.indexOf("/* end */", css.indexOf("/* dark-tokens */"))).trim();
const block = /(@media \(prefers-color-scheme: dark\) \{\n  :root:not\(\[data-theme\]\) \{\n)([\s\S]*?)(\n  \}\n\})/;
const want = `    ${dark.replace(/\n/g, "\n  ")}`;
if (block.exec(css)[2] !== want) {
  if (process.argv.includes("--write")) fs.writeFileSync(at("liquid-glass.css"), (css = css.replace(block, (_, a, b, c) => a + want + c)));
  else wrong.push("the two blocks of dark tokens differ: run with --write");
}

// 2. The springs in the stylesheet are those of the script
const window = {};
vm.runInNewContext(fs.readFileSync(at("liquid-glass.js"), "utf8"), { window, document: { readyState: "loading", addEventListener() {} } });
const { JELLY, JELLY_BIG, SPRING } = window.LiquidGlass.curves;
for (const [name, curve] of Object.entries({ "--lg-jelly": JELLY, "--lg-jelly-big": JELLY_BIG, "--lg-spring": SPRING })) if (!css.includes(`${name}: ${curve};`)) wrong.push(`${name} is not the curve in liquid-glass.js`);

// 3. Every token that is used is there
const all = css + fs.readFileSync(at("liquid-glass-icons.css"), "utf8");
for (const [, name] of all.matchAll(/var\((--lg-[\w-]+)/g)) if (!all.includes(`${name}:`)) wrong.push(`${name} is used and never set`);

// 4. Every icon named on the page is drawn
const names = new Set([...fs.readFileSync(at("liquid-glass-icons.js"), "utf8").matchAll(/^ {4}"?(\w+)"?: \["/gm)].map((m) => m[1]));
for (const [, name] of fs.readFileSync(at("index.html"), "utf8").matchAll(/data-icon="(\w+)"/g)) if (!names.has(name)) wrong.push(`no icon is called ${name}`);

console.log([...new Set(wrong)].join("\n") || `Fine: ${names.size} icons, three springs, both themes.`);
process.exit(wrong.length ? 1 : 0);
