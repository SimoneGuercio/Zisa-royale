import * as T from "three";
import { unzipSync } from "fflate";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { clone } from "three/addons/utils/SkeletonUtils.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { buildLegend, clipDuration, poseLegend, styles } from "./legends.js";

const board = document.querySelector("#board");
const frame = document.querySelector("#arena");
const preview = document.querySelector("#preview");
const status = document.querySelector("#modelStatus");
const scene = new T.Scene();
scene.background = new T.Color(0x92b5a2);
const camera = new T.PerspectiveCamera(37, 600 / 920, 1, 3100);
const renderer = makeRenderer();
const ground = new T.Group();
scene.add(ground);
const materials = new Map();
const water = new T.MeshStandardMaterial({
  color: 0x258f91,
  roughness: 0.27,
  metalness: 0.18,
});
const world = new T.Vector3();
const hitTest = new T.Raycaster();
const plane = new T.Plane(new T.Vector3(0, 1, 0), 0);
const models = new Map();
const useBuiltIn = document.querySelector("#preferBuiltIn"),
  sourceControl = document.querySelector("#modelSourceControl");
try {
  useBuiltIn.checked = localStorage.zisaPreferBuiltIn === "1";
} catch {}
useBuiltIn.onchange = () => {
  try {
    localStorage.zisaPreferBuiltIn = useBuiltIn.checked ? "1" : "0";
  } catch {}
};
function importedModel(name) {
  return useBuiltIn.checked ? undefined : models.get(name);
}
function showSourceOption() {
  sourceControl.hidden = models.size === 0;
}
const objects = new Map();
const particles = new Map();
const loader = new GLTFLoader();

