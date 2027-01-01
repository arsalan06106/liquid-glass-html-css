// A Chrome of its own for the pictures: it draws on the graphics chip, as a
// real one does (on the processor, frosted glass comes out wrong), and it has a
// mouse, so what shows under a pointer does.
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";
import puppeteer from "puppeteer-core";

export const ROOT = fileURLToPath(new URL("../", import.meta.url));
const TYPES = { ".html": "text/html", ".css": "text/css", ".js": "text/javascript", ".webp": "image/webp", ".svg": "image/svg+xml", ".woff2": "font/woff2", ".png": "image/png" };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function open({ width = 1440, height = 900, scale = 2, theme = "light", before, clips = {} } = {}) {
  const server = http.createServer((q, r) => {
    const clip = clips[new URL(q.url, "http://x").pathname.slice(1)]; // a page made up for one picture
    if (q.url === "/favicon.ico") return r.writeHead(204).end();
    if (clip) return r.writeHead(200, { "content-type": "text/html" }).end(clip);
    const file = path.join(ROOT, decodeURIComponent(new URL(q.url, "http://x").pathname).replace(/\/$/, "/index.html"));
    if (!file.startsWith(ROOT) || !fs.existsSync(file)) return r.writeHead(404).end();
    r.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
    fs.createReadStream(file).pipe(r);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  const gpu = process.env.NO_GPU ? [] : ["--use-angle=vulkan", "--enable-features=Vulkan", "--ignore-gpu-blocklist"];
  const browser = await puppeteer.launch({
    executablePath: process.env.CHROME || "/usr/bin/google-chrome",
    args: ["--no-first-run", "--hide-scrollbars", "--force-color-profile=srgb", "--blink-settings=primaryHoverType=2,availableHoverTypes=2,primaryPointerType=4,availablePointerTypes=4", ...gpu],
    defaultViewport: { width, height, deviceScaleFactor: scale },
  });
  const page = await browser.newPage();
  const wrong = [];
  page.on("pageerror", (e) => wrong.push(String(e)));
  page.on("console", (m) => m.type() === "error" && wrong.push(m.text()));
  await page.evaluateOnNewDocument((t) => { try { localStorage.setItem("lg-theme", t); } catch {} }, theme);
  if (before) await page.evaluateOnNewDocument(before);
  const url = `http://127.0.0.1:${server.address().port}/`;
  return { page, url, wrong, close: async () => (await browser.close(), server.close()) };
}
