// 月光谷：照遊戲截圖的樣子重建（低多邊形樹林、灰白山壁、加工產線、圓滾滾的史萊姆）
import * as THREE from "three";
import { CUE, clamp, ease, lerp, rng, span } from "./timeline.js";

const mat = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.9, flatShading: true, ...o });
const HERO = new THREE.Vector3(0, 0, -32);

function mesh(geo, m, pos, parent) {
  const o = new THREE.Mesh(geo, m);
  o.position.set(...pos);
  o.castShadow = o.receiveShadow = true;
  parent.add(o);
  return o;
}

const PROFILE = [[0, 1.0], [0.06, 0.985], [0.17, 0.93], [0.34, 0.82], [0.5, 0.67], [0.61, 0.5], [0.67, 0.33], [0.7, 0.2], [0.76, 0.1], [0.78, 0.05], [0.74, 0.01], [0.6, 0], [0, 0]];
const curve = new THREE.CatmullRomCurve3(PROFILE.map(([x, y]) => new THREE.Vector3(x, y, 0)), false, "centripetal");
const slimeGeo = new THREE.LatheGeometry(curve.getPoints(60).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)).reverse(), 64);

function createSlime(color, iris, scale = 1) {
  const g = new THREE.Group();
  g.scale.setScalar(scale);
  const geo = slimeGeo.clone();
  const base = geo.attributes.position.array.slice();
  const c = new THREE.Color(color);
  const body = mesh(
    geo,
    new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08, emissive: c, emissiveIntensity: 0.16 }),
    [0, 0, 0],
    g,
  );
  const face = new THREE.Group();
  g.add(face);
  const flat = (k) => new THREE.MeshStandardMaterial({ color: k, roughness: 0.25 });
  const shine = new THREE.MeshBasicMaterial({ color: "#fff" });
  const sph = new THREE.SphereGeometry(1, 28, 20);
  const add = (parent, m, p, s) => {
    const o = new THREE.Mesh(sph, m);
    o.position.set(...p);
    o.scale.set(...s);
    parent.add(o);
    return o;
  };
  const eyes = [-1, 1].map((s) => {
    const e = new THREE.Group();
    e.position.set(s * 0.255, 0.45, 0.545);
    e.rotation.set(-0.25, s * 0.42, 0);
    face.add(e);
    const open = new THREE.Group();
    e.add(open);
    add(open, flat("#fff"), [0, 0, 0], [0.135, 0.15, 0.07]);
    add(open, flat(iris), [0, -0.015, 0.03], [0.1, 0.115, 0.055]);
    add(open, flat("#0d1512"), [0, -0.02, 0.05], [0.062, 0.075, 0.045]);
    add(open, shine, [0.035, 0.035, 0.085], [0.032, 0.035, 0.018]);
    add(open, shine, [-0.035, -0.06, 0.078], [0.015, 0.016, 0.012]);
    // 被捏的時候瞇起來
    const shut = new THREE.Mesh(new THREE.TorusGeometry(0.095, 0.017, 10, 24, Math.PI), flat("#123a2c"));
    shut.position.set(0, -0.03, 0.05);
    e.add(shut);
    return { e, open, shut, x: e.position.x };
  });
  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 10, 24, Math.PI), flat(iris));
  smile.position.set(0, 0.32, 0.715);
  smile.rotation.set(-0.2, 0, Math.PI);
  face.add(smile);
  const stem = mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.24, 8), flat("#b9a6e6"), [0, 1.08, 0], g);
  const ball = mesh(new THREE.SphereGeometry(0.05, 16, 12), flat("#ffd45e"), [0, 1.22, 0], g);

  /** pinch：左右被捏的程度；squash：上下壓扁（正值變矮） */
  function shape(pinch = 0, squash = 0, wink = 0) {
    const pos = geo.attributes.position;
    const sy = 1 - squash + pinch * 0.42;
    const sx = 1 + squash * 0.5;
    const pf = (y) => 1 - pinch * Math.exp(-(((y - 0.42) / 0.3) ** 2));
    for (let i = 0; i < pos.count; i++) {
      const [x, y, z] = [base[i * 3], base[i * 3 + 1], base[i * 3 + 2]];
      pos.setXYZ(i, x * sx * pf(y), y * sy, z * sx * (1 + pinch * 0.18));
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
    // Lathe 的接縫：兩側法線取平均，才不會有一條線
    const n = geo.attributes.normal;
    const ring = n.count / 65;
    for (let j = 0; j < ring; j++) {
      const b = 64 * ring + j;
      const v = new THREE.Vector3(n.getX(j) + n.getX(b), n.getY(j) + n.getY(b), n.getZ(j) + n.getZ(b)).normalize();
      n.setXYZ(j, v.x, v.y, v.z);
      n.setXYZ(b, v.x, v.y, v.z);
    }
    face.scale.set(sx, sy, sx * (1 + pinch * 0.18));
    for (const { e, open, shut, x } of eyes) {
      e.position.x = x * (1 - pinch * 0.55);
      open.visible = wink < 0.5;
      shut.visible = !open.visible;
    }
    stem.position.y = 1.08 * sy + 0.04 * (1 - sy);
    ball.position.y = stem.position.y + 0.14;
  }
  shape();
  return { group: g, shape, body };
}