function makeRenderer() {
  try {
    const r = new T.WebGLRenderer({ antialias: true, alpha: false });
    r.setPixelRatio(Math.min(window.devicePixelRatio, 1.55));
    r.shadowMap.enabled = true;
    r.shadowMap.type = T.PCFSoftShadowMap;
    r.toneMapping = T.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.12;
    return r;
  } catch {
    return null;
  }
}
function light(target, shadows = false) {
  target.add(new T.HemisphereLight(0xfff0d7, 0x677d65, 2.25));
  const sun = new T.DirectionalLight(0xffdbac, 2.85);
  sun.position.set(-425, 720, 325);
  sun.castShadow = shadows;
  sun.shadow.mapSize.set(1536, 1536);
  Object.assign(sun.shadow.camera, {
    left: -680,
    right: 680,
    top: 720,
    bottom: -720,
    far: 1700,
  });
  sun.shadow.normalBias = 1;
  sun.shadow.bias = -0.00015;
  target.add(sun);
}
const grassColors = new Set([0x779652, 0x6a8a43, 0x719649, 0x799d52]);
const stoneColors = new Set([
  0xbba889, 0xcdb58e, 0xd4bf9e, 0xc8b699, 0xc6a074, 0xd6b18a, 0xd4b485,
  0xe9c896, 0xf0cd91, 0xbaa582, 0xb8a17c,
]);
const textures = new Map();
function terrainTexture(kind) {
  if (textures.has(kind)) return textures.get(kind);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const g = canvas.getContext("2d");
  let seed = kind === "water" ? 2069 : 841;
  const random = () => {
    seed = (1664525 * seed + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  g.fillStyle = kind === "water" ? "#a8c9c8" : "#dedbcf";
  g.fillRect(0, 0, 128, 128);
  if (kind === "water") {
    for (let i = 0; i < 32; i++) {
      const x = random() * 128,
        y = random() * 128,
        r = 8 + random() * 15;
      g.strokeStyle = i % 2 ? "rgba(241,252,238,.36)" : "rgba(26,104,121,.19)";
      g.lineWidth = 0.85 + random() * 1.5;
      g.beginPath();
      g.ellipse(x, y, r, 1 + random() * 3, 0, 0.1, 3.8);
      g.stroke();
    }
  } else {
    for (let i = 0; i < 950; i++) {
      const x = random() * 128,
        y = random() * 128,
        l = random();
      g.fillStyle = l > 0.5 ? "rgba(255,251,222,.2)" : "rgba(63,56,35,.12)";
      g.fillRect(
        x,
        y,
        1 + random() * 2,
        kind === "grass" ? 2 + random() * 5 : 1 + random() * 2,
      );
    }
    if (kind === "stone") {
      for (let y = 8; y < 128; y += 24) {
        g.fillStyle = "rgba(45,34,21,.14)";
        g.fillRect(0, y, 128, 1);
        for (let x = (y % 3) * 15; x < 128; x += 36) g.fillRect(x, y, 1, 24);
      }
    }
  }
  const map = new T.CanvasTexture(canvas);
  map.colorSpace = T.SRGBColorSpace;
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.anisotropy = renderer
    ? Math.min(4, renderer.capabilities.getMaxAnisotropy())
    : 1;
  if (kind === "water") map.repeat.set(3.2, 1.3);
  textures.set(kind, map);
  return map;
}
function surface(color) {
  if (typeof color === "object") return color;
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({
        color,
        roughness: 0.79,
        map: grassColors.has(color)
          ? terrainTexture("grass")
          : stoneColors.has(color)
            ? terrainTexture("stone")
            : null,
      }),
    );
  return materials.get(color);
}
function mesh(geometry, color, parent, x, y, z) {
  const fig = new T.Mesh(geometry, surface(color));
  fig.position.set(x, y, z);
  fig.castShadow = true;
  fig.receiveShadow = true;
  parent.add(fig);
  return fig;
}
function box(w, h, d, color, parent, x, y, z) {
  return mesh(new T.BoxGeometry(w, h, d), color, parent, x, y, z);
}
function tube(top, bottom, height, color, parent, x, y, z, sides = 12) {
  return mesh(
    new T.CylinderGeometry(top, bottom, height, sides),
    color,
    parent,
    x,
    y,
    z,
  );
}
function jewel(radius, color, parent, x, y, z) {
  return mesh(new T.IcosahedronGeometry(radius, 0), color, parent, x, y, z);
}
function arch(parent, x, y, z, w, h, color) {
  const r = w / 2;
  box(w, h - r, 2, color, parent, x, y + (h - r) / 2, z);
  mesh(
    new T.CircleGeometry(r, 16, 0, Math.PI),
    color,
    parent,
    x,
    y + h - r,
    z + 1.1,
  ).castShadow = false;
}
function buildGarden() {
  const turf = [0x6a8a43, 0x719649, 0x799d52];
  const tiles = [0xbba889, 0xcdb58e, 0xd4bf9e, 0xc8b699];
  box(1200, 12, 1500, 0x7f9a73, ground, 0, -25, 0);
  box(650, 18, 1016, 0xc2a57a, ground, 0, -11, 0);
  for (const z of [-256, 256]) {
    box(600, 4, 448, 0x779652, ground, 0, -2, z);
    for (let i = 0; i < 8; i++) {
      const dz = z - 196 + 56 * i;
      box(574, 0.09, 54, turf[i % turf.length], ground, 0, 0.06, dz);
      for (const x of [-160, 160]) {
        for (let tile = 0; tile < 4; tile++) {
          box(
            20,
            0.6,
            55,
            tiles[(i + tile + (z > 0 ? 1 : 0)) % tiles.length],
            ground,
            x + (tile - 1.5) * 20,
            0.4,
            dz,
          );
        }
      }
    }
  }
  water.map = terrainTexture("water");
  water.color.setHex(0x219eab);
  box(650, 9, 65, 0xa7a17e, ground, 0, 0, 0);
  for (const z of [-29, 29]) {
    box(649, 3, 7, 0xd6b18a, ground, 0, 4.3, z);
    box(643, 1, 3, 0xe9c896, ground, 0, 6.1, z);
  }
  box(650, 1, 51, water, ground, 0, 5, 0);
  for (const x of [-160, 160]) {
    for (let step = -5; step <= 5; step++) {
      const h = 5 + 9 * Math.cos((step * Math.PI) / 12);
      box(86, h, 7.8, tiles[(step + 8) % 4], ground, x, h / 2 + 1, step * 8);
      for (const dx of [-41, 41])
        box(5, 5, 7.8, 0x9b805f, ground, x + dx, h + 3, step * 8);
    }
    for (const dx of [-43, 43])
      for (const z of [-42, 42]) {
        box(9, 13, 9, 0xc2a17a, ground, x + dx, 8, z);
        jewel(4, 0xeac690, ground, x + dx, 17, z);
      }
  }
  for (const z of [-347, -249, -151, 151, 249, 347]) {
    box(53, 5, 79, 0xdac6a0, ground, 0, 2, z);
    box(44, 1, 69, water, ground, 0, 5, z);
    for (const x of [-52, 52]) {
      box(38, 7, 67, 0xb4a581, ground, x, 3, z);
      box(31, 2, 58, 0x5b7c42, ground, x, 7, z);
      for (let i = 0; i < 5; i++) {
        const dx = Math.cos(i * 2.7) * 11;
        jewel(
          3,
          [0xffd984, 0xe8978a, 0xe9ded2][i % 3],
          ground,
          x + dx,
          9,
          z - 22 + i * 11,
        );
      }
    }
  }
  for (const x of [-267, 267])
    for (const z of [-408, -265, -120, 120, 265, 408]) {
      tube(4, 7, 65, 0x866043, ground, x, 32, z);
      for (let i = 0; i < 9; i++) {
        const angle = (i * Math.PI * 2) / 9;
        const frond = mesh(
          new T.SphereGeometry(1, 8, 5),
          i % 2 ? 0x4c7842 : 0x72954c,
          ground,
          x + Math.cos(angle) * 15,
          65,
          z + Math.sin(angle) * 15,
        );
        frond.scale.set(24, 3.8, 6.6);
        frond.rotation.y = -angle;
        frond.rotation.z = Math.sin(i * 2) * 0.12;
      }
    }
  for (const x of [-307, 307])
    for (let i = 0; i < 13; i++) {
      const z = -462 + i * 77;
      box(17, 11, 73, tiles[i % 4], ground, x, 3, z);
      if (i === 6) continue;
      box(13, 13, 50, 0x4c7039, ground, x, 12, z);
      for (let plant = 0; plant < 6; plant++) {
        jewel(
          6,
          plant % 2 ? 0x658449 : 0x557848,
          ground,
          x,
          19,
          z - 20 + plant * 8,
        );
      }
      if (i % 3 === 0) {
        const inboard = x * 0.78;
        tube(2, 3, 37, 0x3f584d, ground, inboard, 18, z);
        box(8, 9, 8, 0xffdb97, ground, inboard, 39, z);
        jewel(6, 0x3e5448, ground, inboard, 47, z);
      }
    }
  for (const side of [-1, 1]) {
    for (const z of [-438, -321, -203, 203, 321, 438]) {
      const x = side * 292;
      box(14, 32, 14, 0xb8a17c, ground, x, 15, z);
      box(19, 5, 19, 0xe9c896, ground, x, 31, z);
      for (const dx of [-5, 5]) box(4, 5, 4, 0xf0cd91, ground, x + dx, 35, z);
    }
    for (const z of [-446, -358, -268, -175, 175, 268, 358, 446]) {
      for (let i = 0; i < 5; i++) {
        const color = [0xe8c06b, 0xdd9584, 0xc1b877][i % 3];
        jewel(
          2.4,
          color,
          ground,
          side * (227 + Math.sin(z + i * 2.7) * 11),
          6,
          z + i * 7,
        );
      }
    }
  }
  for (const s of [-1, 1]) {
    const z = s * 403;
    const rose = mesh(
      new T.CircleGeometry(27, 24),
      s < 0 ? 0xa86652 : 0x46808b,
      ground,
      0,
      0.13,
      z,
    );
    rose.rotation.x = -Math.PI / 2;
    const trim = mesh(
      new T.RingGeometry(22.8, 25.1, 24),
      0xe5c694,
      ground,
      0,
      0.18,
      z,
    );
    trim.rotation.x = -Math.PI / 2;
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const stone = box(
        7,
        0.4,
        7,
        0xf0cd91,
        ground,
        Math.cos(a) * 13,
        0.3,
        z + Math.sin(a) * 13,
      );
      stone.rotation.y = a + Math.PI / 4;
    }
  }
  const front = -490;
  box(278, 97, 46, 0xc6a074, ground, 0, 47, front - 23);
  for (const x of [-132, 132])
    box(22, 109, 55, 0xd4b485, ground, x, 55, front - 24);
  for (const y of [10, 38, 69, 96])
    box(294, 3, 8, 0xe9c896, ground, 0, y, front);
  for (const x of [-82, 0, 82]) {
    arch(ground, x, 3, front + 4, 33, 33, 0x8e6e52);
    arch(ground, x, 3, front + 6, 25, 28, 0x564738);
  }
  for (const y of [43, 74])
    for (const x of [-100, -50, 0, 50, 100]) {
      arch(ground, x, y, front + 4, 15, 20, 0x705239);
      box(4, 14, 0.8, 0xd3a573, ground, x, y + 7, front + 6);
    }
  for (let x = -129; x < 140; x += 16)
    box(8, 7, 8, 0xe9c896, ground, x, 101, front);
  for (const x of [-125, -63, 63, 125]) {
    tube(2.9, 3.65, 33, 0xe9c896, ground, x, 17, front + 12);
    box(10, 3, 7, 0xe9c896, ground, x, 32, front + 11);
  }
}
function batchGarden() {
  ground.updateMatrixWorld(true);
  const bins = new Map();
  for (const item of [...ground.children]) {
    if (!bins.has(item.material)) bins.set(item.material, []);
    const geo = item.geometry.index
      ? item.geometry.toNonIndexed()
      : item.geometry.clone();
    bins.get(item.material).push(geo.applyMatrix4(item.matrixWorld));
    item.geometry.dispose();
    item.removeFromParent();
  }
  for (const [material, geos] of bins) {
    const geometry = mergeGeometries(geos);
    geos.forEach((g) => g.dispose());
    if (geometry) mesh(geometry, material, ground, 0, 0, 0);
  }
}
const cameraButton = document.querySelector("#arenaCamera");
const cameraText = document.querySelector("#arenaCameraText");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let closeCamera = false;
try {
  closeCamera = localStorage.getItem("zisaArenaCamera") === "close";
} catch {}
let cameraMix = Number(closeCamera),
  cameraX = 0,
  cameraZ = 8;
