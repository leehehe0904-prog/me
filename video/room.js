// 房間、書桌與小男孩（原創卡通角色：黑短髮、白上衣、白長褲）
import * as THREE from "three";
import { CUE, clamp, ease, lerp, span, typingAt } from "./timeline.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...o });
function mesh(geo, m, pos = [0, 0, 0], parent, shadow = true) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(...pos);
  o.castShadow = shadow;
  o.receiveShadow = shadow;
  parent?.add(o);
  return o;
}
const box = (w, h, d) => new THREE.BoxGeometry(w, h, d);

/** 兩點之間的肢體 */
function limb(parent, r0, r1, m) {
  const g = new THREE.CylinderGeometry(r1, r0, 1, 18);
  const o = mesh(g, m, [0, 0, 0], parent);
  const a = mesh(new THREE.SphereGeometry(r0, 18, 14), m, [0, 0, 0], parent);
  const b = mesh(new THREE.SphereGeometry(r1, 18, 14), m, [0, 0, 0], parent);
  const up = V(0, 1, 0);
  return (p, q) => {
    const d = q.clone().sub(p);
    o.position.copy(p).addScaledVector(d, 0.5);
    o.scale.set(1, d.length(), 1);
    o.quaternion.setFromUnitVectors(up, d.normalize());
    a.position.copy(p);
    b.position.copy(q);
  };
}

