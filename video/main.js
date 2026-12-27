import * as THREE from "three";
import { CUE, FRAMES, HEIGHT, SHOTS, WIDTH, backOut, cameraAt, clamp, span } from "./timeline.js";
import { createEditor } from "./editor.js";
import { createRoom } from "./room.js";
import { createValley } from "./valley.js";

const renderer = new THREE.WebGLRenderer({ antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setSize(WIDTH, HEIGHT, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
document.getElementById("stage").append(renderer.domElement);
await Promise.all(["400", "500", "700", "900"].map((w) => document.fonts.load(`${w} 40px "Noto Sans TC"`, "史萊姆")));

const target = () => new THREE.WebGLRenderTarget(WIDTH, HEIGHT, { type: THREE.HalfFloatType, samples: 8 });
const gameRT = target();
const roomRT = target();

const editor = await createEditor();
const editorTex = new THREE.CanvasTexture(editor.canvas);
editorTex.colorSpace = THREE.SRGBColorSpace;
editorTex.anisotropy = 16;

// 螢幕：預覽視窗的範圍直接顯示「同一台攝影機看到的遊戲世界」，所以穿過去時沒有接縫
const screenMat = new THREE.ShaderMaterial({
  uniforms: { ui: { value: editorTex }, game: { value: gameRT.texture }, win: { value: new THREE.Vector4(2, 2, 2, 2) }, res: { value: new THREE.Vector2(WIDTH, HEIGHT) } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
  fragmentShader: `
    varying vec2 vUv; uniform sampler2D ui, game; uniform vec4 win; uniform vec2 res;
    void main(){
      bool inWin = vUv.x>=win.x && vUv.x<=win.z && vUv.y>=win.y && vUv.y<=win.w;
      gl_FragColor = vec4(inWin ? texture2D(game, gl_FragCoord.xy/res).rgb : texture2D(ui, vUv).rgb, 1.);
    }`,
});

const room = await createRoom(screenMat);
const valley = createValley(renderer);
const roomCam = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, 0.004, 20);
const gameCam = new THREE.PerspectiveCamera(35, WIDTH / HEIGHT, 0.04, 900);

// ───── 最後合成：果凍波動、色調、標題 ─────
const title = document.createElement("canvas");
title.width = WIDTH;
title.height = HEIGHT;
const tc = title.getContext("2d");
const titleTex = new THREE.CanvasTexture(title);
titleTex.colorSpace = THREE.SRGBColorSpace;
titleTex.generateMipmaps = false;
titleTex.minFilter = THREE.LinearFilter;
const post = new THREE.ShaderMaterial({
  depthTest: false,
  uniforms: { src: { value: null }, title: { value: titleTex }, jelly: { value: 0 }, phase: { value: 0 }, vig: { value: 0.2 } },
  vertexShader: "varying vec2 vUv; void main(){ vUv=uv; gl_Position=vec4(position.xy,0.,1.); }",
  fragmentShader: `
    varying vec2 vUv; uniform sampler2D src, title; uniform float jelly, phase, vig;
    vec3 shoulder(vec3 c){ vec3 k=max(c-.72,0.); return min(c,vec3(.72)) + .28*(1.-exp(-k/.28)); }
    void main(){
      vec2 p=(vUv-.5)*vec2(.8,1.); float r=length(p); vec2 d=p/max(r,1e-4);
      float ring=exp(-pow((r-phase*.85)/.13,2.));
      float w=jelly*(ring*.085*sin((r-phase*.85)*26.) - .05*(1.-smoothstep(0.,.6,r)))*smoothstep(0.,.3,r);
      vec2 q=d*w/vec2(.8,1.);
      vec3 c=vec3(texture2D(src,vUv+q*1.12).r, texture2D(src,vUv+q).g, texture2D(src,vUv+q*.88).b);
      c=mix(c, vec3(.45,.95,.68), jelly*ring*.26);
      c+=jelly*pow(ring,8.)*.22;
      c=shoulder(c);
      c*=1.-vig*smoothstep(.35,.8,r);
      vec4 t=texture2D(title,vUv);
      c=c*(1.-t.a)+t.rgb;
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
    }`,
});
const postScene = new THREE.Scene();
postScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post));
const postCam = new THREE.Camera();

function drawTitle(f) {
  tc.clearRect(0, 0, WIDTH, HEIGHT);
  if (f < CUE.title) return;
  const word = [..."史萊姆捏捏工坊"];
  tc.textAlign = "center";
  tc.textBaseline = "middle";
  tc.lineJoin = "round";
  word.forEach((ch, i) => {
    const t = span(f, CUE.title + i * 1.5, CUE.title + i * 1.5 + 9);
    if (t <= 0) return;
    tc.save();
    tc.translate(WIDTH / 2 + (i - 3) * 134, 250 + Math.abs(i - 3) * 7);
    tc.rotate((i - 3) * 0.022);
    const s = backOut(t);
    tc.scale(s, s * (1 + 0.25 * Math.sin(t * Math.PI)));
    tc.font = '900 134px "Noto Sans TC", "Microsoft JhengHei"';
    tc.strokeStyle = "#17463a";
    tc.lineWidth = 34;
    tc.strokeText(ch, 0, 0);
    tc.fillStyle = "#fffdf5";
    tc.fillText(ch, 0, 0);
    tc.restore();
  });
}

function aim(cam, { pos, look }, fov) {
  cam.position.set(...pos);
  cam.fov = fov;
  cam.updateProjectionMatrix();
  cam.lookAt(...look);
}

export function seek(f) {
  f = clamp(Math.round(f), 0, FRAMES - 1);
  const cam = cameraAt(f);
  aim(gameCam, cam.game, cam.fov);
  if (f >= CUE.preview) {
    valley.update(f);
    renderer.setRenderTarget(gameRT);
    renderer.render(valley.scene, gameCam);
  }
  if (cam.room) {
    const win = editor.draw(f);
    editorTex.needsUpdate = true;
    if (win) screenMat.uniforms.win.value.set(win.x0, win.y0, win.x1, win.y1);
    else screenMat.uniforms.win.value.set(2, 2, 2, 2);
    room.update(f);
    aim(roomCam, cam.room, cam.fov);
    renderer.setRenderTarget(roomRT);
    renderer.render(room.scene, roomCam);
  }
  drawTitle(f);
  titleTex.needsUpdate = true;
  post.uniforms.src.value = (cam.room ? roomRT : gameRT).texture;
  const j = span(f, CUE.cross - 8, CUE.cross + 9);
  post.uniforms.jelly.value = Math.sin(j * Math.PI) ** 1.3;
  post.uniforms.phase.value = j;
  renderer.setRenderTarget(null);
  renderer.render(postScene, postCam);
}

const post2 = (url, canvas, type) =>
  new Promise((ok) => canvas.toBlob(ok, type, 0.92)).then((body) => fetch(url, { method: "POST", body }));

window.film = {
  FRAMES,
  seek,
  /** 送出一幀 */
  async send(f, name) {
    seek(f);
    await post2(`/frame?name=${name ?? ""}`, renderer.domElement, name?.endsWith(".webp") ? "image/webp" : "image/png");
  },
  /** 把多張畫面排成一張總表 */
  async sheet(frames, name, cols = 4, w = 400) {
    const c = document.createElement("canvas");
    const h = w * (HEIGHT / WIDTH);
    const cell = h + 50;
    c.width = cols * (w + 16) + 16;
    c.height = Math.ceil(frames.length / cols) * cell + 16;
    const x = c.getContext("2d");
    x.fillStyle = "#f2eee5";
    x.fillRect(0, 0, c.width, c.height);
    x.imageSmoothingQuality = "high";
    frames.forEach((f, i) => {
      seek(f);
      const [px, py] = [16 + (i % cols) * (w + 16), 16 + Math.floor(i / cols) * cell];
      x.drawImage(renderer.domElement, px, py, w, h);
      const s = SHOTS.find((k) => f >= k.from && f <= k.to);
      x.fillStyle = "#1a1814";
      x.font = '700 21px "Noto Sans TC"';
      x.fillText(`${s.no} ${s.name}　f${f}　${(f / 30).toFixed(1)}s`, px + 2, py + h + 28);
    });
    await post2(`/frame?name=${name}`, c, "image/png");
  },
};

// ───── 預覽頁的時間軸 ─────
const bar = document.getElementById("bar");
const info = document.getElementById("info");
let playing = false;
function show(f) {
  seek(f);
  bar.value = f;
  const s = SHOTS.find((k) => f >= k.from && f <= k.to);
  info.textContent = `f${f}　${(f / 30).toFixed(2)}s　鏡 ${s.no} ${s.name}`;
}
bar.max = FRAMES - 1;
bar.oninput = () => show(+bar.value);
document.getElementById("play").onclick = () => {
  playing = !playing;
  const t0 = performance.now() - ((+bar.value % (FRAMES - 1)) / 30) * 1000;
  const tick = () => {
    if (!playing) return;
    const f = Math.floor(((performance.now() - t0) / 1000) * 30);
    show(Math.min(f, FRAMES - 1));
    if (f >= FRAMES - 1) playing = false;
    else requestAnimationFrame(tick);
  };
  tick();
};
show(0);
window.ready = true;
