// 運鏡與節奏的唯一來源：要調整鏡頭，改這個檔案就好。
export const FPS = 30;
export const FRAMES = 900;
export const WIDTH = 1080;
export const HEIGHT = 1350;

/** 分鏡：stills 是輸出分鏡圖時用的代表幀 */
export const SHOTS = [
  { no: 1, name: "房間", from: 0, to: 59, still: 0 },
  { no: 2, name: "表情", from: 60, to: 134, still: 122 },
  { no: 3, name: "環繞", from: 135, to: 209, still: 188 },
  { no: 4, name: "推近", from: 210, to: 239, still: 222 },
  { no: 5, name: "打字", from: 240, to: 306, still: 288 },
  { no: 6, name: "停下來", from: 307, to: 365, still: 340 },
  { no: 7, name: "捏玩具", from: 366, to: 425, still: 394 },
  { no: 8, name: "靈光一閃", from: 426, to: 484, still: 462 },
  { no: 9, name: "打完", from: 485, to: 567, still: 556 },
  { no: 10, name: "送出", from: 568, to: 591, still: 590 },
  { no: 11, name: "生成", from: 592, to: 643, still: 638 },
  { no: 12, name: "預覽", from: 644, to: 685, still: 664 },
  { no: 13, name: "穿越", from: 686, to: 715, still: 708 },
  { no: 14, name: "飛行", from: 716, to: 795, still: 751 },
  { no: 15, name: "捏捏", from: 796, to: 850, still: 827 },
  { no: 16, name: "標題", from: 851, to: 899, still: 899 },
];

/** 動作發生的幀 */
export const CUE = {
  blinks: [28, 75, 140, 348, 478],
  think: 88,
  idea: 108,
  handsOnKeys: 150,
  type: [243, 528], // 兩段打字各自開始的幀
  typeStep: 8,
  look: 322, // 看向桌上的玩具
  reach: 346,
  pokes: [380, 398, 412],
  idea2: 432,
  back: 484,
  enter: 568,
  code: 592,
  codeEnd: 640,
  preview: 644,
  previewFull: 670,
  previewFullEnd: 684,
  dive: 685,
  cross: 711,
  handsIn: 797,
  squeeze: 811,
  release: 830,
  title: 847,
};

export const PROMPT = "生成一個史萊姆捏捏遊戲";
const SPLIT = 7; // 先打到「生成一個史萊姆」
/** 每個字的注音和候選字 */
export const SYLLABLES = [
  ["ㄕㄥ", "生聲升勝"], ["ㄔㄥˊ", "成城程誠"], ["ㄧ", "一衣依"], ["ㄍㄜˋ", "個各"], ["ㄕˇ", "史使始"], ["ㄌㄞˊ", "萊來"], ["ㄇㄨˇ", "姆母"],
  ["ㄋㄧㄝ", "捏"], ["ㄋㄧㄝ", "捏"], ["ㄧㄡˊ", "遊由油"], ["ㄒㄧˋ", "戲細系"],
];
/** 第 f 幀打到哪裡：done 是已經確定的字，composing 是正在選的字 */
export function typingAt(f) {
  const chars = [...PROMPT];
  const second = f >= CUE.type[1];
  const t = f - CUE.type[second ? 1 : 0];
  const [from, to] = second ? [SPLIT, chars.length] : [0, SPLIT];
  if (t < 0) return { done: "", composing: null, active: false };
  const i = from + Math.floor(t / CUE.typeStep);
  if (i >= to) return { done: chars.slice(0, to).join(""), composing: null, active: false };
  const part = t % CUE.typeStep;
  const [bopomofo, words] = SYLLABLES[i];
  const picked = part >= 6;
  return {
    done: chars.slice(0, i).join(""),
    active: true,
    composing: { bopomofo: picked ? chars[i] : bopomofo.slice(0, 1 + Math.floor(part)), words: part >= 2 ? words : "", picked },
  };
}

/** 房間座標（公尺）。看向的是一個點 */
export const ROOM_KEYS = [
  { f: 0, pos: [-2.5, 1.3, -1.05], look: [0.0, 0.82, 0.55], fov: 43 },
  { f: 60, pos: [-1.45, 1.38, -0.45], look: [-0.1, 1.12, 0.78], fov: 35 },
  { f: 134, pos: [-1.15, 1.25, -0.25], look: [-0.12, 1.17, 0.82], fov: 35 },
  { f: 165, pos: [-1.3, 1.35, 0.95], look: [-0.05, 1.05, 0.35], fov: 35 },
  { f: 188, pos: [-0.74, 1.78, 1.95], look: [0.02, 1.14, 0.05], fov: 35 },
  { f: 209, pos: [0.4, 1.45, 1.6], look: [0.12, 1.15, 0], fov: 35 },
  { f: 239, pos: [0.216, 1.102, 0.56], look: [0.216, 1.102, 0], fov: 35, stop: true },
  { f: 306, pos: [0.216, 1.102, 0.546], look: [0.216, 1.102, 0], fov: 35, stop: true },
  { f: 340, pos: [0.48, 1.14, 0.42], look: [-0.2, 0.98, 0.3], fov: 35 },
  { f: 374, pos: [0.14, 1.0, 0.2], look: [-0.38, 0.8, 0.37], fov: 35 },
  { f: 418, pos: [0.12, 0.98, 0.19], look: [-0.38, 0.81, 0.37], fov: 35 },
  { f: 450, pos: [0.4, 1.17, 0.12], look: [-0.12, 1.09, 0.76], fov: 35 },
  { f: 480, pos: [0.45, 1.18, 0.16], look: [-0.1, 1.1, 0.74], fov: 35 },
  { f: 503, pos: [0.52, 1.18, 0.5], look: [0.0, 1.12, 0.1], fov: 35 },
  { f: 526, pos: [0.216, 1.102, 0.56], look: [0.216, 1.102, 0], fov: 35, stop: true },
  { f: 590, pos: [0.216, 1.102, 0.546], look: [0.216, 1.102, 0], fov: 35, stop: true },
  { f: 638, pos: [-0.08, 1.15, 0.56], look: [-0.08, 1.15, 0], fov: 35, stop: true },
  { f: 664, pos: [0, 1.15, 0.58], look: [0, 1.15, 0], fov: 35, stop: true },
  { f: 685, pos: [0, 1.15, 0.58], look: [0, 1.15, 0], fov: 35, stop: true },
];