export async function createRoom(screenMaterial) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#2b2a2c");
  const loader = new THREE.TextureLoader();

  // ───── 光 ─────
  scene.add(new THREE.HemisphereLight("#ffe9d0", "#6a5a58", 1.25));
  const sun = new THREE.DirectionalLight("#ffc48a", 2.3);
  sun.position.set(-1.6, 3.2, -3.4);
  sun.target.position.set(0, 0.6, 0.8);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -3, right: 3, top: 3, bottom: -3, near: 0.1, far: 9 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.012;
  sun.shadow.radius = 5;
  scene.add(sun, sun.target);
  const glow = new THREE.PointLight("#8fd0ff", 0.5, 2.2, 1.6);
  glow.position.set(0, 1.15, 0.22);
  scene.add(glow);

  // ───── 牆與地板 ─────
  const wall = mat("#5f8374");
  const wall2 = mat("#547667");
  const plane = (w, h, m, pos, ry) => {
    const p = mesh(new THREE.PlaneGeometry(w, h), m, pos, scene);
    p.castShadow = false;
    p.rotation.y = ry;
    return p;
  };
  plane(5.6, 2.8, wall, [-0.2, 1.4, 3], Math.PI);
  plane(4.6, 2.8, wall2, [2.4, 1.4, 0.75], -Math.PI / 2);
  plane(4.6, 2.8, wall2, [-2.9, 1.4, 0.75], Math.PI / 2);
  plane(5.6, 2.8, wall, [-0.2, 1.4, -1.5], 0);
  for (let i = 0; i < 14; i++) {
    const p = mesh(box(0.37, 0.04, 4.6), mat(i % 2 ? "#a87850" : "#b08058"), [-2.7 + i * 0.38, -0.02, 0.75], scene);
    p.castShadow = false;
  }
  const rug = mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.02, 40), mat("#e0a43a"), [-0.1, 0.01, 0.95], scene);
  rug.castShadow = false;
  mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.022, 40), mat("#efe3c8"), [-0.1, 0.012, 0.95], scene).castShadow = false;
  [[-0.2, 0.06, 2.98, 5.6, 0.12, 0.03], [2.38, 0.06, 0.75, 0.03, 0.12, 4.6]].forEach(([x, y, z, a, b, d]) =>
    mesh(box(a, b, d), mat("#efe6d6"), [x, y, z], scene),
  );

  // 窗戶（書桌後面）：傍晚的天空
  const sky = document.createElement("canvas");
  sky.width = 8;
  sky.height = 256;
  const sc = sky.getContext("2d");
  const g = sc.createLinearGradient(0, 0, 0, 256);
  [[0, "#5a76b8"], [0.5, "#f0a888"], [1, "#ffd9a0"]].forEach(([s, k]) => g.addColorStop(s, k));
  sc.fillStyle = g;
  sc.fillRect(0, 0, 8, 256);
  const skyTex = new THREE.CanvasTexture(sky);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  mesh(new THREE.PlaneGeometry(1.7, 1.15), new THREE.MeshBasicMaterial({ map: skyTex }), [0.55, 1.78, -1.49], scene, false);
  const frame = mat("#f1e8d8");
  [[0.55, 2.38, 1.82, 0.07], [0.55, 1.19, 1.9, 0.08], [-0.32, 1.78, 0.07, 1.2], [1.42, 1.78, 0.07, 1.2], [0.55, 1.78, 0.045, 1.15]].forEach(
    ([x, y, w, h]) => mesh(box(w, h, 0.06), frame, [x, y, -1.47], scene, false),
  );

  // ───── 牆上的作品：另外三款遊戲 ─────
  const pics = await Promise.all(
    ["zombie-1", "arena-1", "stars-1"].map((n) => loader.loadAsync(`/src/assets/shots/${n}.webp`)),
  );
  [[1.05, 1.72, 0.92, 0.02], [0.1, 1.95, 0.6, -0.03], [0.1, 1.42, 0.6, 0.025]].forEach(([x, y, w, r], i) => {
    pics[i].colorSpace = THREE.SRGBColorSpace;
    pics[i].anisotropy = 8;
    const p = new THREE.Group();
    p.position.set(x, y, 2.97);
    p.rotation.set(0, Math.PI, r);
    const h = w * (pics[i].image.height / pics[i].image.width);
    mesh(box(w + 0.07, h + 0.07, 0.025), mat("#fbf6ea"), [0, 0, 0], p);
    mesh(new THREE.PlaneGeometry(w, h), mat("#fff", { map: pics[i] }), [0, 0, 0.016], p, false);
    scene.add(p);
  });

  // ───── 書櫃、床、植物、足球 ─────
  const wood = mat("#8a5a38");
  const shelf = new THREE.Group();
  shelf.position.set(2.2, 0, 1.5);
  scene.add(shelf);
  [0.04, 0.5, 0.96, 1.42].forEach((y) => mesh(box(0.34, 0.035, 1.1), wood, [0, y, 0], shelf));
  [-0.55, 0.55].forEach((z) => mesh(box(0.34, 1.46, 0.035), wood, [0, 0.73, z], shelf));
  const cols = ["#c8381f", "#22463a", "#e0a43a", "#4f86a8", "#fbf6ea", "#d98a73"];
  for (let r = 0; r < 3; r++)
    for (let i = 0; i < 11; i++) {
      const h = 0.24 + ((i * 7 + r * 3) % 5) * 0.028;
      if ((i + r * 4) % 9 === 8) continue;
      mesh(box(0.2, h, 0.062), mat(cols[(i * 5 + r) % 6]), [-0.04, 0.06 + r * 0.46 + h / 2, -0.45 + i * 0.08], shelf);
    }
  const pot = new THREE.Group();
  pot.position.set(-1.35, 0, 2.55);
  scene.add(pot);
  mesh(new THREE.CylinderGeometry(0.17, 0.12, 0.3, 9), mat("#c96f4a", { flatShading: true }), [0, 0.15, 0], pot);
  for (let i = 0; i < 9; i++) {
    const l = mesh(new THREE.ConeGeometry(0.09, 0.75, 4), mat("#3d8a5c", { flatShading: true }), [0, 0, 0], pot);
    const a = i * 2.4;
    l.position.set(Math.cos(a) * 0.14, 0.62, Math.sin(a) * 0.14);
    l.rotation.set(Math.sin(a) * 0.42, 0, -Math.cos(a) * 0.42);
  }
  mesh(new THREE.IcosahedronGeometry(0.13, 1), mat("#f4f0e6", { flatShading: true }), [0.95, 0.13, 1.75], scene);

  // ───── 書桌與電腦 ─────
  const top = mat("#c08a58");
  mesh(box(1.7, 0.045, 0.92), top, [0.05, 0.7, 0.1], scene);
  [[-0.74, -0.3], [0.84, -0.3], [-0.74, 0.5], [0.84, 0.5]].forEach(([x, z]) =>
    mesh(box(0.055, 0.68, 0.055), wood, [x, 0.34, z], scene),
  );
  const dark = mat("#23252a", { roughness: 0.5 });
  mesh(box(0.756, 0.486, 0.03), dark, [0, 1.15, -0.0165], scene);
  mesh(box(0.3, 0.2, 0.03), mat("#2f3238"), [0, 1.13, -0.045], scene);
  mesh(box(0.06, 0.3, 0.04), dark, [0, 0.88, -0.07], scene);
  mesh(box(0.28, 0.014, 0.2), dark, [0, 0.73, -0.05], scene);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 0.45), screenMaterial);
  screen.position.set(0, 1.15, 0);
  scene.add(screen);
  mesh(box(0.44, 0.018, 0.15), mat("#e9e4da"), [-0.08, 0.732, 0.36], scene);
  const keyGeo = box(0.025, 0.012, 0.025);
  for (let r = 0; r < 4; r++)
    for (let i = 0; i < 13; i++) mesh(keyGeo, mat(r === 1 && i === 12 ? "#73e0a9" : "#fffdf8"), [-0.272 + i * 0.032, 0.745, 0.312 + r * 0.032], scene);
  mesh(new THREE.SphereGeometry(0.035, 16, 12), mat("#fffdf8"), [0.24, 0.728, 0.38], scene).scale.set(0.8, 0.6, 1.2);
  mesh(new THREE.CylinderGeometry(0.04, 0.035, 0.09, 16), mat("#c8381f"), [0.6, 0.77, 0.3], scene);
  // 桌上的小史萊姆玩具：先埋一個伏筆
  const toy = new THREE.Group();
  toy.position.set(-0.42, 0.722, 0.33);
  toy.rotation.y = 1.9;
  scene.add(toy);
  const jelly = new THREE.MeshPhysicalMaterial({ color: "#7fe0b0", roughness: 0.2, clearcoat: 1 });
  mesh(new THREE.SphereGeometry(0.085, 24, 16, 0, 6.3, 0, 1.75), jelly, [0, 0.015, 0], toy).scale.y = 0.95;
  [-0.03, 0.03].forEach((x) => mesh(new THREE.SphereGeometry(0.012, 10, 8), mat("#16261f"), [x, 0.045, 0.076], toy));

  // ───── 椅子 ─────
  const chair = mat("#c8381f");
  mesh(box(0.42, 0.05, 0.4), chair, [-0.12, 0.45, 0.86], scene);
  mesh(box(0.38, 0.3, 0.04), chair, [-0.12, 0.72, 1.08], scene);
  [[-0.3, 0.7], [0.06, 0.7], [-0.3, 1.04], [0.06, 1.04]].forEach(([x, z]) => mesh(box(0.035, 0.44, 0.035), wood, [x, 0.22, z], scene));

  const boy = createBoy();
  boy.group.position.set(-0.12, 0, 0.85);
  scene.add(boy.group);

  return {
    scene,
    update(f) {
      boy.update(f);
      glow.intensity = 0.5 + 0.25 * ease(f, CUE.idea, CUE.idea + 6);
      const p = poke(f);
      const last = CUE.pokes.at(-1) + 6;
      const wob = f > last ? Math.exp(-(f - last) * 0.09) * Math.sin((f - last) * 0.7) * 0.16 : 0;
      toy.scale.set(1 + p * 0.28 - wob * 0.5, 1 - p * 0.45 + wob + Math.sin(f * 0.16) * 0.03, 1 + p * 0.28 - wob * 0.5);
    },
  };
}

