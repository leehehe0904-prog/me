"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type ReactNode } from "react";
import slimeCover from "@/assets/shots/slime-1.webp";
import { translator } from "@/lib/i18n";
import { useLang } from "@/lib/useLang";
import styles from "./IntroAnimation.module.css";

/**
 * 動畫自我介紹：小男孩坐在電腦前，在 VS Code 裡打字請 AI 做遊戲，
 * 遊戲在螢幕上跑起來，鏡頭再穿進螢幕裡。整個場景是一張 SVG，鏡頭移動是縮放同一個 <g>。
 */

const GAME_URL = "https://slime.iosoftware.ai/";
type Phase = "idle" | "typing" | "building" | "running" | "zoom" | "done";
const NEXT: Partial<Record<Phase, [Phase, number]>> = {
  building: ["running", 2400],
  running: ["zoom", 1300],
  zoom: ["done", 2300],
};

/** 編輯器裡的程式碼：每一行是 [縮排, [長度, 顏色]…] */
const CODE: [number, ...[number, string][]][] = [
  [0, [34, "#c586c0"], [52, "#9cdcfe"], [30, "#ce9178"]],
  [0, [30, "#569cd6"], [44, "#4fc1ff"], [58, "#dcdcaa"]],
  [0, [48, "#569cd6"], [70, "#dcdcaa"]],
  [14, [36, "#9cdcfe"], [64, "#4ec9b0"]],
  [14, [56, "#9cdcfe"], [28, "#b5cea8"]],
  [14, [30, "#c586c0"], [80, "#9cdcfe"]],
  [28, [66, "#dcdcaa"], [34, "#ce9178"]],
  [28, [44, "#dcdcaa"], [22, "#b5cea8"]],
  [14, [90, "#6a9955"]],
  [14, [52, "#9cdcfe"], [48, "#dcdcaa"]],
  [0, [40, "#c586c0"], [60, "#4ec9b0"]],
];