const positioning = new T.Vector3();
const deployCorners = [
  [-WIDTH / 2, BANK],
  [WIDTH / 2, BANK],
  [WIDTH / 2, CENTER - END],
  [-WIDTH / 2, CENTER - END],
];

function cameraLabel() {
  cameraButton.setAttribute("aria-pressed", String(closeCamera));
  cameraText.textContent = closeCamera ? "Vista intera" : "Ravvicina";
}

function fightFocus() {
  const active = units.filter((unit) => unit.hp > 0);
  if (!active.length || reducedMotion.matches) return { x: 0, z: 62 };
  let x = 0,
    z = 0,
    sum = 0;
  for (const unit of active) {
    // Prefer units near the bridges and units already fighting.
    const weight =
      1 +
      (unit.attack ? 1.55 : 0) +
      (1 - Math.min(1, Math.abs(unit.y - CENTER) / CENTER));
    x += (unit.x - WIDTH / 2) * weight;
    z += (unit.y - CENTER) * weight;
    sum += weight;
  }
  return {
    x: T.MathUtils.clamp((x / sum) * 0.6, -109, 109),
    z: T.MathUtils.clamp(z / sum + 31, -190, 216),
  };
}

function fitCamera(dt) {
  const w = Math.max(1, board.clientWidth),
    h = Math.max(1, board.clientHeight);
  const resized = w !== fitCamera.w || h !== fitCamera.h;
  if (resized) {
    fitCamera.w = w;
    fitCamera.h = h;
    camera.aspect = w / h;
    renderer.setSize(w, h, false);
  }
  // Keep the map projection still while a card is held over the arena.
  if (!drag?.ghost) {
    cameraMix = T.MathUtils.lerp(
      cameraMix,
      Number(closeCamera),
      reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 10),
    );
    const focus = closeCamera ? fightFocus() : { x: 0, z: 8 };
    const follow = reducedMotion.matches ? 1 : 1 - Math.exp(-dt * 2.45);
    cameraX = T.MathUtils.lerp(cameraX, focus.x, follow);
    cameraZ = T.MathUtils.lerp(cameraZ, focus.z, follow);
  }
  const scale = Math.max(1, (0.652 / w) * h);
  camera.fov = T.MathUtils.lerp(37, 31.7, cameraMix);
  camera.position.set(
    cameraX,
    T.MathUtils.lerp(1000, 749, cameraMix) * scale,
    cameraZ + T.MathUtils.lerp(802, 731, cameraMix) * scale,
  );
  camera.lookAt(cameraX, 0, cameraZ);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  if (!dropZone.hidden) {
    const points = deployCorners.map(([x, z]) => {
      positioning.set(x, 0, z).project(camera);
      return (
        ((positioning.x + 1) * 50).toFixed(2) +
        "% " +
        ((1 - positioning.y) * 50).toFixed(2) +
        "%"
      );
    });
    dropZone.style.clipPath = "polygon(" + points.join(", ") + ")";
  }
}
function buildTower(o) {
  const rig = new T.Group(),
    team = o.s ? 0x226f9a : 0xad483d;
  const stone = 0xd6b18a,
    cap = 0xf0cd91,
    width = o.king ? 67 : 47,
    height = o.king ? 59 : 44;
  box(width + 13, 5, width + 13, 0xb8a17c, rig, 0, 2, 0);
  box(width, height, width, stone, rig, 0, height / 2 + 4, 0);
  for (const dx of [-1, 1])
    for (const dz of [-1, 1]) {
      box(
        5,
        height,
        5,
        0xf0cd91,
        rig,
        dx * (width / 2 - 2),
        height / 2 + 4,
        dz * (width / 2 - 2),
      );
    }
  box(width + 4, 3, width + 4, 0xe9c896, rig, 0, 11, 0);
  box(width + 7, 5, width + 7, cap, rig, 0, height + 5, 0);
  box(width + 2, 9, width + 2, team, rig, 0, height + 11, 0);
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      box(
        12,
        13,
        12,
        cap,
        rig,
        x * (width / 2 - 5),
        height + 19,
        z * (width / 2 - 5),
      );
    }
  arch(rig, 0, 7, width / 2 + 0.5, o.king ? 23 : 15, 26, 0x695343);
  box(14, 19, 1.4, team, rig, 0, height - 8, width / 2 + 2);
  box(14, 2, 2, 0xf0cd91, rig, 0, height + 2, width / 2 + 2);
  for (const s of [-1, 1]) {
    const flag = box(2, 17, 12, team, rig, s * (width / 2 + 1), height - 6, 0);
    flag.rotation.z = s * 0.04;
  }
  jewel(3, 0xf5dfaa, rig, 0, height - 6, width / 2 + 4);
  if (o.king) {
    const crown = tube(13, 9, 7, team, rig, 0, height + 18, 0, 8);
    crown.rotation.y = Math.PI / 8;
    jewel(5, 0xffd27a, rig, 0, height + 25, 0);
  }
  return rig;
}
const healthGeometry = new T.PlaneGeometry(34, 4);
const barBg = new T.MeshBasicMaterial({ color: 0x132321, depthTest: false });
const barFg = new T.MeshBasicMaterial({ color: 0x81d883, depthTest: false });
const unitBaseGeo = new T.RingGeometry(13, 16, 24);
const unitBases = [0xd77969, 0x78cee4].map(
  (color) => new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
);
function makeCharacter(name, spec) {
  if (!spec) return { rig: buildLegend(name) };
  const rig = clone(spec.root);
  const scale = (53 / spec.size) * spec.scale;
  rig.scale.multiplyScalar(scale);
  rig.position.set(
    -spec.center.x * scale,
    -spec.minY * scale,
    -spec.center.z * scale,
  );
  const mixer = new T.AnimationMixer(rig);
  const actions = new Map(
    spec.clips.map((clip) => [
      clip.name.trim().toLowerCase(),
      mixer.clipAction(clip),
    ]),
  );
  return { rig, mixer, actions };
}
function characterClip(model, state) {
  return (
    model.actions?.get(state) ||
    (state === "move" ? model.actions?.get("walk") : undefined)
  );
}
function playCharacter(model, state, dt, time, progress) {
  if (!model.mixer) {
    poseLegend(model.rig, state, time, progress);
    return;
  }
  const exact = characterClip(model, state);
  const action = exact || model.actions.get("idle");
  if (action && action !== model.current) {
    model.current?.fadeOut(0.12);
    const once = exact && Boolean(clipDuration[state]);
    action
      .reset()
      .setLoop(once ? T.LoopOnce : T.LoopRepeat, once ? 1 : Infinity);
    action.clampWhenFinished = Boolean(once);
    action.fadeIn(0.1).play();
    model.current = action;
  }
  model.mixer.update(dt);
}
function newObject(o) {
  const group = new T.Group(),
    spec = importedModel(o.p?.[0]);
  const model = o.p ? makeCharacter(o.p[0], spec) : { rig: buildTower(o) };
  const { rig } = model;
  group.add(rig);
  if (o.p) {
    const base = new T.Mesh(unitBaseGeo, unitBases[o.s]);
    base.position.y = 0.4;
    base.rotation.x = -Math.PI / 2;
    group.add(base);
  }
  const bar = new T.Group();
  bar.position.y = o.p
    ? spec
      ? (53 * spec.scale * spec.height) / spec.size + 7
      : (styles.get(o.p[0])?.height || 1) * 55 + 7
    : o.king
      ? 90
      : 74;
  const bg = new T.Mesh(healthGeometry, barBg),
    hp = new T.Mesh(healthGeometry, barFg);
  bg.scale.set(1.13, 1.6, 1);
  hp.renderOrder = 2;
  bg.renderOrder = 1;
  bar.add(bg, hp);
  group.add(bar);
  scene.add(group);
  return { ...model, group, bar, hp, spec };
}
function removeObject(view) {
  view.mixer?.stopAllAction();
  view.group.removeFromParent();
  if (!view.o.p)
    view.rig.traverse((m) => {
      if (m.isMesh) m.geometry.dispose();
    });
}
function animate(view, o, dt, now) {
  const targetX = o.x - WIDTH / 2,
    targetZ = o.y - CENTER;
  const blend = !online || host || !view.ready ? 1 : 1 - Math.exp(-dt * 23);
  view.group.position.x = T.MathUtils.lerp(
    view.group.position.x,
    targetX,
    blend,
  );
  view.group.position.z = T.MathUtils.lerp(
    view.group.position.z,
    targetZ,
    blend,
  );
  view.ready = true;
  view.bar.visible = o.hp > 0;
  view.hp.scale.x = Math.max(0, o.hp / o.max);
  if (!o.p) {
    view.rig.scale.set(1, o.hp > 0 ? 1 : 0.18, 1);
    view.rig.rotation.y = o.s ? Math.PI : 0;
  } else {
    const state =
      o.hp <= 0
        ? "defeat"
        : o.attack > 0.16
          ? "attack"
          : o.special > 0.01
            ? "special"
            : o.walk
              ? "move"
              : "idle";
    view.defeatTime =
      state === "defeat"
        ? Math.max(o.defeat || 0, (view.defeatTime || 0) + dt)
        : 0;
    const progress =
      state === "defeat"
        ? view.defeatTime / 0.68
        : state === "attack"
          ? (0.42 - o.attack) / 0.26
          : state === "special"
            ? 1 - o.special / 0.39
            : 0;
    const scale = o.giant > 0 ? 1.46 : 1;
    view.group.scale.setScalar(
      T.MathUtils.lerp(view.group.scale.x, scale, Math.min(1, dt * 11)),
    );
    view.group.rotation.y =
      (o.angle ?? (o.s ? Math.PI : 0)) +
      (view.mixer && o.p[0] === "Iona" && state === "special"
        ? progress * Math.PI * 2
        : 0);
    playCharacter(view, state, dt, now + o.x * 0.033, progress);
  }
  view.bar.quaternion
    .copy(view.group.quaternion)
    .invert()
    .multiply(camera.quaternion);
}
const fxGeo = new T.RingGeometry(0.8, 1, 20),
  shotGeo = new T.IcosahedronGeometry(1, 0);
