// 用 Canvas 畫的 VS Code 深色介面（Windows 版的樣子，不放官方標誌；圖示來自 @vscode/codicons）
import { CUE, PROMPT, backOut, ease, lerp, smooth, span, typingAt } from "./timeline.js";

export const EW = 2880;
export const EH = 1800;
const UI = '"Segoe UI", "Microsoft JhengHei UI", "Microsoft JhengHei", sans-serif';
const MONO = 'Consolas, "Microsoft JhengHei UI", monospace';
const ICON = "codicon";
const [SIDE, EDIT, CHAT] = [104, 470, 1728];
const [TOP, BOTTOM, PANEL] = [76, EH - 50, 1396];
const C = { bg: "#1f1f1f", side: "#181818", line: "#2b2b2b", text: "#cccccc", dim: "#8b8b8b", blue: "#0078d4", green: "#73c991" };

const CODE = [
  'import * as THREE from "three";',
  'import { World } from "./world.js";',
  "",
  "// 月光谷：四個區域，四種史萊姆",
  "const valley = new World({",
  '  name: "月光谷",',
  '  regions: ["森林", "海岸", "火山", "雪原"],',
  "});",
  "",
  "export class Slime {",
  "  constructor(color) {",
  "    this.color = color;",
  "    this.soft = 0.92;",
  "  }",
  "",
  "  squish(force) {",
  "    this.scale.x = 1 - force;",
  "    this.scale.y = 1 + force * 0.4;",
  "    this.bounceBack();",
  "  }",
  "}",
  "",
  'valley.add(new Slime("mint"));',
];
const RULES = [
  [/^\/\/.*/, "#6a9955"],
  [/^"[^"]*"/, "#ce9178"],
  [/^(import|from|export|as)\b/, "#c586c0"],
  [/^(const|new|class|constructor|this)\b/, "#569cd6"],
  [/^(World|Slime|THREE)\b/, "#4ec9b0"],
  [/^[a-zA-Z]+(?=\()/, "#dcdcaa"],
  [/^\d+(\.\d+)?/, "#b5cea8"],
  [/^[a-zA-Z]+/, "#9cdcfe"],
  [/^[{}()[\]]/, "#ffd700"],
  [/^\s+/, "#fff"],
  [/^./, "#d4d4d4"],
];
function tokens(line) {
  const out = [];
  while (line) {
    const [re, color] = RULES.find(([r]) => r.test(line));
    const s = line.match(re)[0];
    out.push([s, color]);
    line = line.slice(s.length);
  }
  return out;
}
const TOKENS = CODE.map(tokens);
const CODE_LEN = CODE.reduce((n, l) => n + l.length + 1, 0);

async function loadIcons() {
  const base = "/video/node_modules/@vscode/codicons/dist/";
  const face = new FontFace(ICON, `url(${base}codicon.ttf)`);
  document.fonts.add(await face.load());
  const css = await (await fetch(`${base}codicon.css`)).text();
  const map = {};
  for (const m of css.matchAll(/\.codicon-([\w-]+):before\s*\{\s*content:\s*"\\([0-9a-f]+)"/g)) map[m[1]] = String.fromCodePoint(parseInt(m[2], 16));
  return map;
}

export async function createEditor() {
  const glyph = await loadIcons();
  const canvas = document.createElement("canvas");
  canvas.width = EW;
  canvas.height = EH;
  const c = canvas.getContext("2d");
  const rect = (x, y, w, h, fill, r = 0, stroke, lw = 2) => {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    if (fill) {
      c.fillStyle = fill;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = lw;
      c.stroke();
    }
  };
  const text = (s, x, y, size, color = C.text, font = UI, weight = 400) => {
    c.font = `${weight} ${size}px ${font}`;
    c.fillStyle = color;
    c.fillText(s, x, y);
    return c.measureText(s).width;
  };
  const icon = (name, x, y, size, color = C.text) => {
    if (!glyph[name]) throw new Error(`沒有這個圖示：${name}`);
    return text(glyph[name], x, y, size, color, ICON);
  };
  const right = (s, x, y, size, color, font = UI) => {
    c.font = `400 ${size}px ${font}`;
    text(s, x - c.measureText(s).width, y, size, color, font);
  };
  const clip = (x, y, w, h, fn) => {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    fn();
    c.restore();
  };
  const FILE = { js: ["JS", "#cbcb41"], html: ["<>", "#e37933"], css: ["#", "#519aba"], json: ["{}", "#cbcb41"], md: ["i", "#519aba"] };
  const fileIcon = (name, x, y, s = 24) => {
    const [t, k] = FILE[name.split(".").pop()];
    text(t, x, y, s, k, MONO, 700);
  };

  /** 畫第 f 幀，回傳遊戲視窗在螢幕上的範圍（0–1，原點左下），沒有就是 null */
  function draw(f) {
    c.textBaseline = "middle";
    rect(0, 0, EW, EH, C.bg);
    drawTitleBar();
    drawActivity();
    drawExplorer(f);
    drawEditor(f);
    drawTerminal(f);
    drawChat(f);
    drawStatus(f);
    return drawPreview(f);
  }

  function drawTitleBar() {
    rect(0, 0, EW, TOP, C.side);
    let x = 34;
    for (const m of ["檔案(F)", "編輯(E)", "選取項目(S)", "檢視(V)", "移至(G)", "執行(R)", "終端機(T)", "說明(H)"]) x += text(m, x, 39, 25) + 30;
    icon("arrow-left", 1130, 39, 30, C.dim);
    icon("arrow-right", 1180, 39, 30, "#5a5a5a");
    rect(1236, 14, 720, 48, "#252526", 10, "#3c3c3c");
    icon("search", 1500, 39, 26, C.dim);
    text("slime-game", 1538, 38, 25);
    ["layout-sidebar-left", "layout-panel", "layout-sidebar-right"].forEach((n, i) => icon(n, 2400 + i * 54, 39, 30));
    ["chrome-minimize", "chrome-maximize", "chrome-close"].forEach((n, i) => icon(n, 2620 + i * 88, 39, 28));
    rect(0, TOP - 2, EW, 2, C.line);
  }

  function drawActivity() {
    rect(0, TOP, SIDE, BOTTOM - TOP, C.side);
    rect(SIDE - 2, TOP, 2, BOTTOM - TOP, C.line);
    rect(0, TOP + 8, 4, 84, C.blue);
    ["files", "search", "source-control", "debug-alt", "extensions"].forEach((n, i) => icon(n, 28, TOP + 52 + i * 98, 48, i ? "#868686" : "#d7d7d7"));
    rect(58, TOP + 252, 34, 34, C.blue, 17);
    text("4", 68, TOP + 270, 21, "#fff");
    ["account", "settings-gear"].forEach((n, i) => icon(n, 28, BOTTOM - 150 + i * 98, 48, "#868686"));
  }

  function drawExplorer(f) {
    rect(SIDE, TOP, EDIT - SIDE, BOTTOM - TOP, C.side);
    rect(EDIT - 2, TOP, 2, BOTTOM - TOP, C.line);
    text("檔案總管", SIDE + 34, TOP + 38, 23);
    icon("ellipsis", EDIT - 56, TOP + 38, 28);
    icon("chevron-down", SIDE + 8, TOP + 96, 26);
    text("SLIME-GAME", SIDE + 38, TOP + 96, 23, C.text, UI, 700);
    const made = (n) => f >= CUE.code + n * 9;
    const rows = [
      ["dir", "public", 0], ["dir", "src", 0, true],
      ...(made(0) ? [["js", "slime.js", 1]] : []), ...(made(2) ? [["js", "valley.js", 1]] : []), ...(made(1) ? [["js", "world.js", 1]] : []),
      ["html", "index.html", 0], ["json", "package.json", 0], ["md", "README.md", 0], ["css", "style.css", 0],
    ];
    rows.forEach(([kind, name, depth, open], i) => {
      const y = TOP + 144 + i * 46;
      const x = SIDE + 14 + depth * 26;
      const fresh = depth === 1;
      if (name === "slime.js") rect(SIDE, y - 23, EDIT - SIDE - 2, 46, "#37373d");
      if (kind === "dir") {
        icon(open ? "chevron-down" : "chevron-right", x, y, 26);
        text(name, x + 34, y, 27, open && made(0) ? C.green : C.text);
      } else {
        fileIcon(name, x + 4, y, 23);
        text(name, x + 44, y, 27, fresh ? C.green : C.text);
        if (fresh) text("U", EDIT - 44, y, 24, C.green);
      }
    });
    ["大綱", "時間表"].forEach((s, i) => {
      const y = BOTTOM - 74 + i * 48;
      rect(SIDE, y - 24, EDIT - SIDE - 2, 2, C.line);
      icon("chevron-right", SIDE + 8, y, 26);
      text(s, SIDE + 38, y, 23, C.text, UI, 700);
    });
  }

  function drawEditor(f) {
    const w = CHAT - EDIT;
    rect(EDIT, TOP, w, 70, C.side);
    const coding = f >= CUE.code;
    const tabs = coding ? ["slime.js", "index.html"] : ["index.html"];
    let x = EDIT;
    tabs.forEach((n, i) => {
      const tw = 270;
      if (!i) {
        rect(x, TOP, tw, 72, C.bg);
        rect(x, TOP, tw, 3, C.blue);
      }
      fileIcon(n, x + 24, TOP + 37, 23);
      text(n, x + 64, TOP + 36, 27, i ? C.dim : n === "slime.js" ? C.green : "#fff");
      icon(!i && coding && f < CUE.codeEnd ? "circle-filled" : "close", x + tw - 46, TOP + 37, 26, i ? C.dim : C.text);
      rect(x + tw, TOP, 2, 70, C.line);
      x += tw + 2;
    });
    icon("split-horizontal", CHAT - 108, TOP + 37, 30);
    icon("ellipsis", CHAT - 58, TOP + 37, 30);
    let bx = EDIT + 24;
    const crumbs = coding ? ["src", "slime.js", "Slime"] : ["index.html", "html", "body"];
    crumbs.forEach((s, i) => {
      bx += text(s, bx, TOP + 94, 23, C.dim) + 8;
      if (i < crumbs.length - 1) bx += icon("chevron-right", bx, TOP + 95, 22, C.dim) + 8;
    });

    clip(EDIT, TOP + 116, w, PANEL - TOP - 116, () => {
      if (coding) drawCode(f);
      else drawHtml();
    });
  }

  const ROW = 50;
  const Y0 = TOP + 146;
  function gutter(i, on) {
    right(String(i + 1), EDIT + 82, Y0 + i * ROW, 32, on ? "#ccc" : "#6e7681", MONO);
  }

  function drawHtml() {
    // 還沒開始之前：一個幾乎空白的網頁
    [["<!doctype html>", "#808080"], ['<html lang="zh-Hant-TW">', "#569cd6"], ["  <head>", "#569cd6"], ['    <meta charset="utf-8" />', "#569cd6"], ["    <title>我的新遊戲</title>", "#569cd6"],
     ["  </head>", "#569cd6"], ["  <body>", "#569cd6"], ["    <!-- 要做什麼好呢？ -->", "#6a9955"], ["  </body>", "#569cd6"], ["</html>", "#569cd6"]].forEach(([s, k], i) => {
      if (i === 7) rect(EDIT + 104, Y0 + i * ROW - 25, CHAT - EDIT - 260, 50, null, 0, "#303031");
      gutter(i, i === 7);
      text(s, EDIT + 118, Y0 + i * ROW, 34, k, MONO);
    });
  }

  function drawCode(f) {
    let left = Math.floor(CODE_LEN * span(f, CUE.code, CUE.codeEnd));
    const typing = left < CODE_LEN;
    let cursor = null;
    // 縮排線
    for (let i = 0; i < CODE.length; i++) {
      const pad = CODE[i] ? CODE[i].match(/^ */)[0].length : i > 9 && i < 20 ? 2 : 0;
      for (let k = 0; k < pad; k += 2) if (i * 25 < left) rect(EDIT + 119 + k * 18.7, Y0 + i * ROW - 25, 2, ROW, "#363636");
    }
    TOKENS.forEach((tk, i) => {
      if (left <= 0) return;
      const y = Y0 + i * ROW;
      let x = EDIT + 118;
      let mx = CHAT - 136;
      gutter(i, false);
      // 新增的行：左邊一條綠線
      rect(EDIT + 92, y - 25, 6, ROW, "#2ea043");
      for (const [s, color] of tk) {
        const part = s.slice(0, Math.max(0, left));
        left -= s.length;
        if (!part) continue;
        x += text(part, x, y, 34, color, MONO);
        if (part.trim()) {
          c.globalAlpha = 0.6;
          rect(mx, Y0 - 20 + i * 8, part.length * 2.7, 4, color);
          c.globalAlpha = 1;
        }
        mx += part.length * 2.7;
      }
      left -= 1;
      cursor = { x, y, i };
    });
    if (!cursor) return;
    const { x, y, i } = cursor;
    rect(EDIT + 104, y - 25, CHAT - EDIT - 260, ROW, null, 0, "#303031");
    gutter(i, true);
    if (typing) {
      const g = c.createRadialGradient(x, y, 0, x, y, 130);
      g.addColorStop(0, "rgba(115,224,169,.4)");
      g.addColorStop(1, "rgba(115,224,169,0)");
      c.fillStyle = g;
      c.fillRect(x - 130, y - 130, 260, 260);
    }
    rect(x + 2, y - 21, 4, 42, "#aeafad");
  }

  function drawTerminal(f) {
    const w = CHAT - EDIT;
    rect(EDIT, PANEL, w, BOTTOM - PANEL, C.side);
    rect(EDIT, PANEL, w, 2, C.line);
    let x = EDIT + 36;
    ["問題", "輸出", "偵錯主控台", "終端機"].forEach((s, i) => {
      const tw = text(s, x, PANEL + 36, 24, i === 3 ? "#e7e7e7" : C.dim);
      if (i === 3) rect(x - 4, PANEL + 58, tw + 8, 3, C.blue);
      x += tw + 44;
    });
    icon("terminal-powershell", CHAT - 330, PANEL + 36, 26);
    text("powershell", CHAT - 296, PANEL + 36, 24);
    ["add", "trash", "close"].forEach((n, i) => icon(n, CHAT - 152 + i * 46, PANEL + 36, 27));
    const step = (n) => f >= CUE.code + n;
    const rows = [[["PS C:\\slime-game> ", "#ccc"], ...(step(24) ? [["npm run build", "#e5e510"]] : [])]];
    if (step(30)) rows.push([["✓ ", "#23d18b"], ["42 modules transformed.", "#ccc"]]);
    if (step(35)) rows.push([["✓ ", "#23d18b"], ["built in 1.42s", "#23d18b"]]);
    if (step(41)) rows.push([["➜ ", "#23d18b"], ["https://slime.iosoftware.ai/", "#29b8db"]]);
    if (step(44)) rows.push([["PS C:\\slime-game> ", "#ccc"]]);
    rows.forEach((r, i) => {
      let tx = EDIT + 36;
      for (const [s, k] of r) tx += text(s, tx, PANEL + 98 + i * 46, 31, k, MONO);
      if (i === rows.length - 1) rect(tx + 2, PANEL + 80 + i * 46, 16, 36, "#ccc");
    });
  }

  function drawStatus(f) {
    rect(0, BOTTOM, EW, 50, C.side);
    rect(0, BOTTOM, EW, 2, C.line);
    rect(0, BOTTOM + 2, 72, 48, C.blue);
    const y = BOTTOM + 26;
    icon("remote", 22, y, 28, "#fff");
    icon("git-branch", 96, y, 26);
    text("main*", 128, y - 1, 24);
    icon("sync", 212, y, 26);
    icon("error", 270, y, 26);
    text("0", 302, y - 1, 24);
    icon("warning", 332, y, 26);
    text("0", 364, y - 1, 24);
    text(f >= CUE.code ? "第 23 行，第 31 欄      空格: 2      UTF-8      LF      {} JavaScript" : "第 8 行，第 27 欄      空格: 2      UTF-8      LF      <> HTML", 1900, y - 1, 24);
    icon("bell", EW - 54, y, 26);
  }

  // ───── 聊天面板 ─────
  const INPUT = { x: CHAT + 34, w: EW - CHAT - 68, y: 1370, h: 350 };
  function drawChat(f) {
    const x = CHAT;
    rect(x, TOP, EW - x, BOTTOM - TOP, C.side);
    rect(x, TOP, 2, BOTTOM - TOP, C.line);
    text("聊天", x + 40, TOP + 38, 27, "#e7e7e7");
    ["add", "history", "settings-gear", "ellipsis", "close"].forEach((n, i) => icon(n, EW - 300 + i * 54, TOP + 38, 31));
    const sent = ease(f, CUE.enter + 2, CUE.enter + 9);
    if (sent < 1) {
      c.globalAlpha = 1 - sent;
      drawWelcome();
      c.globalAlpha = 1;
    }
    if (sent > 0) drawReply(f, sent);
    drawInput(f, sent);
  }

  function drawWelcome() {
    const x = CHAT + 58;
    icon("comment-discussion", x - 4, 340, 100, "#6d6d6d");
    text("今天想做什麼？", x, 476, 60, "#e7e7e7", UI, 600);
    text("描述你的想法，一起把它做出來。", x, 548, 36, C.dim);
    text("最近的聊天", x, 642, 32, C.dim);
    [["方塊鬥技場：加上手槍和衝刺", "arena.js", "+214", "-36"], ["等天光：第 8 波整層停電", "waves.js", "+158", "-20"], ["太空接星星：手機也能玩", "stars.js", "+92", "-11"]].forEach(([s, n, a, d], i) => {
      const y = 680 + i * 146;
      rect(x - 14, y, EW - CHAT - 88, 130, i ? "#1f1f1f" : "#262626", 14, C.line);
      icon("pass", x + 12, y + 44, 38, C.green);
      text(s, x + 66, y + 42, 40, "#e0e0e0");
      const w = text(n, x + 66, y + 95, 30, C.dim, MONO);
      const aw = text(a, x + 90 + w, y + 95, 30, "#4ac26b", MONO);
      text(d, x + 108 + w + aw, y + 95, 30, "#f47067", MONO);
      icon("chevron-right", EW - 118, y + 66, 34, C.dim);
    });
    ["做一款新遊戲", "解釋這段程式", "找出問題"].reduce((px, s, i) => {
      c.font = `400 34px ${UI}`;
      const w = c.measureText(s).width + 88;
      rect(px, 1262, w, 68, null, 34, "#454545");
      icon(["sparkle", "book", "bug"][i], px + 20, 1296, 34, "#4daafc");
      text(s, px + 62, 1295, 34);
      return px + w + 18;
    }, x - 14);
  }

  function drawInput(f, sent) {
    const { x, y, w, h } = INPUT;
    const { done, composing, active } = typingAt(f);
    const focus = f > 236;
    rect(x, y, w, h, "#313131", 14, focus ? C.blue : "#3c3c3c", 3);
    rect(x + 24, y + 22, 262, 52, null, 8, "#4a4a4a");
    fileIcon("index.html", x + 38, y + 49, 26);
    text("index.html", x + 80, y + 47, 30);
    const ty = y + 146;
    const live = sent <= 0;
    const s = live ? done : "";
    let tx = x + 32;
    if (s) tx += text(s, tx, ty, 82, "#ffffff", UI);
    else if (!composing) text("描述要建置的內容", tx + 10, ty, 58, "#7d7d7d");
    if (composing && live) {
      const cw = text(composing.bopomofo, tx, ty, composing.picked ? 82 : 54, "#fff", UI);
      rect(tx, ty + 50, cw, 4, "#fff");
      tx += cw;
    }
    if (focus && (active || Math.floor(f / 15) % 2 === 0)) rect(tx + 4, ty - 48, 5, 96, "#fff");
    const by = y + h - 48;
    icon("add", x + 28, by, 38);
    icon("agent", x + 92, by, 38);
    let mx = x + 140 + text("代理程式", x + 140, by - 1, 33);
    icon("chevron-down", mx + 6, by, 28);
    mx += 66;
    mx += text("自動", mx, by - 1, 33);
    icon("chevron-down", mx + 6, by, 28);
    icon("mic", x + w - 142, by, 38);
    const ready = live && s;
    const press = f >= CUE.enter - 1 && f < CUE.enter + 6;
    rect(x + w - 82, by - 30, 60, 60, press ? "#73e0a9" : ready ? C.blue : "#3e3e3e", 10);
    icon(sent > 0 && f < CUE.codeEnd ? "debug-stop" : "arrow-up", x + w - 70, by, 38, ready || press || sent > 0 ? "#fff" : "#777");

    // 注音輸入法的選字窗
    if (composing && live && !composing.picked && composing.words) {
      const list = [...composing.words];
      const cx = Math.min(tx - 60, EW - 60 - list.length * 104);
      const cy = ty - 176;
      c.shadowColor = "rgba(0,0,0,.6)";
      c.shadowBlur = 30;
      rect(cx, cy, list.length * 104 + 16, 104, "#2c2c2c", 14, "#4a4a4a");
      c.shadowBlur = 0;
      list.forEach((k, i) => {
        if (!i) rect(cx + 8, cy + 8, 104, 88, "#0a5a9c", 10);
        text(String(i + 1), cx + 20 + i * 104, cy + 54, 26, "#a0a0a0");
        text(k, cx + 44 + i * 104, cy + 51, 54, "#fff");
      });
    }
  }

  function drawReply(f, sent) {
    const x = CHAT + 44;
    c.globalAlpha = sent;
    const by = lerp(1160, 470, sent);
    c.font = `400 60px ${UI}`;
    const bw = c.measureText(PROMPT).width + 72;
    rect(EW - 44 - bw, by, bw, 112, "#0e4775", 18);
    text(PROMPT, EW - 44 - bw + 36, by + 55, 60, "#fff");
    const at = (n) => ease(f, CUE.enter + n, CUE.enter + n + 5);
    c.globalAlpha = at(9);
    icon("sparkle", x, 660, 50, "#73e0a9");
    text("好，先搭月光谷，再做會彈的史萊姆。", x + 66, 658, 43, "#e0e0e0");
    [["slime.js", "+186", 14], ["world.js", "+240", 22], ["valley.js", "+312", 32]].forEach(([n, a, t], i) => {
      const y = 736 + i * 104;
      c.globalAlpha = at(t);
      rect(x, y, EW - CHAT - 88, 88, "#1f1f1f", 12, C.line);
      const done = f > CUE.enter + t + 12;
      if (done) icon("check", x + 24, y + 46, 40, C.green);
      else {
        c.save();
        c.translate(x + 44, y + 44);
        c.rotate(f * 0.35);
        c.beginPath();
        c.arc(0, 0, 15, 0, 4.6);
        c.strokeStyle = "#4daafc";
        c.lineWidth = 4;
        c.stroke();
        c.restore();
      }
      const w = text(done ? "已建立 " : "正在建立 ", x + 84, y + 43, 38, C.dim);
      const nw = text(n, x + 84 + w, y + 44, 38, "#e0e0e0", MONO);
      if (done) text(a, x + 108 + w + nw, y + 44, 36, "#4ac26b", MONO);
    });
    c.globalAlpha = at(44);
    icon("terminal", x + 24, 1098, 38);
    text("已執行 npm run build", x + 84, 1096, 38, C.dim);
    c.globalAlpha = 1;
  }

  // ───── 瀏覽器預覽 ─────
  function drawPreview(f) {
    if (f < CUE.preview) return null;
    const pop = backOut(span(f, CUE.preview, CUE.preview + 10));
    const full = smooth(span(f, CUE.previewFull, CUE.previewFullEnd));
    const s = 0.55 + 0.45 * pop;
    const bar = 178 * s;
    const w = lerp(1080 * s, EW, full);
    const h = lerp(1060 * s, EH, full);
    const px = (EW - w) / 2;
    const py = lerp(900 + bar / 2 - h / 2, 0, full);
    if (full < 1) {
      c.shadowColor = "rgba(0,0,0,.75)";
      c.shadowBlur = 90;
      rect(px - 4, py - bar, w + 8, h + bar + 4, "#202124", [18, 18, 0, 0]);
      c.shadowBlur = 0;
      c.save();
      c.translate(px, py - bar);
      c.scale(s, s);
      const W = w / s;
      rect(18, 14, 440, 64, "#35363a", [16, 16, 0, 0]);
      rect(40, 32, 30, 30, "#73e0a9", [15, 15, 6, 6]);
      text("史萊姆捏捏工坊", 86, 47, 32, "#e8eaed");
      icon("close", 412, 48, 28, "#bbb");
      icon("add", 480, 48, 32, "#bbb");
      ["chrome-minimize", "chrome-maximize", "chrome-close"].forEach((n, i) => icon(n, W - 200 + i * 66, 44, 26, "#ccc"));
      rect(0, 78, W, 100, "#35363a");
      ["arrow-left", "arrow-right", "refresh"].forEach((n, i) => icon(n, 24 + i * 58, 129, 38, i === 1 ? "#777" : "#ddd"));
      rect(206, 92, W - 236, 72, "#202124", 36);
      icon("lock", 232, 128, 32, "#9aa0a6");
      text("slime.iosoftware.ai", 278, 126, 48, "#e8eaed");
      c.restore();
    }
    return { x0: px / EW, x1: (px + w) / EW, y0: 1 - (py + h) / EH, y1: 1 - py / EH };
  }

  return { canvas, draw };
}
