// 用法：
//   node render.mjs            算出整支影片與封面，放進 public/video/
//   node render.mjs --serve    開預覽頁，可以拖曳時間軸
//   node render.mjs --stills   輸出 各鏡分鏡圖到 video/out/
//   node render.mjs --sheet 424,425,426   把指定的幀排成一張圖
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createReadStream, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { dirname, extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";
import ffmpeg from "ffmpeg-static";
import puppeteer from "puppeteer-core";
import { CUE, FPS, FRAMES, SHOTS } from "./timeline.js";

const here = dirname(fileURLToPath(import.meta.url));
const root = dirname(here);
const out = join(here, "out");
const publicDir = join(root, "public", "video");
const FONT = process.env.FILM_FONT ?? "C:/Windows/Fonts/NotoSansTC-VF.ttf";
const CHROME =
  process.env.CHROME_PATH ??
  ["C:/Program Files/Google/Chrome/Application/chrome.exe", "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"].find(existsSync);
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".webp": "image/webp", ".ttf": "font/ttf" };

let sink = null; // 影片模式時是 ffmpeg 的輸入
const server = createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (req.method === "POST" && url.pathname === "/frame") {
    const parts = [];
    for await (const p of req) parts.push(p);
    const data = Buffer.concat(parts);
    const name = url.searchParams.get("name");
    if (name) writeFileSync(join(out, name.replace(/[^\w.-]/g, "")), data);
    else if (!sink.write(data)) await once(sink, "drain");
    return res.end("ok");
  }
  const path = url.pathname === "/font.ttf" ? FONT : normalize(join(root, decodeURIComponent(url.pathname)));
  if ((path !== FONT && !path.startsWith(root + sep)) || !existsSync(path) || !extname(path)) return res.writeHead(404).end();
  res.writeHead(200, { "content-type": TYPES[extname(path)] ?? "application/octet-stream", "cache-control": "no-store" });
  createReadStream(path).pipe(res);
});
server.listen(process.argv.includes("--serve") ? 4173 : 0, "127.0.0.1");
await once(server, "listening");
const page_url = `http://127.0.0.1:${server.address().port}/video/preview.html`;

if (process.argv.includes("--serve")) {
  console.log(`預覽：${page_url}（Ctrl+C 結束）`);
} else {
  mkdirSync(out, { recursive: true });
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 600000, args: ["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu"] });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("console", (m) => ["error", "warn"].includes(m.type()) && console.log(`[${m.type()}]`, m.text().slice(0, 600)));
    page.on("pageerror", (e) => errors.push(e) && console.error(e));
    await page.goto(page_url);
    await page.waitForFunction("window.ready", { timeout: 90000 }).catch((e) => {
      throw errors[0] ?? e;
    });
    const i = process.argv.indexOf("--sheet");
    if (i > 0) {
      await page.evaluate((f) => film.sheet(f, "sheet.png"), process.argv[i + 1].split(",").map(Number));
    } else if (process.argv.includes("--stills")) {
      await page.evaluate((f) => film.sheet(f, "storyboard.png"), SHOTS.map((s) => s.still));
      for (const s of SHOTS) await page.evaluate((f, n) => film.send(f, n), s.still, `shot-${String(s.no).padStart(2, "0")}.png`);
    } else {
      mkdirSync(publicDir, { recursive: true });
      const args = ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", FPS, "-c:v", "png", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-c:v", "libx264", "-preset", "slow", "-crf", process.env.CRF ?? "24", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-movflags", "+faststart", join(publicDir, "hero.mp4")];
      const enc = spawn(ffmpeg, args.map(String), { stdio: ["pipe", "inherit", "inherit"] });
      sink = enc.stdin;
      for (let f = 0; f < FRAMES; f++) {
        await page.evaluate((n) => film.send(n), f);
        if (f % 60 === 0) console.log(`${f}/${FRAMES}`);
      }
      sink.end();
      const [code] = await once(enc, "close");
      if (code) throw new Error(`ffmpeg 結束代碼 ${code}`);
      await page.evaluate((f) => film.send(f, "hero-poster.webp"), CUE.idea + 14);
      const { copyFileSync } = await import("node:fs");
      copyFileSync(join(out, "hero-poster.webp"), join(publicDir, "hero-poster.webp"));
      console.log("完成：public/video/hero.mp4、hero-poster.webp");
    }
  } finally {
    await browser.close();
    server.close();
  }
}