const fxColors = {
  slow: 0xbce77d,
  heal: 0x82eebb,
  area: 0xff9b58,
  stun: 0xc2a3ff,
  drain: 0xfb7bc8,
  rage: 0xffd46f,
  tower: 0xffe6a3,
  deployment: 0x8feaff,
};
function showEffects() {
  const alive = new Set();
  for (const e of effects) {
    alive.add(e.id);
    let visual = particles.get(e.id);
    if (!visual) {
      const color = fxColors[e.kind] || 0xffc775;
      const m = new T.MeshBasicMaterial({
        color,
        transparent: true,
        side: T.DoubleSide,
        depthWrite: false,
        blending: T.AdditiveBlending,
      });
      const ring = new T.Mesh(fxGeo, m),
        shot = new T.Mesh(shotGeo, m);
      ring.rotation.x = -Math.PI / 2;
      scene.add(ring, shot);
      visual = { ring, shot, m };
      particles.set(e.id, visual);
    }
    const p = 1 - e.life * 2;
    visual.m.opacity = Math.max(0, 1 - p);
    visual.ring.position.set(e.x - WIDTH / 2, 2, e.y - CENTER);
    visual.ring.scale.setScalar(8 + p * (e.kind === "area" ? 57 : 28));
    visual.shot.position.set(
      T.MathUtils.lerp(e.fromX, e.x, p) - WIDTH / 2,
      15 + Math.sin(Math.PI * p) * 30,
      e.fromY - CENTER + (e.y - e.fromY) * p,
    );
    visual.shot.visible = e.kind !== "deployment";
    visual.shot.scale.setScalar(e.kind === "tower" ? 4 : 6);
  }
  for (const [id, v] of particles)
    if (!alive.has(id)) {
      v.ring.removeFromParent();
      v.shot.removeFromParent();
      v.m.dispose();
      particles.delete(id);
    }
}
const fountains = [];
function initWater() {
  for (const z of [-347, -151, 151, 347])
    for (let i = 0; i < 4; i++) {
      const m = mesh(
        new T.SphereGeometry(1.55, 7, 5),
        0xabedf1,
        scene,
        0,
        10,
        z,
      );
      m.castShadow = false;
      fountains.push({ z, i, m });
    }
}
function updateWater(now) {
  if (water.map) water.map.offset.set((now * 0.026) % 1, (now * 0.012) % 1);
  for (const { z, i, m } of fountains) {
    const phase = (now * 0.78 + i * 0.25) % 1;
    m.position.set(
      Math.sin(i * 2.4) * 12 * phase,
      7 + 34 * 4 * phase * (1 - phase),
      z + Math.cos(i * 2.4) * 14 * phase,
    );
  }
}
function localArchive() {
  return new Promise((resolve) => {
    const r = indexedDB.open("zisa-models", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("models");
    r.onsuccess = () => resolve(r.result);
    r.onerror = r.onblocked = () => resolve(null);
  });
}
const db = localArchive().catch(() => null);
async function writeModel(name, data, scale) {
  const archive = await db;
  if (!archive) throw Error("Archivio locale non disponibile");
  await new Promise((resolve, reject) => {
    const tx = archive.transaction("models", "readwrite"),
      store = tx.objectStore("models");
    if (data) store.put({ data, scale }, name);
    else store.delete(name);
    tx.oncomplete = resolve;
    tx.onabort = tx.onerror = () => reject(tx.error);
  });
}
async function decode(data, scale) {
  if (data.byteLength < 20 || data.byteLength > 15000000)
    throw Error("Il GLB deve essere inferiore a 15 MB");
  const bytes = new DataView(data),
    length = bytes.getUint32(12, true);
  if (
    bytes.getUint32(0, true) !== 0x46546c67 ||
    bytes.getUint32(16, true) !== 0x4e4f534a ||
    length > data.byteLength - 20
  )
    throw Error("File GLB non valido");
  const def = JSON.parse(
    new TextDecoder().decode(new Uint8Array(data, 20, length)),
  );
  if (
    [...(def.images || []), ...(def.buffers || [])].some(
      (i) => i.uri && !i.uri.startsWith("data:"),
    )
  )
    throw Error("Le risorse del modello devono essere incorporate");
  const { scene: root, animations: clips } = await loader.parseAsync(data, "");
  const box = new T.Box3().setFromObject(root),
    size = box.getSize(new T.Vector3());
  if (box.isEmpty() || !Number.isFinite(size.y))
    throw Error("Modello senza geometria");
  root.traverse((m) => {
    if (m.isMesh) {
      m.castShadow = true;
      m.receiveShadow = true;
    }
  });
  return {
    root,
    clips,
    scale,
    size: Math.max(size.x, size.y, size.z, 0.001),
    height: size.y,
    center: box.getCenter(new T.Vector3()),
    minY: box.min.y,
  };
}
async function importModel(file, name, scale) {
  const data = await file.arrayBuffer(),
    spec = await decode(data, scale);
  await writeModel(name, data, scale);
  models.set(name, spec);
  showSourceOption();
}
const normalize = (name) => name.toLowerCase().replace(/[^a-z0-9]/g, "");
async function batchImport(files, includePortraits = false) {
  let count = 0,
    photos = 0,
    failed = 0;
  const byName = new Map(
    roster.map((p, i) => [normalize(p[0]), { name: p[0], i }]),
  );
  const jobs = [];
  for (const item of files) {
    const file = item.file || item,
      relativePath = item.path || file.webkitRelativePath;
    const key = byName.get(normalize(file.name.replace(/\.[^.]+$/, "")));
    if (!key) continue;
    if (/\.glb$/i.test(file.name)) jobs.push({ file, key, model: true });
    else if (
      includePortraits &&
      /(^|\/)portraits\//.test(relativePath) &&
      file.type.startsWith("image/")
    )
      jobs.push({ file, key });
  }
  status.textContent = "Importazione in corso…";
  for (const { file, key, model } of jobs) {
    try {
      if (model) {
        await importModel(file, key.name, 1);
        count++;
      } else {
        await savePortrait(file, String(key.i));
        photos++;
      }
    } catch {
      failed++;
    }
  }
  status.textContent =
    count +
    " modelli e " +
    photos +
    " ritratti salvati su questo dispositivo" +
    (failed ? " · " + failed + " errori" : "");
}
document.querySelector("#importModel").onclick = async () => {
  try {
    const f = document.querySelector("#modelFile").files[0];
    if (!f) throw Error("Seleziona un file GLB");
    const name = roster[Number(pick.value)][0],
      scale = T.MathUtils.clamp(
        Number(document.querySelector("#modelScale").value) || 1,
        0.2,
        4,
      );
    await importModel(f, name, scale);
    status.textContent = "Modello salvato · " + name;
  } catch (e) {
    status.textContent = e.message;
  }
};
document.querySelector("#bulkModels").onchange = async (e) => {
  await batchImport(e.target.files);
  e.target.value = "";
};
document.querySelector("#labFolder").onchange = async (e) => {
  await batchImport(e.target.files, true);
  e.target.value = "";
};
document.querySelector("#labZip").onchange = async (e) => {
  const input = e.target,
    file = input.files[0];
  if (!file) return;
  try {
    if (file.size > 35_000_000)
      throw Error("L’archivio deve essere inferiore a 35 MB");
    status.textContent = "Apertura archivio…";
    let total = 0;
    const entries = unzipSync(new Uint8Array(await file.arrayBuffer()), {
      filter: (entry) => {
        const match = entry.name.match(
          /(?:^|\/)(models|portraits)\/[^/]+\.(glb|png|jpe?g|webp)$/i,
        );
        if (!match || entry.originalSize > 15_000_000) return false;
        total += entry.originalSize;
        if (total > 70_000_000) throw Error("L’archivio contiene troppi dati");
        return true;
      },
    });
    const files = Object.entries(entries).map(([path, data]) => {
      const name = path.split("/").at(-1),
        ext = name.split(".").at(-1).toLowerCase();
      return {
        path,
        file: new File([data], name, {
          type:
            ext === "glb"
              ? "model/gltf-binary"
              : ext === "jpg"
                ? "image/jpeg"
                : "image/" + ext,
        }),
      };
    });
    if (!files.length) throw Error("Nessun modello o ritratto nell’archivio");
    await batchImport(files, true);
  } catch (error) {
    status.textContent = error.message;
  } finally {
    input.value = "";
  }
};
document.querySelector("#removeModel").onclick = async () => {
  const name = roster[Number(pick.value)][0];
  try {
    await writeModel(name, null);
    models.delete(name);
    showSourceOption();
    status.textContent = "Modello rimosso · " + name;
  } catch (e) {
    status.textContent = e.message;
  }
};
async function restoreModels() {
  const archive = await db;
  if (!archive) return;
  const entries = await new Promise((resolve) => {
    const request = archive
      .transaction("models")
      .objectStore("models")
      .openCursor();
    const found = [];
    request.onsuccess = () => {
      const cursor = request.result;
      if (cursor) {
        found.push([cursor.key, cursor.value]);
        cursor.continue();
      } else resolve(found);
    };
    request.onerror = () => resolve(found);
  });
  for (const [key, value] of entries) {
    try {
      const spec = await decode(value.data, value.scale || 1);
      if (!models.has(key)) models.set(key, spec);
      showSourceOption();
    } catch {}
  }
}
void restoreModels();

function lightStudio(target) {
  target.add(new T.HemisphereLight(0xe4e9f1, 0x7f6750, 1.65));
  const key = new T.DirectionalLight(0xffe8ce, 2.45);
  key.position.set(-42, 66, 33);
  target.add(key);
  const rim = new T.DirectionalLight(0x9fcbff, 2.05);
  rim.position.set(45, 37, -49);
  target.add(rim);
}
const studio = new T.Scene();
studio.background = new T.Color(0x29443a);
lightStudio(studio);
const portraitCam = new T.PerspectiveCamera(34, 1, 1, 350);
portraitCam.position.set(47, 62, 107);
portraitCam.lookAt(0, 32, 0);
const previewScene = new T.Scene();
previewScene.background = new T.Color(0x252e36);
lightStudio(previewScene);
tube(23, 24, 4, 0x5d5c57, previewScene, 0, -2, 0, 40);
tube(21.5, 23, 1.5, 0x757169, previewScene, 0, 0.2, 0, 40);
const animationPick = document.querySelector("#modelAnimation");
const rotationPick = document.querySelector("#modelRotation");
const framingPick = document.querySelector("#modelFraming");
const previewStatus = document.querySelector("#previewStatus");
let previewRenderer, previewModel, previewName, previewSpec;
let previewTime = 0,
  previewState;
document.querySelector("#restartAnimation").onclick = () => restartPreview();
function restartPreview() {
  previewTime = 0;
  previewModel?.mixer?.stopAllAction();
  if (previewModel) previewModel.current = undefined;
}
if (!renderer) previewStatus.textContent = "L’anteprima 3D richiede WebGL.";
if (renderer) {
  light(scene, true);
  buildGarden();
  batchGarden();
  initWater();
  const view = renderer.domElement;
  view.setAttribute("aria-label", "Arena 3D dei Giardini della Zisa");
  window.zisaPoint = (x, y) => {
    const r = view.getBoundingClientRect();
    if (
      x < r.left ||
      x > r.right ||
      y < r.top ||
      y > r.bottom ||
      !r.width ||
      !r.height
    )
      return null;
    hitTest.setFromCamera(
      new T.Vector2(
        ((x - r.left) * 2) / r.width - 1,
        1 - ((y - r.top) * 2) / r.height,
      ),
      camera,
    );
    if (!hitTest.ray.intersectPlane(plane, world)) return null;
    return { x: world.x + WIDTH / 2, y: world.z + CENTER };
  };
  view.addEventListener("click", (e) => {
    const point = window.zisaPoint(e.clientX, e.clientY);
    if (point) play(point.x, point.y);
  });
  frame.after(view);
  frame.hidden = true;
  board.dataset.renderer = "webgl";
  cameraButton.hidden = false;
  cameraLabel();
  cameraButton.onclick = () => {
    closeCamera = !closeCamera;
    cameraLabel();
    try {
      localStorage.setItem("zisaArenaCamera", closeCamera ? "close" : "wide");
    } catch {}
  };
  document.querySelector("#homeScene").append(makeCover());
  let previous = performance.now();
  window.draw3D = () => {
    const now = performance.now(),
      dt = Math.min(0.05, (now - previous) / 1000);
    previous = now;
    fitCamera(dt);
    const alive = new Set();
    for (const o of [...towers, ...units]) {
      alive.add(o.id);
      let v = objects.get(o.id);
      if (v && v.spec !== importedModel(o.p?.[0])) {
        removeObject(v);
        objects.delete(o.id);
        v = null;
      }
      if (!v) {
        v = newObject(o);
        objects.set(o.id, v);
      }
      v.o = o;
      animate(v, o, paused ? 0 : dt, now / 1000);
    }
    for (const [id, v] of objects)
      if (!alive.has(id)) {
        removeObject(v);
        objects.delete(id);
      }
    showEffects();
    updateWater(now / 1000);
    renderer.render(scene, camera);
    if (!ed.hidden) drawPreview(now / 1000, dt);
  };
  buildCardArt();
}
function coverBackdrop(parent) {
  const globe = new T.SphereGeometry(1950, 38, 27);
  const vert = globe.getAttribute("position"),
    colors = [];
  const horizon = new T.Color(0xe4c18b),
    upper = new T.Color(0x5d9bb4),
    white = new T.Color(0xffedbe);
  const sun = new T.Vector3(-0.2, 0.22, -0.95).normalize(),
    dir = new T.Vector3();
  for (let i = 0; i < vert.count; i++) {
    dir.fromBufferAttribute(vert, i).normalize();
    const color = horizon
      .clone()
      .lerp(upper, T.MathUtils.smoothstep(dir.y, 0.0, 0.57));
    color.lerp(white, Math.max(0, dir.dot(sun)) ** 30 * 0.71);
    color.toArray(colors, colors.length);
  }
  globe.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  parent.add(
    new T.Mesh(
      globe,
      new T.MeshBasicMaterial({
        side: T.BackSide,
        vertexColors: true,
        fog: false,
      }),
    ),
  );
  for (const [color, z, height, phase] of [
    [0x8d9e89, -1210, 132, 0.3],
    [0x718476, -970, 95, 2.4],
    [0x64745b, -770, 62, 1.3],
  ]) {
    const outline = new T.Shape();
    outline.moveTo(-1620, -90);
    for (let i = 0; i <= 60; i++) {
      const x = -1620 + i * 54;
      const ridge =
        0.6 +
        0.27 * Math.sin(i * 0.27 + phase) +
        0.19 * Math.sin(i * 0.65) +
        0.06 * Math.sin(i * 1.52);
      outline.lineTo(x, height * ridge + 28);
    }
    outline.lineTo(1620, -90);
    outline.closePath();
    const ridge = new T.Mesh(
      new T.ShapeGeometry(outline),
      new T.MeshBasicMaterial({ color, side: T.DoubleSide }),
    );
    ridge.position.z = z;
    parent.add(ridge);
  }
  for (let i = 0; i < 40; i++) {
    const x = -470 + i * 23,
      z = -646 + Math.sin(i * 3) * 38;
    const h = 14 + (i % 7) * 3,
      w = 12 + (i % 5) * 2;
    const house = box(
      w,
      h,
      17,
      [0xa48568, 0xb99773, 0xc0a384][i % 3],
      parent,
      x,
      h / 2 - 4,
      z,
    );
    house.castShadow = false;
    house.receiveShadow = false;
    const roof = box(w + 2, 2, 18, 0x80695d, parent, x, h - 3, z);
    roof.castShadow = false;
    roof.receiveShadow = false;
  }
}
function makeCover() {
  const coverCam = new T.PerspectiveCamera(42, 1.8, 1, 3000);
  const mobileCam = new T.PerspectiveCamera(39, 0.72, 1, 3000);
  coverCam.position.set(312, 182, 436);
  coverCam.lookAt(-4, 39, -320);
  mobileCam.position.set(322, 158, 425);
  mobileCam.lookAt(207, 53, 70);
  const coverModels = new T.Group();
  scene.add(coverModels);
  coverBackdrop(coverModels);
  for (const { name, x, z, size, angle, pose } of [
    { name: "Geraci", x: 239, z: 162, size: 2.08, angle: 0.27, pose: "idle" },
    {
      name: "Ferotti",
      x: 274,
      z: 93,
      size: 1.75,
      angle: 0.14,
      pose: "special",
    },
  ]) {
    const hero = buildLegend(name);
    hero.position.set(x, 0, z);
    hero.scale.setScalar(size);
    poseLegend(hero, pose, 0, 0.35);
    hero.rotation.y += angle;
    coverModels.add(hero);
  }
  scene.fog = new T.FogExp2(0xc0b48d, 0.00039);
  renderer.setSize(1008, 560, false);
  renderer.render(scene, coverCam);
  const cover = new Image();
  cover.width = 1008;
  cover.height = 560;
  cover.src = renderer.domElement.toDataURL("image/webp", 0.9);
  cover.alt = "";
  renderer.setSize(504, 700, false);
  renderer.render(scene, mobileCam);
  const compact = document.createElement("source");
  compact.media = "(max-width: 690px)";
  compact.srcset = renderer.domElement.toDataURL("image/webp", 0.9);
  const picture = document.createElement("picture");
  picture.append(compact, cover);
  coverModels.removeFromParent();
  scene.fog = null;
  return picture;
}
function buildCardArt() {
  const cam = new T.PerspectiveCamera(33, 1, 1, 320);
  const surface = document.createElement("canvas");
  surface.width = surface.height = 192;
  const g = surface.getContext("2d");
  const backdrop = new T.CanvasTexture(surface);
  backdrop.colorSpace = T.SRGBColorSpace;
  const paint = (style) => {
    const accent = new T.Color(style.aura),
      main = new T.Color(style.coat);
    const color = (x) => "#" + main.clone().lerp(accent, x).getHexString();
    const sky = g.createLinearGradient(0, 0, 180, 180);
    sky.addColorStop(0, color(0.22));
    sky.addColorStop(0.52, color(0.56));
    sky.addColorStop(1, color(0.04));
    g.fillStyle = sky;
    g.fillRect(0, 0, 192, 192);
    const halo = g.createRadialGradient(87, 74, 7, 87, 74, 98);
    halo.addColorStop(0, color(0.78));
    halo.addColorStop(1, "transparent");
    g.fillStyle = halo;
    g.fillRect(0, 0, 192, 192);
    g.strokeStyle = color(0.67);
    for (let i = 0; i < 5; i++) {
      g.globalAlpha = 0.16 + i * 0.014;
      g.beginPath();
      g.moveTo(-25, 38 + i * 39);
      g.lineTo(220, -56 + i * 39);
      g.stroke();
    }
    g.globalAlpha = 1;
    backdrop.needsUpdate = true;
    studio.background = backdrop;
  };
  let index = 0;
  const list = [...styles];
  function next() {
    if (index >= list.length) {
      cardsUI();
      if (page === "collection") renderCollection();
      studio.background = null;
      backdrop.dispose();
      return;
    }
    const [name, style] = list[index++];
    const fig = buildLegend(name);
    const side =
      style.wardrobe === "robe" || style.wardrobe === "tweed" ? -1 : 1;
    const target = 39 * style.height;
    cam.position.set(side * 21, 54 * style.height, 75);
    cam.lookAt(side * 2, target, 0);
    poseLegend(fig, "attack", 0.18, 0.28);
    cardColors.set(name, "#" + new T.Color(style.coat).getHexString());
    paint(style);
    studio.add(fig);
    renderer.setSize(160, 160, false);
    renderer.render(studio, cam);
    cardArt.set(name, renderer.domElement.toDataURL("image/webp", 0.9));
    fig.removeFromParent();
    if (fitCamera.w) {
      renderer.setSize(fitCamera.w, fitCamera.h, false);
      renderer.render(scene, camera);
    }
    requestAnimationFrame(next);
  }
  requestAnimationFrame(next);
}
function drawPreview(now, dt) {
  if (drawPreview.unavailable) return;
  if (!previewRenderer) {
    previewRenderer = makeRenderer();
    if (!previewRenderer) {
      drawPreview.unavailable = true;
      previewStatus.textContent = "L’anteprima 3D richiede WebGL.";
      return;
    }
    previewRenderer.shadowMap.enabled = false;
    previewRenderer.domElement.setAttribute(
      "aria-label",
      "Anteprima del personaggio",
    );
    preview.append(previewRenderer.domElement);
  }
  const name = roster[Number(pick.value) || 0][0],
    spec = importedModel(name),
    state = animationPick.value;
  if (name !== previewName || spec !== previewSpec) {
    previewModel?.mixer?.stopAllAction();
    previewModel?.group.removeFromParent();
    previewName = name;
    previewSpec = spec;
    const model = makeCharacter(name, spec);
    const group = new T.Group();
    group.add(model.rig);
    previewScene.add(group);
    previewModel = { ...model, group };
    restartPreview();
  }
  if (previewState !== state) {
    previewState = state;
    restartPreview();
  }
  const clip = characterClip(previewModel, state);
  const status = spec
    ? clip
      ? "Modello importato · " + clip.getClip().name
      : "Modello importato · animazione selezionata assente"
    : "Modello di Zisa Royale";
  if (previewStatus.textContent !== status) previewStatus.textContent = status;
  const w = preview.clientWidth,
    h = preview.clientHeight;
  if (!w || !h) return;
  if (w !== drawPreview.w || h !== drawPreview.h) {
    drawPreview.w = w;
    drawPreview.h = h;
    previewRenderer.setSize(w, h, false);
    portraitCam.aspect = w / h;
    portraitCam.updateProjectionMatrix();
  }
  const renderScale = Math.max(
    1,
    (spec?.scale || 1) * 0.84,
    0.83 / portraitCam.aspect,
  );
  const scale = spec?.scale || 1;
  const portrait = framingPick.value === "detail";
  const height = spec
    ? (53 * scale * spec.height) / spec.size
    : (styles.get(name)?.height || 1) * 58;
  portraitCam.position.set(
    0,
    portrait ? height * 0.92 + 16 : 63 * renderScale,
    (portrait ? 72 : 122) * renderScale,
  );
  portraitCam.lookAt(0, portrait ? height * 0.78 : 29 * scale, 0);
  previewModel.group.rotation.y = T.MathUtils.degToRad(
    Number(rotationPick.value),
  );
  previewTime += dt;
  const duration = clip?.getClip().duration || clipDuration[state];
  if (duration && clipDuration[state] && previewTime > duration + 0.65)
    restartPreview();
  playCharacter(
    previewModel,
    state,
    dt,
    previewTime,
    duration ? previewTime / duration : 0,
  );
  previewRenderer.render(previewScene, portraitCam);
}
