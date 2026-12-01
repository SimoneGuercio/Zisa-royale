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
function surface(color) {
  if (typeof color === "object") return color;
  if (!materials.has(color))
    materials.set(
      color,
      new T.MeshStandardMaterial({ color, roughness: 0.79 }),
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
  const turf = [0x69874b, 0x6a8b4b, 0x789550];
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
  box(650, 9, 65, 0xa7a17e, ground, 0, 0, 0);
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
function fitCamera() {
  const w = Math.max(1, board.clientWidth),
    h = Math.max(1, board.clientHeight);
  if (w === fitCamera.w && h === fitCamera.h) return;
  fitCamera.w = w;
  fitCamera.h = h;
  const scale = Math.max(1, (0.652 / w) * h);
  camera.aspect = w / h;
  camera.position.set(0, 1000 * scale, 810 * scale);
  camera.lookAt(0, 0, 8);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld();
  renderer.setSize(w, h, false);
}
function buildTower(o) {
  const rig = new T.Group(),
    team = o.s ? 0x287a9f : 0xbb5a44;
  const stone = 0xd6b18a,
    cap = 0xf0cd91,
    width = o.king ? 67 : 47,
    height = o.king ? 59 : 44;
  box(width + 13, 5, width + 13, 0xb8a17c, rig, 0, 2, 0);
  box(width, height, width, stone, rig, 0, height / 2 + 4, 0);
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
  box(12, 15, 2, team, rig, 0, height - 8, width / 2 + 2);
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
  const key = new T.DirectionalLight(0xffe6c9, 2.1);
  key.position.set(-42, 66, 33);
  target.add(key);
  const rim = new T.DirectionalLight(0xacc7dd, 1.52);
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
  view.addEventListener("click", (e) => {
    const r = view.getBoundingClientRect();
    hitTest.setFromCamera(
      new T.Vector2(
        ((e.clientX - r.left) / r.width) * 2 - 1,
        1 - ((e.clientY - r.top) / r.height) * 2,
      ),
      camera,
    );
    if (hitTest.ray.intersectPlane(plane, world))
      play(world.x + WIDTH / 2, world.z + CENTER);
  });
  frame.after(view);
  frame.hidden = true;
  board.dataset.renderer = "webgl";
  document.querySelector("#homeScene").append(makeCover());
  let previous = performance.now();
  window.draw3D = () => {
    fitCamera();
    const now = performance.now(),
      dt = Math.min(0.05, (now - previous) / 1000);
    previous = now;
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
function makeCover() {
  const coverCam = new T.PerspectiveCamera(36, 1.9, 1, 3000);
  coverCam.position.set(460, 340, 435);
  coverCam.lookAt(0, 15, -175);
  renderer.setSize(840, 442, false);
  renderer.render(scene, coverCam);
  const cover = new Image();
  cover.src = renderer.domElement.toDataURL("image/webp", 0.88);
  cover.alt = "";
  cover.width = 840;
  cover.height = 442;
  return cover;
}
function buildCardArt() {
  const cam = new T.PerspectiveCamera(34, 1, 1, 320);
  cam.position.set(37, 55, 110);
  cam.lookAt(0, 29, 0);
  let index = 0;
  const list = [...styles];
  function next() {
    if (index >= list.length) {
      cardsUI();
      if (page === "collection") renderCollection();
      return;
    }
    const [name, style] = list[index++];
    const fig = buildLegend(name),
      hex = "#" + new T.Color(style.coat).getHexString();
    poseLegend(fig, "attack", 0, 0.23);
    cardColors.set(name, hex);
    studio.background.setHex(style.coat).lerp(new T.Color(0x26313b), 0.48);
    studio.add(fig);
    renderer.setSize(128, 128, false);
    renderer.render(studio, cam);
    cardArt.set(name, renderer.domElement.toDataURL("image/webp", 0.82));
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
  portraitCam.position.set(0, 63 * renderScale, 122 * renderScale);
  portraitCam.lookAt(0, 29 * (spec?.scale || 1), 0);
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