/** head：標題和說明，桌機放在動畫左邊 */
export default function IntroAnimation({ head }: { head: ReactNode }) {
  const t = translator(useLang());
  const ask = t("生成一個史萊姆捏捏遊戲", "Make a squishy slime game");
  const total = ask.length + GAME_URL.length;

  const [phase, setPhase] = useState<Phase>("idle");
  const [typed, setTyped] = useState(0);
  const stage = useRef<HTMLDivElement>(null);

  const play = () => {
    // 系統設定「減少動態效果」時，直接看結果
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(total);
      setPhase("done");
      return;
    }
    setTyped(0);
    setPhase("typing");
  };

  // 捲到這裡才開始播
  const playRef = useRef(play);
  useEffect(() => {
    playRef.current = play;
  });
  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        playRef.current();
      },
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (phase === "typing") {
      const id = setTimeout(
        () => (typed < total ? setTyped(typed + 1) : setPhase("building")),
        typed === 0 ? 900 : typed < total ? 75 : 500,
      );
      return () => clearTimeout(id);
    }
    const next = NEXT[phase];
    if (!next) return;
    const id = setTimeout(() => setPhase(next[0]), next[1]);
    return () => clearTimeout(id);
  }, [phase, typed, total]);

  const line1 = ask.slice(0, typed);
  const line2 = GAME_URL.slice(0, Math.max(0, typed - ask.length));
  const steps: { on: Phase[]; label: string }[] = [
    { on: ["idle", "typing"], label: t("打出想法", "Type the idea") },
    { on: ["building"], label: t("AI 寫程式", "AI writes code") },
    { on: ["running"], label: t("遊戲跑起來", "The game runs") },
    { on: ["zoom", "done"], label: t("走進遊戲", "Step inside") },
  ];

  return (
    <div className={styles.wrap}>
      <div className={styles.intro}>{head}</div>
      <div ref={stage} className={styles.stage} data-phase={phase}>
        <svg
          viewBox="0 0 1600 900"
          className={styles.svg}
          role="img"
          aria-label={t(
            "動畫：穿白色衣服和白色褲子的小男孩坐在電腦前，在 VS Code 裡打字請 AI 生成史萊姆捏捏遊戲，接著鏡頭穿進螢幕裡的遊戲。",
            "Animation: a boy in a white shirt and white trousers sits at a computer and types in VS Code, asking AI to make a squishy slime game. The camera then moves through the screen into the game.",
          )}
        >
          <defs>
            <clipPath id="intro-screen">
              <rect x="760" y="210" width="640" height="360" />
            </clipPath>
            <radialGradient id="intro-glow">
              <stop offset="0" stopColor="#ffe2a8" stopOpacity="0.5" />
              <stop offset="1" stopColor="#ffe2a8" stopOpacity="0" />
            </radialGradient>
          </defs>

          <g className={styles.camera}>
            {/* 房間 */}
            <rect width="1600" height="900" fill="#2f5d5a" />
            <rect y="760" width="1600" height="140" fill="#8a5d3b" />
            <rect y="752" width="1600" height="12" fill="#6d472c" />
            <circle cx="300" cy="200" r="330" fill="url(#intro-glow)" />
            {/* 窗戶 */}
            <g>
              <rect x="110" y="110" width="250" height="290" rx="8" fill="#e8d9bd" />
              <rect x="124" y="124" width="222" height="262" fill="#1d3350" />
              <circle cx="286" cy="188" r="30" fill="#f6e3a8" />
              <circle cx="170" cy="170" r="3" fill="#fff" />
              <circle cx="212" cy="246" r="3" fill="#fff" />
              <circle cx="160" cy="320" r="3" fill="#fff" />
              <circle cx="310" cy="290" r="3" fill="#fff" />
              <path d="M235 124v262M124 255h222" stroke="#e8d9bd" strokeWidth="10" />
            </g>

            {/* 椅子 */}
            <g fill="#c8381f">
              <rect x="392" y="470" width="30" height="230" rx="14" />
              <rect x="396" y="690" width="240" height="30" rx="14" />
            </g>
            <path d="M516 720v90M436 836l80-30 80 30" fill="none" stroke="#33302b" strokeWidth="14" strokeLinecap="round" />

            {/* 小男孩：白色衣服、白色褲子 */}
            <g className={styles.boy}>
              {/* 褲子 */}
              <path
                d="M455 640h120c60 0 126 2 148 14 20 11 22 34 20 60l-8 102h-62l-4-86H480c-40 0-50-50-25-90z"
                fill="#f1f1ec"
              />
              <path d="M560 728h108" stroke="#cfd2cc" strokeWidth="4" strokeLinecap="round" />
              {/* 鞋子 */}
              <path d="M668 812h70c26 4 44 14 46 32H668z" fill="#c8381f" />
              <rect x="666" y="838" width="120" height="10" rx="5" fill="#fff" />
              {/* 上衣 */}
              <path d="M466 470c14-34 118-34 134 0 16 50 14 130 6 196H452c-10-70-8-140 14-196z" fill="#fff" />
              <path d="M470 654c40 10 96 10 134 0" fill="none" stroke="#d5d8d2" strokeWidth="4" />
              {/* 脖子與頭 */}
              <rect x="512" y="418" width="46" height="44" rx="16" fill="#eab98f" />
              <path d="M506 446c10 20 48 20 58 0" fill="none" stroke="#d5d8d2" strokeWidth="6" />
              <g className={styles.head}>
                <ellipse cx="544" cy="342" rx="86" ry="88" fill="#f6cda6" />
                <path
                  d="M456 352c-14-70 22-118 88-120 58-2 92 34 88 84-20-4-34-16-42-30-14 20-40 30-70 30-6 18-14 26-24 30-10-10-26-2-22 14 2 10 10 16 18 16-2 12-6 18-12 20-14-8-20-24-24-44z"
                  fill="#2a211c"
                />
                <ellipse cx="478" cy="362" rx="13" ry="17" fill="#eebb92" />
                <g className={styles.eyes} fill="#2a211c">
                  <ellipse cx="560" cy="350" rx="7" ry="10" />
                  <ellipse cx="608" cy="350" rx="7" ry="10" />
                </g>
                <ellipse cx="546" cy="378" rx="13" ry="7" fill="#ef9f86" opacity="0.6" />
                <ellipse cx="614" cy="378" rx="10" ry="7" fill="#ef9f86" opacity="0.6" />
                <path d="M570 388c8 10 24 10 32 0" fill="none" stroke="#8a4a35" strokeWidth="5" strokeLinecap="round" />
              </g>
            </g>

            {/* 桌子 */}
            <rect x="620" y="636" width="900" height="26" rx="6" fill="#c08a54" />
            <path d="M1452 662v180" stroke="#9c6b3d" strokeWidth="22" />
            <path d="M800 662v180" stroke="#9c6b3d" strokeWidth="22" />

            {/* 螢幕 */}
            <path d="M1050 580h60l10 46h90v12H950v-12h90z" fill="#1c1c1e" />
            <rect x="742" y="192" width="676" height="396" rx="14" fill="#1c1c1e" />

            <g clipPath="url(#intro-screen)">
              <VsCode line1={line1} line2={line2} phase={phase} done={t("好！開始製作…", "OK! Building it…")} label={t("和 AI 對話", "Chat with AI")} />
              <image
                href={slimeCover.src}
                x="760"
                y="210"
                width="640"
                height="360"
                preserveAspectRatio="xMidYMid slice"
                className={styles.game}
              />
            </g>

            {/* 鍵盤、手 */}
            <rect x="676" y="620" width="216" height="18" rx="6" fill="#e9e6df" />
            <path d="M690 626h188" stroke="#b7b2a6" strokeWidth="4" strokeDasharray="12 5" />
            <g className={styles.arm}>
              <path d="M566 496c14 48 30 82 60 100l86 14" fill="none" stroke="#dfe2dc" strokeWidth="50" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M566 496c14 48 30 82 60 100l70 12" fill="none" stroke="#fff" strokeWidth="42" strokeLinecap="round" strokeLinejoin="round" />
              <ellipse cx="736" cy="612" rx="26" ry="18" fill="#f6cda6" />
            </g>
          </g>
        </svg>

        {phase === "done" ? (
          <div className={styles.end}>
            <p className={styles.endTitle}>{t("史萊姆捏捏工坊", "Squish Lab")}</p>
            <div className={styles.endActions}>
              <a href={GAME_URL} target="_blank" rel="noopener noreferrer" className={styles.go}>
                {t("進入遊戲", "Enter the game")} <span aria-hidden="true">↗</span>
              </a>
              <button type="button" className={styles.again} onClick={play}>
                {t("再看一次", "Watch again")}
              </button>
            </div>
          </div>
        ) : null}
        {/* 先把遊戲畫面載好，鏡頭穿進去時才不會閃一下 */}
        <Image src={slimeCover} alt="" className={styles.preload} />
      </div>

      <ol className={styles.steps}>
        {steps.map((s, i) => (
          <li key={s.label} data-on={s.on.includes(phase)}>
            <span>{i + 1}</span>
            {s.label}
          </li>
        ))}
      </ol>
      {/* 手機上螢幕裡的字太小，在下面再顯示一次 */}
      <p className={styles.prompt} aria-hidden="true">
        <span>&gt;</span> {line1}
        {line2 ? " " : ""}
        {line2}
        {phase === "typing" ? <i /> : null}
      </p>
    </div>
  );
}