export function createValley(renderer) {
  const scene = new THREE.Scene();
  const HAZE = "#cfe3ea";
  scene.fog = new THREE.Fog(HAZE, 45, 190);
  const R = rng(20261108);

  // ───── 天空 ─────
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(400, 32, 20),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      vertexShader: "varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader:
        "varying float h; void main(){ vec3 a=vec3(.62,.77,.83), b=vec3(.13,.40,.68); gl_FragColor=vec4(mix(a,b,smoothstep(0.,.55,h)),1.); }",
    }),
  );
  scene.add(dome);

  // 環境反射：讓史萊姆有果凍的亮面
  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color("#9cc4d6");
  const panel = (w, h, p, k) => {
    const o = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color("#fff").multiplyScalar(k), side: 2 }));
    o.position.set(...p);
    o.lookAt(0, 0, 0);
    envScene.add(o);
  };
  panel(4, 5, [-6, 6, 6], 5);
  panel(1.2, 5, [6, 5, 5], 3);
  const floor = new THREE.Mesh(new THREE.CircleGeometry(20, 20), new THREE.MeshBasicMaterial({ color: "#6da552" }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2;
  envScene.add(floor);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(envScene, 0.02).texture;
  scene.environmentIntensity = 0.45;

  scene.add(new THREE.HemisphereLight("#eaf6ff", "#7aa860", 1.15));
  const sun = new THREE.DirectionalLight("#fff0d2", 2.5);
  sun.position.set(-18, 34, 0);
  sun.target.position.set(0, 0, -30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(4096, 4096);
  Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 120 });
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.05;
  scene.add(sun, sun.target);

  // ───── 草地 ─────
  const height = (x, z) => {
    const away = clamp((Math.hypot(x, (z + 25) * 0.7) - 13) / 22);
    return away * (Math.sin(x * 0.13 + 1) * Math.cos(z * 0.11) * 1.3 + 0.5);
  };
  const gg = new THREE.PlaneGeometry(260, 260, 120, 120);
  gg.rotateX(-Math.PI / 2);
  gg.translate(0, 0, -50);
  for (let i = 0; i < gg.attributes.position.count; i++) {
    const p = gg.attributes.position;
    p.setY(i, height(p.getX(i), p.getZ(i)));
  }
  gg.computeVertexNormals();
  const ground = mesh(gg, mat("#76b657", { flatShading: false }), [0, 0, 0], scene);
  ground.castShadow = false;

  // ───── 山壁：遠處一圈灰白色 ─────
  const cliff = mat("#b9bcb8");
  for (let i = 0; i < 26; i++) {
    const a = lerp(-1.75, 1.75, i / 25);
    const r = 92 + R() * 14;
    const h = 20 + R() * 20;
    const m = mesh(new THREE.ConeGeometry(15 + R() * 9, h, 7, 3), cliff, [Math.sin(a) * r, h / 2 - 3, -22 - Math.cos(a) * r], scene);
    m.rotation.y = R() * 6;
    m.castShadow = false;
    if (R() > 0.35) {
      const s = mesh(new THREE.ConeGeometry(4.6, h * 0.24, 7), mat("#f4f8fa"), [m.position.x, h * 0.9 - 2.4, m.position.z], scene);
      s.rotation.y = m.rotation.y;
      s.castShadow = false;
    }
  }

  // ───── 樹（實例化）─────
  const pines = [];
  const rounds = [];
  while (pines.length + rounds.length < 330) {
    const x = (R() - 0.5) * 130;
    const z = 4 - R() * 95;
    const path = Math.abs(x) < 8.5 + Math.max(0, -z - 30) * 0.12 && z > -47;
    if (path || z > -7) continue;
    if (Math.abs(x) < 12 && z > -50 && z < -38) continue;
    (R() < 0.6 ? pines : rounds).push([x, height(x, z), z, 0.75 + R() * 0.75, R() * 6]);
  }
  const inst = (geo, color, list, dy, vary) => {
    const im = new THREE.InstancedMesh(geo, mat("#fff"), list.length);
    const o = new THREE.Object3D();
    list.forEach(([x, y, z, s, r], i) => {
      o.position.set(x, y + dy * s, z);
      o.scale.setScalar(s);
      o.rotation.y = r;
      o.updateMatrix();
      im.setMatrixAt(i, o.matrix);
      im.setColorAt(i, new THREE.Color(color).offsetHSL(0, 0, Math.sin(i * 12.9) * vary));
    });
    im.castShadow = im.receiveShadow = true;
    im.frustumCulled = false;
    scene.add(im);
  };
  inst(new THREE.CylinderGeometry(0.2, 0.28, 1.2, 6), "#6b432a", [...pines, ...rounds], 0.6, 0.02);
  [[1.75, 2.1, 2.0], [1.4, 1.9, 3.1], [0.95, 1.7, 4.15]].forEach(([r, h, y]) => inst(new THREE.ConeGeometry(r, h, 7), "#2f7d4f", pines, y, 0.03));
  inst(new THREE.IcosahedronGeometry(1.45, 1), "#4f9d3f", rounds, 2.3, 0.04);
  inst(new THREE.IcosahedronGeometry(0.95, 1), "#62b04b", rounds, 3.35, 0.04);

  // 花草石頭
  const tufts = Array.from({ length: 420 }, () => [(R() - 0.5) * 34, 0, -4 - R() * 42, 0.5 + R() * 0.7, R() * 6]).filter(([x, , z]) => Math.hypot(x, z + 32) > 1.7 && !(Math.abs(x) < 1.6 && z > -32 && z < -26));
  inst(new THREE.ConeGeometry(0.05, 0.42, 3), "#5a9a3e", tufts, 0.2, 0.05);
  const flowers = tufts.filter((_, i) => i % 5 === 0);
  ["#ffd45e", "#ff9db4", "#f7f3ff"].forEach((k, i) => inst(new THREE.IcosahedronGeometry(0.1, 0), k, flowers.filter((_, j) => j % 3 === i), 0.42, 0));
  inst(new THREE.DodecahedronGeometry(0.6, 0), "#9aa09c", Array.from({ length: 16 }, () => [(R() < 0.5 ? -1 : 1) * (6 + R() * 8), 0, -8 - R() * 34, 0.5 + R(), R() * 6]), 0.15, 0.03);

  // ───── 雲 ─────
  const clouds = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group();
    g.position.set((i - 4) * 17 + R() * 8, 24 + R() * 14, -60 - R() * 30);
    for (let j = 0; j < 5; j++) {
      const o = mesh(new THREE.IcosahedronGeometry(2.4 + R() * 1.8, 1), mat("#ffffff", { emissive: "#a9b9c6", emissiveIntensity: 0.45 }), [(j - 2) * 2.8, R() * 1.4, R() * 2], g);
      o.castShadow = false;
      o.scale.y = 0.7;
    }
    clouds.push(g);
    scene.add(g);
  }

  // ───── 加工產線 ─────
  const line = new THREE.Group();
  line.position.set(0, 0, -42);
  scene.add(line);
  const navy = mat("#1d2738", { roughness: 0.6 });
  const cyan = new THREE.MeshBasicMaterial({ color: "#6fe3f2" });
  mesh(new THREE.BoxGeometry(14, 0.35, 2), navy, [0, 0.9, 0], line);
  for (let i = 0; i < 6; i++) mesh(new THREE.BoxGeometry(0.25, 0.8, 1.6), navy, [-6.2 + i * 2.5, 0.4, 0], line);
  const slats = Array.from({ length: 22 }, () => mesh(new THREE.BoxGeometry(0.1, 0.03, 1.7), cyan, [0, 1.09, 0], line));
  [-4.7, -3].forEach((x) => mesh(new THREE.BoxGeometry(0.28, 3, 1.9), navy, [x, 2, 0], line));
  mesh(new THREE.BoxGeometry(2.4, 0.5, 2.2), navy, [-3.85, 3.6, 0], line);
  const press = mesh(new THREE.BoxGeometry(1.2, 0.7, 1.4), mat("#39506e"), [-3.85, 2.8, 0], line);
  const drum = mesh(new THREE.TorusGeometry(1, 0.1, 8, 28), mat("#8fb4c9", { metalness: 0.3 }), [0.2, 2, 0], line);
  drum.rotation.y = 1.25;
  mesh(new THREE.BoxGeometry(2.6, 2.3, 2.1), navy, [4.2, 2.2, 0], line);
  mesh(new THREE.BoxGeometry(1.2, 0.14, 0.05), cyan, [4.2, 2.6, 1.07], line);
  const cubes = ["#8fe8bf", "#ffb3c4", "#ffd97a"].map((k) => mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshPhysicalMaterial({ color: k, roughness: 0.25, clearcoat: 1 }), [0, 1.5, 0], line));

  // ───── 史萊姆 ─────
  const hero = createSlime("#7fdcae", "#17a673", 1.05);
  hero.group.position.copy(HERO);
  scene.add(hero.group);
  const crowd = [
    ["#ff9fae", "#d2455f", -4.2, -17, 1.25], ["#8ecbff", "#2c7fd1", 4.6, -19, 1.1], ["#ffd36a", "#c98412", -5.6, -26, 1.3],
    ["#c3a6ff", "#7a4fd0", 5.4, -29.5, 1.35], ["#ffb27a", "#d2641c", -3.3, -35.5, 1.0], ["#a8e6ff", "#2c94b8", 3.1, -36.5, 0.95],
  ].map(([c, i, x, z, s], n) => {
    const k = createSlime(c, i, s);
    k.group.position.set(x, 0, z);
    k.group.rotation.y = -Math.atan2(x, 12) * 0.6;
    scene.add(k.group);
    return { ...k, n };
  });

  // ───── 第一人稱的雙手（白袖子）─────
  const skin = new THREE.MeshStandardMaterial({ color: "#f3bf98", roughness: 0.7 });
  const cloth = new THREE.MeshStandardMaterial({ color: "#fbfaf6", roughness: 0.95 });
  const hands = [-1, 1].map((s) => {
    const g = new THREE.Group();
    // 手掌朝內，手指往前（-z）
    const cap = (r, l, m, p, rot) => {
      const o = mesh(new THREE.CapsuleGeometry(r, l, 8, 18), m, p, g);
      o.rotation.set(...rot);
      return o;
    };
    const palm = mesh(new THREE.SphereGeometry(0.17, 24, 18), skin, [0, 0, 0], g);
    palm.scale.set(0.62, 1, 1.05);
    for (let i = 0; i < 4; i++) cap(0.046, 0.17, skin, [-s * 0.03, 0.105 - i * 0.073, -0.2], [Math.PI / 2, 0, s * -0.28]);
    cap(0.05, 0.12, skin, [-s * 0.04, 0.17, -0.06], [0.75, 0, s * 0.35]);
    const arm = new THREE.Group();
    arm.rotation.set(-0.42, s * 0.3, 0);
    g.add(arm);
    const sleeve = mesh(new THREE.CylinderGeometry(0.135, 0.27, 4, 24), cloth, [0, 0, 2.13], arm);
    sleeve.rotation.x = -Math.PI / 2;
    mesh(new THREE.TorusGeometry(0.135, 0.028, 10, 26), cloth, [0, 0, 0.14], arm);
    scene.add(g);
    return { s, g };
  });

  // ───── 光點 ─────
  const dots = Array.from({ length: 46 }, (_, i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), new THREE.MeshBasicMaterial({ color: ["#8ff0c4", "#ffe28a", "#ffb3c4", "#a8e6ff"][i % 4] }));
    scene.add(m);
    return { m, a: R() * 6.283, up: 0.5 + R() * 0.9, out: 0.5 + R() * 0.9, r: 0.018 + R() * 0.03, z: R() - 0.35 };
  });

  function update(f) {
    // 主角史萊姆：平常呼吸 → 看到人跳一下 → 被捏 → 回彈
    const squeeze = ease(f, CUE.squeeze, CUE.squeeze + 13) * (f < CUE.release ? 1 : 0);
    const after = f - CUE.release;
    const wob = after >= 0 ? Math.exp(-after * 0.085) * Math.cos(after * 0.62) : 0;
    const hop = Math.abs(Math.sin(span(f, 767, 795) * Math.PI * 2)) * 0.5 * (f < 795 ? 1 : 0);
    hero.group.position.y = hop;
    const settle = after > 30 ? 0 : 1;
    hero.shape(squeeze * 0.42 + Math.max(0, wob) * 0.26 * (after >= 0), Math.max(0, -wob) * 0.26 + Math.sin(f * 0.17) * 0.018 * (after < 0 ? 1 : settle * Math.exp(-after * 0.08)), squeeze > 0.35 || (after >= 0 && after < 9) ? 1 : 0);
    for (const k of crowd) {
      const t = f * 0.075 + k.n * 1.7;
      const j = Math.max(0, Math.sin(t));
      k.group.position.y = j * 0.75;
      k.shape(0, j > 0 ? -0.1 * j : 0.16 * -Math.sin(t), 0);
    }
    for (const { s, g } of hands) {
      const inn = ease(f, CUE.handsIn, CUE.squeeze);
      const out = ease(f, CUE.release, CUE.release + 13);
      g.visible = inn > 0 && out < 1;
      const x = lerp(1.0, 0.84, inn) - squeeze * 0.27 + ease(f, CUE.release, CUE.release + 5) * 0.2 + out * 0.3;
      g.position.set(s * x, lerp(-0.75, 0.47, inn) - out * 1.5, HERO.z + lerp(1.7, 0.2, inn) + out * 0.7);
    }
    for (const { m, a, up, out, r, z } of dots) {
      const t = after / 30;
      m.visible = after >= 0 && t < 1.55;
      if (!m.visible) continue;
      const d = 0.45 + out * (1 - Math.exp(-t * 3.2)) * 1.1;
      m.position.set(Math.cos(a) * d, 0.55 + up * (1 - Math.exp(-t * 3)) * 1.25 - t * t * 0.32, HERO.z + 0.2 + z * d);
      m.scale.setScalar(r * clamp(t * 8) * clamp((1.55 - t) * 1.6));
    }
    slats.forEach((s, i) => (s.position.x = -6.8 + ((i * 0.62 + f * 0.03) % 13.6)));
    cubes.forEach((c, i) => (c.position.x = -6.4 + ((i * 4.4 + f * 0.03) % 12.8)));
    press.position.y = 2.9 - Math.max(0, Math.sin(f * 0.13)) * 0.6;
  }
  return { scene, update };
}