/** 遊戲座標。房間 1 公尺＝遊戲 10 公尺，螢幕中心＝遊戲的 (0, 6, 0) */
export const GAME_SCALE = 10;
export const GAME_ORIGIN = [0, 6, 0];
export const GAME_KEYS = [
  { f: 711, pos: [0, 6, 0], look: [0, 6, -30], fov: 52 },
  { f: 746, pos: [-3, 4.5, -10], look: [1, 2.5, -24], fov: 55 },
  { f: 795, pos: [1.4, 2.2, -24], look: [0, 0.9, -32], fov: 50 },
  { f: 826, pos: [0, 1.1, -28.6], look: [0, 0.75, -32], fov: 45, stop: true },
  { f: 899, pos: [0, 1.15, -28.4], look: [0, 0.95, -32], fov: 45, stop: true },
];

// ───── 共用的數學 ─────
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const span = (f, a, b) => clamp((f - a) / (b - a));
export const smooth = (t) => t * t * (3 - 2 * t);
export const ease = (f, a, b) => smooth(span(f, a, b));
export const backOut = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** 非等距 Hermite：經過每個關鍵幀，速度連續；stop 的關鍵幀速度為零 */
function hermite(keys, get, f) {
  if (f <= keys[0].f) return get(keys[0]);
  const last = keys.length - 1;
  if (f >= keys[last].f) return get(keys[last]);
  let i = 0;
  while (keys[i + 1].f < f) i++;
  const slope = (a, b) => get(b).map((v, k) => (v - get(a)[k]) / (b.f - a.f));
  const tangent = (n) => {
    const k = keys[n];
    if (k.stop) return get(k).map(() => 0);
    if (n === 0) return slope(keys[0], keys[1]);
    if (n === last) return slope(keys[last - 1], keys[last]);
    const s0 = slope(keys[n - 1], k);
    const s1 = slope(k, keys[n + 1]);
    const w = (keys[n + 1].f - k.f) / (keys[n + 1].f - keys[n - 1].f);
    return s0.map((v, j) => v * w + s1[j] * (1 - w));
  };
  const a = keys[i];
  const b = keys[i + 1];
  const h = b.f - a.f;
  const t = (f - a.f) / h;
  const [ta, tb] = [tangent(i), tangent(i + 1)];
  const [pa, pb] = [get(a), get(b)];
  const [t2, t3] = [t * t, t * t * t];
  return pa.map(
    (_, k) =>
      (2 * t3 - 3 * t2 + 1) * pa[k] +
      (t3 - 2 * t2 + t) * h * ta[k] +
      (-2 * t3 + 3 * t2) * pb[k] +
      (t3 - t2) * h * tb[k],
  );
}

const toGame = (p) => p.map((v, i) => (v - [0, 1.15, 0][i]) * GAME_SCALE + GAME_ORIGIN[i]);

/** 任一幀的攝影機。room 在穿越之後是 null；game 永遠都有 */
export function cameraAt(f) {
  if (f <= CUE.dive) {
    const pos = hermite(ROOM_KEYS, (k) => k.pos, f);
    const look = hermite(ROOM_KEYS, (k) => k.look, f);
    if (f >= CUE.enter && f < CUE.enter + 7) {
      pos[1] += Math.sin((f - CUE.enter) * 1.9) * 0.0022 * (1 - (f - CUE.enter) / 7);
    }
    const [fov] = hermite(ROOM_KEYS, (k) => [k.fov], f);
    return { fov, room: { pos, look }, game: { pos: toGame(pos), look: toGame(look) } };
  }
  const DIVE = 0.58;
  if (f < CUE.cross) {
    const u = (f - CUE.dive) / (CUE.cross - CUE.dive);
    const z = DIVE * (1 - u * u);
    const pos = [0, 1.15, z];
    const look = [0, 1.15, z - 1];
    return { fov: 35 + 17 * u * u, room: { pos, look }, game: { pos: toGame(pos), look: toGame(look) } };
  }
  // 穿越瞬間的速度要和俯衝末速一致，所以在前面補一個虛擬關鍵幀
  const v = (2 * DIVE * GAME_SCALE) / (CUE.cross - CUE.dive);
  const lead = { f: CUE.cross - 1, pos: [0, 6, v], look: [0, 6, -29], fov: 51 };
  const keys = [lead, ...GAME_KEYS];
  const pos = hermite(keys, (k) => k.pos, f);
  const look = hermite(keys, (k) => k.look, f);
  const [fov] = hermite(keys, (k) => [k.fov], f);
  return { fov, room: null, game: { pos, look } };
}