/** 螢幕裡的 VS Code（640×360，左上角在 760,210） */
function VsCode({ line1, line2, phase, label, done }: { line1: string; line2: string; phase: Phase; label: string; done: string }) {
  const building = phase !== "idle" && phase !== "typing";
  return (
    <g transform="translate(760 210)">
      <rect width="640" height="360" fill="#1e1e1e" />
      <rect width="640" height="24" fill="#323233" />
      <circle cx="14" cy="12" r="4.5" fill="#ff5f57" />
      <circle cx="29" cy="12" r="4.5" fill="#febc2e" />
      <circle cx="44" cy="12" r="4.5" fill="#28c840" />
      <text x="320" y="16.5" textAnchor="middle" className={styles.vsTitle}>
        slime-game — Visual Studio Code
      </text>
      <rect y="24" width="30" height="320" fill="#333333" />
      {[42, 70, 98, 126].map((y, i) => (
        <rect key={y} x="9" y={y} width="12" height="14" rx="2" fill={i === 0 ? "#fff" : "#858585"} />
      ))}
      {/* 編輯器 */}
      <rect x="30" y="24" width="290" height="22" fill="#252526" />
      <rect x="30" y="24" width="90" height="22" fill="#1e1e1e" />
      <text x="42" y="39" className={styles.vsTab}>
        slime.js
      </text>
      <g className={styles.code} data-on={building}>
        {CODE.map(([indent, ...tokens], row) => {
          const y = 62 + row * 22;
          const starts = tokens.map((_, i) => 62 + indent + tokens.slice(0, i).reduce((n, [w]) => n + w + 7, 0));
          return (
            <g key={row} style={{ "--row": row } as React.CSSProperties}>
              {tokens.map(([w, color], i) => (
                <rect key={i} x={starts[i]} y={y} width={w} height="8" rx="4" fill={color} />
              ))}
            </g>
          );
        })}
      </g>
      {CODE.map((_, row) => (
        <text key={row} x="50" y={70 + row * 22} textAnchor="end" className={styles.vsNo}>
          {row + 1}
        </text>
      ))}
      {/* 對話 */}
      <rect x="320" y="24" width="320" height="320" fill="#252526" />
      <text x="336" y="48" className={styles.vsChat}>
        {label}
      </text>
      <rect x="334" y="62" width="292" height="78" rx="8" fill="#1e1e1e" stroke="#0078d4" strokeWidth="1.5" />
      <text x="346" y="90" className={styles.vsPrompt}>
        {line1}
        {phase === "typing" && !line2 ? <tspan className={styles.caret}>▏</tspan> : null}
      </text>
      <text x="346" y="120" className={styles.vsUrl}>
        {line2}
        {phase === "typing" && line2 ? <tspan className={styles.caret}>▏</tspan> : null}
      </text>
      {building ? (
        <g>
          <circle cx="346" cy="168" r="8" fill="#d97757" />
          <text x="362" y="173" className={styles.vsReply}>
            {done}
          </text>
          <rect x="346" y="192" width="268" height="8" rx="4" fill="#3c3c3c" />
          <rect x="346" y="192" width="268" height="8" rx="4" fill="#4ec9b0" className={styles.bar} />
        </g>
      ) : null}
      <rect y="344" width="640" height="16" fill="#0078d4" />
    </g>
  );
}