/** 玩具被按下去的程度 0–1 */
function poke(f) {
  return Math.max(0, ...CUE.pokes.map((p) => Math.sin(span(f, p - 6, p + 6) * Math.PI)));
}

function createBoy() {
  const group = new THREE.Group();
  const skin = mat("#f3bf98", { roughness: 0.7 });
  const white = mat("#fbfaf6", { roughness: 0.95 });
  const pants = mat("#efeee9", { roughness: 0.95 });
  const hair = mat("#1f1a1c", { roughness: 0.6 });
  const ink = mat("#1c1517", { roughness: 0.25 });

  // 身體（面向 -z）
  const torso = mesh(
    new THREE.LatheGeometry(
      [[0, 0], [0.15, 0], [0.165, 0.05], [0.158, 0.18], [0.145, 0.3], [0.115, 0.385], [0.055, 0.42], [0, 0.425]].map(([x, y]) => new THREE.Vector2(x, y)),
      32,
    ),
    white,
    [0, 0.5, 0],
    group,
  );
  torso.scale.z = 0.78;
  const collar = mesh(new THREE.TorusGeometry(0.06, 0.013, 10, 28), mat("#e4e1d8"), [0, 0.915, -0.004], group);
  collar.rotation.x = Math.PI / 2;
  mesh(new THREE.CylinderGeometry(0.045, 0.05, 0.1, 16), skin, [0, 0.95, 0], group);

  // 腿：白長褲、白鞋
  for (const s of [-1, 1]) {
    limb(group, 0.085, 0.072, pants)(V(s * 0.075, 0.55, 0), V(s * 0.095, 0.56, -0.34));
    limb(group, 0.072, 0.06, pants)(V(s * 0.095, 0.55, -0.34), V(s * 0.1, 0.13, -0.3));
    const shoe = mesh(new THREE.SphereGeometry(0.075, 18, 12), mat("#c8381f"), [s * 0.1, 0.055, -0.345], group);
    shoe.scale.set(0.8, 0.65, 1.35);
  }

  // 手臂
  const arms = [-1, 1].map((s) => {
    const hand = new THREE.Group();
    mesh(new THREE.SphereGeometry(0.036, 16, 12), skin, [0, 0, 0], hand).scale.set(1, 0.7, 1.15);
    for (let i = 0; i < 4; i++) limb(hand, 0.0105, 0.009, skin)(V(-0.024 + i * 0.016, 0, -0.025), V(-0.027 + i * 0.018, -0.014, -0.066));
    group.add(hand);
    return { s, hand, up: limb(group, 0.056, 0.046, white), low: limb(group, 0.046, 0.036, white) };
  });

  // 頭
  const head = new THREE.Group();
  head.position.set(0, 0.95, 0);
  group.add(head);
  const H = 0.185;
  const skull = mesh(new THREE.SphereGeometry(0.172, 40, 30), skin, [0, H, 0], head);
  skull.scale.set(1, 1.02, 0.97);
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(0.036, 16, 12), skin, [s * 0.17, H - 0.02, 0.005], head).scale.x = 0.55;

  const cap = mesh(new THREE.SphereGeometry(0.186, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.56), hair, [0, H + 0.004, 0.012], head);
  cap.rotation.x = 0.5;
  const lock = (az, el, len, w, lean = 0) => {
    // 貼著頭皮的一撮頭髮
    const d = V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    const m = mesh(new THREE.SphereGeometry(1, 14, 10), hair, [0, 0, 0], head);
    m.scale.set(w, len, 0.02);
    m.position.copy(d).multiplyScalar(0.171).add(V(0, H, 0));
    m.lookAt(m.position.clone().add(d));
    m.rotateZ(lean);
  };
  [[-0.86, 0.44, 0.075, 0.055, 0.5], [-0.52, 0.5, 0.08, 0.062, 0.6], [-0.16, 0.53, 0.082, 0.066, 0.7], [0.2, 0.54, 0.08, 0.064, 0.7], [0.54, 0.52, 0.075, 0.06, 0.6], [0.86, 0.46, 0.075, 0.055, -0.3]].forEach((a) => lock(...a));
  // 鬢角：緊貼耳朵前方
  for (const s of [-1, 1]) mesh(new THREE.SphereGeometry(1, 16, 12), hair, [s * 0.158, H + 0.035, -0.045], head).scale.set(0.02, 0.06, 0.034);
  for (const [x, z, r] of [[-0.02, 0.03, 0.5], [0.03, 0.05, -0.3]]) {
    const t = mesh(new THREE.ConeGeometry(0.022, 0.085, 10), hair, [x, H + 0.2, z], head);
    t.rotation.set(0.45, 0, r);
  }

  // 臉
  const onFace = (az, el, r = 0.17) => {
    const g = new THREE.Group();
    const d = V(Math.sin(az) * Math.cos(el), Math.sin(el), -Math.cos(az) * Math.cos(el));
    g.position.copy(d).multiplyScalar(r).add(V(0, H, 0));
    g.lookAt(g.position.clone().add(d));
    head.add(g);
    return g;
  };
  const eyes = [-1, 1].map((s) => {
    const e = onFace(s * 0.38, -0.05);
    mesh(new THREE.SphereGeometry(1, 24, 18), mat("#fff", { roughness: 0.3 }), [0, 0, -0.002], e, false).scale.set(0.031, 0.038, 0.009);
    const iris = new THREE.Group();
    e.add(iris);
    mesh(new THREE.SphereGeometry(1, 24, 18), mat("#4a2c20", { roughness: 0.25 }), [0, 0, 0.004], iris, false).scale.set(0.023, 0.03, 0.007);
    mesh(new THREE.SphereGeometry(1, 20, 14), ink, [0, 0, 0.007], iris, false).scale.set(0.014, 0.019, 0.006);
    const shine = new THREE.MeshBasicMaterial({ color: "#fff" });
    const h1 = mesh(new THREE.SphereGeometry(0.0075, 12, 10), shine, [0.007, 0.012, 0.011], iris, false);
    mesh(new THREE.SphereGeometry(0.004, 10, 8), shine, [-0.007, -0.01, 0.011], iris, false);
    const lid = mesh(new THREE.TorusGeometry(0.026, 0.0038, 8, 20, Math.PI), ink, [0, 0.0, 0.007], e, false);
    lid.rotation.z = Math.PI;
    const brow = onFace(s * 0.38, 0.24, 0.173);
    const b = mesh(new THREE.CapsuleGeometry(0.0055, 0.034, 6, 10), hair, [0, 0, 0], brow, false);
    b.rotation.z = Math.PI / 2 + s * 0.12;
    const blush = onFace(s * 0.62, -0.32, 0.1705);
    mesh(new THREE.CircleGeometry(0.024, 24), mat("#ee8d78", { transparent: true, opacity: 0.5 }), [0, 0, 0.003], blush, false);
    return { e, iris, lid, brow, base: brow.position.clone(), h1 };
  });
  mesh(new THREE.SphereGeometry(0.012, 14, 10), mat("#eaa983"), [0, 0, 0], onFace(0, -0.2, 0.17), false);
  const mouthG = onFace(0, -0.44, 0.172);
  const line = mesh(new THREE.CapsuleGeometry(0.0042, 0.02, 6, 10), mat("#8c3f35"), [0, 0, 0], mouthG, false);
  line.rotation.z = Math.PI / 2;
  const smileShape = new THREE.Shape();
  smileShape.moveTo(-0.034, 0.008);
  smileShape.quadraticCurveTo(0, 0.0, 0.034, 0.008);
  smileShape.quadraticCurveTo(0.024, -0.034, 0, -0.034);
  smileShape.quadraticCurveTo(-0.024, -0.034, -0.034, 0.008);
  const smile = mesh(new THREE.ShapeGeometry(smileShape, 20), new THREE.MeshStandardMaterial({ color: "#8c2f2c", side: 2 }), [0, 0, 0.004], mouthG, false);
  mesh(new THREE.CircleGeometry(0.012, 20), mat("#ec7d75"), [0, -0.021, 0.001], smile, false).scale.y = 0.75;

  function update(f) {
    const breathe = Math.sin(f * 0.1);
    torso.scale.y = 1 + breathe * 0.006;
    const think = ease(f, CUE.think, CUE.think + 10) * (1 - ease(f, CUE.idea - 2, CUE.idea + 6));
    const joy1 = ease(f, CUE.idea, CUE.idea + 8) * (1 - ease(f, 225, 240));
    const joy = Math.max(joy1, ease(f, CUE.idea2, CUE.idea2 + 8));
    const toToy = ease(f, CUE.look, CUE.look + 16) * (1 - ease(f, CUE.idea2 - 4, CUE.idea2 + 12));
    const toCam2 = ease(f, CUE.idea2, CUE.idea2 + 14) * (1 - ease(f, CUE.back, CUE.back + 16));
    const toCam = ease(f, 40, 70) * (1 - ease(f, 134, 152));
    const pop = Math.sin(clamp((f - (f < CUE.look ? CUE.idea : CUE.idea2)) / 14) * Math.PI);
    head.position.y = 0.95 + breathe * 0.002 + pop * 0.014;
    // 正值的 rotation.y 會把臉（-z）轉向 -x，也就是鏡頭那一側
    head.rotation.set(0.02 + think * 0.1 - joy * 0.02 - toToy * 0.3, toCam * 0.42 + toToy * 0.42 - toCam2 * 0.4, think * 0.2 - joy * toCam * 0.06, "YXZ");

    let shut = 0;
    for (const b of CUE.blinks) shut = Math.max(shut, 1 - Math.abs(f - b) / 3.2);
    shut = clamp(shut * 1.4);
    for (const [i, { e, iris, lid, brow, base, h1 }] of eyes.entries()) {
      const open = lerp(1 + pop * 0.12, 0.06, shut);
      e.children[0].scale.y = 0.038 * open;
      iris.scale.y = open;
      iris.visible = open > 0.2;
      lid.visible = open <= 0.2;
      iris.position.set(think * 0.006, think * 0.009, 0);
      h1.scale.setScalar(1 + joy * 0.35);
      brow.position.copy(base);
      brow.position.y += think * (i ? 0.012 : 0.002) + joy * 0.009 + pop * 0.008;
    }
    line.scale.setScalar(clamp(1 - joy * 1.4, 0.001, 1));
    smile.scale.setScalar(Math.max(0.001, joy * (1 + pop * 0.15)));

    // 手：想事情時右手托下巴 → 放上鍵盤 → 打字
    const on = ease(f, CUE.idea + 14, CUE.handsOnKeys + 4);
    const typing = typingAt(f).active || (f > 200 && f < CUE.type[0]) || (f > 505 && f < CUE.type[1]);
    const reach = ease(f, CUE.reach, CUE.pokes[0] - 8) * (1 - ease(f, CUE.idea2 + 4, CUE.idea2 + 26));
    for (const { s, hand, up, low } of arms) {
      const rest = s < 0 ? V(-0.17, 0.745, -0.36) : V(0.1, 0.745, -0.35);
      const chin = V(0.06, 0.945, -0.16);
      const from = s > 0 ? rest.clone().lerp(chin, ease(f, CUE.think - 6, CUE.think + 8)) : rest;
      const p = from.lerp(V(s * 0.085 + 0.02, 0.785, -0.42), on);
      if (typing) {
        p.y += Math.max(0, Math.sin(f * 1.05 + (s > 0 ? Math.PI : 0))) * 0.014;
        p.x += Math.sin(f * 0.37 + s) * 0.014;
      }
      if (s < 0) {
        // 左手伸過去捏玩具
        const lift = Math.sin(reach * Math.PI) * 0.05;
        p.lerp(V(-0.285, 0.838 - poke(f) * 0.04, -0.49), reach);
        p.y += lift;
      }
      if (s > 0) p.y += Math.sin(span(f, CUE.enter - 6, CUE.enter + 5) * Math.PI) * 0.03;
      const shoulder = V(s * 0.135, 0.845, 0);
      const elbow = shoulder.clone().lerp(p, 0.48).add(V(s * 0.07, -0.075, 0.03));
      if (s > 0) elbow.y = Math.max(elbow.y, 0.775);
      const wrist = p.clone().lerp(elbow, 0.16);
      up(shoulder, elbow);
      low(elbow, wrist);
      hand.position.copy(p);
      hand.rotation.x = s > 0 ? think * 1.1 : 0;
    }
  }
  return { group, update };
}
