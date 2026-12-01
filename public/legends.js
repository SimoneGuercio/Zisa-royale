import * as T from "three";
import { lace, loft, sculptFace } from "./sculpt.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";

// Fictional, independently sculpted figures keyed by the existing roster names.
export const styles = new Map([
  [
    "Bush",
    {
      coat: 0x322d32,
      trim: 0xf0d6b8,
      hair: 0x603e29,
      skin: 0xe1ad83,
      cut: "swept",
      beard: 1,
      prop: "bottle",
      wardrobe: "apron",
      action: "toast",
      width: 0.97,
      height: 1.04,
      face: 0.94,
      aura: 0x68dcd6,
    },
  ],
  [
    "Campione",
    {
      coat: 0x263244,
      trim: 0xe0b355,
      hair: 0x3c2b26,
      skin: 0xcb916c,
      cut: "crop",
      glasses: "shade",
      prop: "speaker",
      wardrobe: "flight",
      action: "signal",
      width: 1.14,
      height: 0.91,
      face: 1.01,
      aura: 0xfac870,
    },
  ],
  [
    "Iona",
    {
      coat: 0x293049,
      trim: 0xd9e8fc,
      hair: 0x44291d,
      skin: 0xd5a077,
      cut: "swept",
      eyes: 0x4ab4e7,
      prop: "ribbon",
      wardrobe: "suit",
      action: "spin",
      width: 0.9,
      height: 1.09,
      face: 0.92,
      aura: 0xbce8ff,
    },
  ],
  [
    "Ferotti",
    {
      coat: 0x473052,
      trim: 0xa7e665,
      hair: 0x252229,
      skin: 0x958779,
      cut: "spiked",
      prop: "flask",
      wardrobe: "alchemy",
      action: "brew",
      width: 0.98,
      height: 1.07,
      face: 1.07,
      aura: 0xbaee75,
    },
  ],
  [
    "Gambe",
    {
      coat: 0x526044,
      trim: 0xf8a52a,
      hair: 0x6a4839,
      skin: 0xc38d63,
      cut: "crop",
      beard: 1,
      prop: "gauntlet",
      wardrobe: "jungle",
      action: "kick",
      width: 1.19,
      height: 0.9,
      face: 1.08,
      aura: 0xffa744,
    },
  ],
  [
    "Geraci",
    {
      coat: 0x6c614e,
      trim: 0xcab68a,
      hair: 0x3b302b,
      skin: 0xdfa678,
      cut: "curl",
      prop: "staff",
      wardrobe: "robe",
      action: "slam",
      width: 1.22,
      height: 1.09,
      face: 1.03,
      aura: 0xe6c489,
    },
  ],
  [
    "Passiglia",
    {
      coat: 0x456349,
      trim: 0xcbb879,
      hair: 0x342b27,
      skin: 0xbd8e6e,
      cut: "tied",
      prop: "guitar",
      wardrobe: "scout",
      action: "strum",
      width: 0.89,
      height: 1.1,
      face: 0.96,
      aura: 0x90d77d,
    },
  ],
  [
    "Crivello",
    {
      coat: 0x243945,
      trim: 0x53ebde,
      hair: 0x292a30,
      skin: 0xad775b,
      cut: "spiked",
      beard: 2,
      prop: "gem",
      wardrobe: "tech",
      action: "orbit",
      width: 1.04,
      height: 1.02,
      face: 1.0,
      aura: 0x4af5d9,
    },
  ],
  [
    "Piero",
    {
      coat: 0x6e7153,
      trim: 0xbdb7a1,
      hair: 0x4b322a,
      skin: 0xe1af8e,
      cut: "bald",
      beard: 2,
      prop: "dish",
      wardrobe: "tweed",
      action: "scan",
      width: 0.99,
      height: 1.06,
      face: 1.02,
      aura: 0xae9bff,
    },
  ],
  [
    "Riggio",
    {
      coat: 0x302a50,
      trim: 0xebe580,
      hair: 0x322731,
      skin: 0xbc8065,
      cut: "curl",
      beard: 1,
      prop: "bands",
      wardrobe: "stage",
      action: "dance",
      width: 0.91,
      height: 0.99,
      face: 1.01,
      aura: 0xe5ef8c,
    },
  ],
  [
    "Carlaccio",
    {
      coat: 0x212633,
      trim: 0x76adf6,
      hair: 0x302422,
      skin: 0xd39974,
      cut: "crop",
      glasses: "shade",
      prop: "decks",
      wardrobe: "dj",
      action: "mix",
      width: 1,
      height: 0.93,
      face: 1.06,
      aura: 0x8cafff,
    },
  ],
  [
    "Albanese",
    {
      coat: 0xa6c5dc,
      trim: 0xffe6ae,
      hair: 0x392c2a,
      skin: 0xe2af8a,
      cut: "tied",
      glasses: "round",
      prop: "lantern",
      wardrobe: "shirt",
      action: "flare",
      width: 0.95,
      height: 1.09,
      face: 0.91,
      aura: 0xffdea6,
    },
  ],
  [
    "Meli",
    {
      coat: 0x536147,
      trim: 0xbfc187,
      hair: 0x543a2c,
      skin: 0xd6a381,
      cut: "beret",
      glasses: "round",
      prop: "launcher",
      wardrobe: "uniform",
      action: "aim",
      width: 1.02,
      height: 0.91,
      face: 1.1,
      aura: 0xffa35c,
    },
  ],
  [
    "Guercio",
    {
      coat: 0x6799b3,
      trim: 0xc7e6ea,
      hair: 0x503225,
      skin: 0xe5a87d,
      cut: "curl",
      prop: "circuit",
      wardrobe: "engineer",
      action: "overload",
      width: 0.96,
      height: 1.02,
      face: 1.13,
      aura: 0x83ffdc,
    },
  ],
  [
    "Marco Iacchi",
    {
      coat: 0x804d38,
      trim: 0xffb36b,
      hair: 0x232836,
      skin: 0xbb7d57,
      cut: "beanie",
      beard: 1,
      prop: "wheel",
      wardrobe: "driver",
      action: "drive",
      width: 1.15,
      height: 0.91,
      face: 1.09,
      aura: 0xffae6f,
    },
  ],
]);
const generic = {
  coat: 0x365568,
  trim: 0xa2c8ce,
  hair: 0x41342f,
  skin: 0xcf9d7a,
  cut: "crop",
  action: "kick",
  width: 1,
  height: 1,
  face: 1,
  aura: 0xffc478,
};
function roundedPatch() {
  const shape = new T.Shape();
  shape.moveTo(-0.5, -0.35);
  shape.lineTo(-0.35, -0.5);
  shape.lineTo(0.35, -0.5);
  shape.lineTo(0.5, -0.35);
  shape.lineTo(0.5, 0.35);
  shape.lineTo(0.35, 0.5);
  shape.lineTo(-0.35, 0.5);
  shape.lineTo(-0.5, 0.35);
  shape.closePath();
  const geometry = new T.ExtrudeGeometry(shape, {
    depth: 0.22,
    bevelEnabled: true,
    bevelSegments: 1,
    bevelSize: 0.06,
    bevelThickness: 0.14,
  });
  geometry.translate(0, 0, -0.11);
  return geometry;
}
const shapes = {
  ball: new T.SphereGeometry(1, 18, 12),
  thinRing: new T.TorusGeometry(1, 0.085, 8, 24),
  upperArm: loft(
    [
      [-8.75, 2.1, 2.2],
      [-7, 2.48, 2.35],
      [-3.4, 2.95, 2.65],
      [-0.7, 3.3, 2.81],
      [1.6, 2.5, 2.35],
      [2.5, 0.1, 0.2],
    ],
    22,
    15,
  ),
  forearm: loft(
    [
      [-5.7, 1.56, 1.62],
      [-4.5, 1.72, 1.83],
      [-1.95, 2.18, 2.22],
      [0.48, 2.35, 2.37],
      [1.6, 1.89, 1.73],
    ],
    20,
    13,
  ),
  thigh: loft(
    [
      [-10, 2.1, 2.16],
      [-8.4, 2.35, 2.45],
      [-4, 3.03, 3.04],
      [0, 3.55, 3.57],
      [2.8, 2.64, 2.78],
    ],
    22,
    14,
  ),
  trouser: loft(
    [
      [-9.5, 1.9, 1.82],
      [-8.1, 2.04, 2.07],
      [-5.6, 2.35, 2.52],
      [-2.2, 2.73, 2.67],
      [0.4, 2.47, 2.55],
      [2.3, 2.01, 2.06],
    ],
    22,
    17,
  ),
  boot: loft(
    [
      [-10, 0.09, 0.1, 1.4],
      [-9.45, 2.19, 3.81, 1.43],
      [-8.7, 2.35, 4.11, 1.46],
      [-7.75, 2.29, 3.85, 1.5],
      [-6.74, 2.04, 2.75, 0.71],
      [-5.53, 1.83, 1.94, 0.04],
      [-4.38, 1.68, 1.68, -0.08],
    ],
    24,
    17,
  ),
  patch: roundedPatch(),
  sweep: new T.TorusGeometry(1, 0.065, 6, 24, Math.PI * 1.36),
  box: new T.BoxGeometry(1, 1, 1),
  tube: new T.CylinderGeometry(1, 1, 1, 10),
  gem: new T.OctahedronGeometry(1),
  ring: new T.TorusGeometry(1, 0.17, 7, 16),
  capsule: new T.CapsuleGeometry(0.5, 1, 5, 10),
};
const mats = new Map();
function material(color, glow = false) {
  const key = color + "-" + glow;
  if (!mats.has(key))
    mats.set(
      key,
      new T.MeshStandardMaterial({
        color,
        roughness: 0.72,
        emissive: glow ? color : 0,
        emissiveIntensity: 0.35,
      }),
    );
  return mats.get(key);
}
const finishes = {
  cloth: [0.79, 0],
  skin: [0.58, 0],
  satin: [0.37, 0.05],
  leather: [0.55, 0.035],
  metal: [0.29, 0.29],
  gloss: [0.26, 0.06],
};
function part(
  parent,
  shape,
  color,
  x,
  y,
  z,
  w,
  h,
  d,
  glow = false,
  finish = "cloth",
) {
  const mesh = new T.Mesh(
    typeof shape === "string" ? shapes[shape] : shape,
    material(color, glow),
  );
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.userData.finish = finish;
  parent.add(mesh);
  return mesh;
}
function joint(parent, x, y, z, name = "") {
  const group = new T.Group();
  group.name = name;
  group.position.set(x, y, z);
  parent.add(group);
  return group;
}
function prop(hand, style) {
  const c = style.trim;
  const add = (...args) => part(hand, ...args);
  switch (style.prop) {
    case "bottle":
      add("tube", 0x602d36, 0, -1.7, 4.2, 2.3, 7.6, 2.3);
      add("ball", 0x65303b, 0, 1.9, 4.2, 2.3, 2.2, 2.3);
      add("tube", 0x8c514e, 0, 4, 4, 1.7, 5, 1.7);
      add("tube", c, 0, 7, 4, 2, 2, 2);
      add("patch", 0xcbb891, 0, -0.95, 6.43, 3.4, 3.2, 0.5);
      break;
    case "speaker":
      add("patch", 0x262b36, 0, -1, 5, 9, 13, 9);
      add("tube", c, -3, 6, 5, 0.9, 5, 0.9);
      for (const y of [-3, 2]) {
        add("ring", c, 0, y, 7.8, 2.4, 2.4, 1.2, true);
        add("ball", 0x36404a, 0, y, 7.6, 2, 2, 0.8);
      }
      break;
    case "decks":
      add("patch", 0x212836, 0, 0, 6, 16, 5.8, 11).rotation.x = 0.4;
      for (const x of [-4, 4]) {
        add("ring", c, x, 1.2, 9, 2.6, 2.6, 1.5, true).rotation.x = -0.48;
        add("ball", 0x424e6b, x, 1, 8.8, 2.2, 2.2, 0.9);
      }
      for (const x of [-1.4, 1.4])
        add("patch", 0xdd82f5, x, 2, 9, 0.7, 2.3, 0.7, true);
      break;
    case "ribbon": {
      const flow = lace(
        [
          [0, -3, 3],
          [2, -0.8, 6],
          [1.8, 5.6, 8.2],
          [-2, 10.3, 9],
          [-5, 10.5, 10.8],
          [-6.3, 6.6, 12.4],
          [-3.4, 4, 12.1],
        ],
        0.51,
      );
      add(flow, 0xa9d7e9, 0, 0, 0, 1, 1, 1, false, "satin");
      add("gem", 0xd9f4ff, -3.3, 4, 12.1, 1.15, 1.8, 1.15, true);
      add("ball", 0x33465a, 0, -2.6, 2.6, 1.8, 2.3, 1.6, false, "metal");
      break;
    }
    case "flask":
      add("ball", 0x42796d, 0, 1, 6, 5.5, 5, 4.5, false, "gloss");
      add("ball", 0x7aff96, 0, -0.8, 7.23, 4.25, 2.75, 3.45, true);
      add("tube", 0x563e51, 0, 5, 6, 2.2, 5, 2.2);
      add("tube", 0xa88d59, 0, 7.4, 6, 2.4, 1.1, 2.4, false, "metal");
      add("ring", c, 0, 0, 6, 6, 4, 6);
      break;
    case "gauntlet":
    case "bands":
      add("capsule", c, 0, 1, 2, 7, 4, 7);
      add("box", 0x302d28, 0, 0, 5, 6, 1.5, 2);
      break;
    case "staff":
      add("tube", 0x66442f, 0, 5, 5, 1.4, 32, 1.4);
      for (const y of [-7, 2.4, 16.9, 19.1])
        add("tube", 0xb18a52, 0, y, 5, 1.55, 1.1, 1.55, false, "metal");
      add("gem", 0xdcc483, 0, 22.75, 5, 2.85, 4.4, 2.72, false, "metal");
      add(
        "thinRing",
        0xb99052,
        0,
        22.4,
        5,
        3.8,
        3.13,
        3.1,
        false,
        "metal",
      ).rotation.x = 0.67;
      break;
    case "guitar":
      add("ball", 0x9d4c38, 0, -1, 5, 6, 7, 2.4);
      add("ball", 0x492b2d, 0, 1, 7, 2, 2, 1);
      add("box", 0xb2794c, 2, 7, 5, 2.4, 14, 2).rotation.z = -0.25;
      add("box", c, 0, -3, 7, 4, 1, 1);
      break;
    case "gem":
      add("gem", c, 0, 5, 5, 5, 7, 5, true).rotation.z = 0.28;
      add("ring", 0x73bcff, 0, 5, 5, 7, 7, 7);
      break;
    case "dish":
      add("tube", 0x677975, 0, 3, 4, 1.4, 10, 1.4);
      add("ball", c, 0, 9, 5, 7, 6, 2);
      add("gem", 0x95ead2, 0, 9, 8, 2, 2, 4, true);
      break;
    case "lantern":
      add("box", 0xe8a150, 0, -2, 4, 5, 7, 5, true);
      for (const y of [-6, 2]) add("box", 0x784c34, 0, y, 4, 6, 2, 6);
      add("ring", 0x784c34, 0, 4, 4, 2.3, 2.3, 2.3);
      break;
    case "launcher":
      add("box", 0x374458, 0, 0, 6, 6, 6, 12);
      add("tube", 0xf48f42, 0, 1, 12, 3, 4, 3).rotation.x = Math.PI / 2;
      add("box", c, 0, 4, 7, 2, 2, 3);
      break;
    case "circuit":
      add("box", 0x328762, 0, 0, 5, 9, 7, 1.5);
      for (const x of [-2.7, 0, 2.7]) add("box", c, x, 0, 6, 1.5, 4, 1, true);
      add("gem", 0xffa05d, 0, 2, 7, 1.7, 1.7, 1.7, true);
      break;
    case "wheel":
      add("ring", 0x232836, 0, 1, 6, 6, 6, 6, false, "leather");
      add("thinRing", 0x89563c, 0, 1, 6.75, 5.9, 5.9, 2, false, "metal");
      add("ball", 0x7e8890, 0, 1, 6.75, 1.58, 1.58, 0.81, false, "metal");
      add("patch", 0x48494a, 0, 1, 6, 9, 1.5, 1.6);
      add("box", c, 0, -1, 6, 1.5, 5, 1.5);
      break;
  }
}
const longSleeves = new Set([
  "apron",
  "flight",
  "suit",
  "alchemy",
  "robe",
  "tweed",
  "shirt",
  "uniform",
  "engineer",
  "driver",
]);
function makeJacket(style) {
  const loose = ["robe", "alchemy", "flight"].includes(style.wardrobe);
  const base = new T.Color(style.coat);
  const shadow = base.clone().multiplyScalar(0.68);
  const highlight = base.clone().lerp(new T.Color(0xcab596), 0.13);
  const profile = [
    [-11, 7.2, 4.35],
    [-9.2, 7.8, 4.97],
    [-6, 7.42, 5.13],
    [-2, 7.05, 5.61],
    [3.8, 8.05, 6.1],
    [8.8, 9.42, 5.62],
    [11.4, 8.27, 5.2],
    [13.2, 5.74, 4.13],
    [14.5, 2.4, 2.3],
  ];
  return loft(
    profile,
    32,
    28,
    (x, y, z, theta) => {
      const a = loose ? 1.13 : 0.77;
      const tension = Math.exp(-((y + 5) ** 2) / 19);
      const diagonal = Math.sin(theta * 9 + y * 0.73) * tension;
      const drape = (Math.cos(theta * 7) * Math.max(0, -y)) / 11;
      const amount = 1 + a * (0.058 * diagonal + 0.05 * drape);
      return [x * amount, z * amount];
    },
    (x, y, z, theta) => {
      const ripple =
        0.31 +
        0.23 * Math.sin(theta * 9 + y * 0.73) +
        0.11 * Math.sin(theta * 21 - y);
      return base
        .clone()
        .lerp(shadow, ripple)
        .lerp(highlight, Math.max(0, y) / 46);
    },
  );
}
// Garment panels conform to the jacket's rendered surface, even where it folds.
function dressFront(torso, jacket, style) {
  if (!["apron", "suit", "tweed", "robe"].includes(style.wardrobe)) return;
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 0, -1));
  const form = new T.Mesh(jacket, new T.MeshBasicMaterial());
  const sample = (x, y) => {
    ray.ray.origin.set(x, y, 15);
    return ray.intersectObject(form, false)[0]?.point.z || 0;
  };
  function panel(rows, color, offset, finish) {
    const positions = [],
      indices = [],
      uv = [];
    const last = rows.length - 1,
      steps = Math.ceil((rows[last][0] - rows[0][0]) / 0.59),
      cols = 7;
    let section = 0;
    for (let i = 0; i <= steps; i++) {
      const v = i / steps,
        y = T.MathUtils.lerp(rows[0][0], rows[last][0], v);
      while (section < last - 1 && y > rows[section + 1][0]) section++;
      const a = rows[section],
        b = rows[section + 1],
        q = (y - a[0]) / (b[0] - a[0]);
      const left = T.MathUtils.lerp(a[1], b[1], q),
        right = T.MathUtils.lerp(a[2], b[2], q);
      for (let j = 0; j <= cols; j++) {
        const u = j / cols,
          x = T.MathUtils.lerp(left, right, u);
        positions.push(
          x,
          y,
          sample(x, y) + offset + 0.11 * Math.sin(u * Math.PI),
        );
        uv.push(u, v);
        if (i < steps && j < cols) {
          const n = i * (cols + 1) + j;
          indices.push(
            n,
            n + 1,
            n + cols + 1,
            n + 1,
            n + cols + 2,
            n + cols + 1,
          );
        }
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
    geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
    geo.setIndex(indices);
    geo.computeVertexNormals();
    part(torso, geo, color, 0, 0, 0, 1, 1, 1, false, finish);
  }
  const mirrored = (r) => r.map(([y, l, r]) => [y, -r, -l]);
  if (style.wardrobe === "apron") {
    panel(
      [
        [4, -3.7, 3.7],
        [8, -4.75, 4.75],
        [13, -3.8, 3.8],
      ],
      0xdcd2bc,
      0.14,
    );
    panel(
      [
        [-10, -6, 6],
        [-5.7, -6.8, 6.8],
        [-1, -5.33, 5.33],
        [5.3, -4.15, 4.15],
        [8, -3.7, 3.7],
      ],
      0x262a2e,
      0.24,
    );
    const strap = [
      [5.8, 3.3, 4.35],
      [9.1, 4, 5.2],
      [12.5, 4.05, 4.9],
    ];
    panel(strap, 0x353942, 0.3);
    panel(mirrored(strap), 0x353942, 0.3);
    panel(
      [
        [-6.3, -2.8, 2.8],
        [-5.9, -3.2, 3.2],
        [-3.4, -3.3, 3.3],
      ],
      0x4b4d51,
      0.38,
    );
  } else if (style.wardrobe === "robe") {
    panel(
      [
        [-3, -0.25, 2.8],
        [3.6, -2.5, 1.3],
        [8, -5.95, -1.7],
        [12.4, -5.4, -1.8],
      ],
      0xb4a07d,
      0.21,
    );
    panel(
      [
        [-5, -4.6, -0.6],
        [-0.2, -2.9, 1.2],
        [4.4, -0.17, 4.05],
        [8, 2.19, 7],
        [12.1, 3.3, 5.4],
      ],
      0x928466,
      0.33,
    );
    panel(
      [
        [-5.8, -7, 7],
        [-4.5, -7.15, 7.15],
        [-3.85, -7, 7],
      ],
      0xc3b08a,
      0.5,
    );
  } else {
    const dark = style.wardrobe === "suit";
    panel(
      [
        [-4.2, -0.26, 0.26],
        [1, -1.26, 1.26],
        [6.9, -2.37, 2.37],
        [12.8, -3.8, 3.8],
      ],
      dark ? 0xe2e1da : 0xc2bda5,
      0.14,
    );
    const lapel = [
      [0.4, 0.85, 1.65],
      [6.4, 1.77, 3.6],
      [8.95, 2.16, 4.84],
      [11.3, 2.86, 5.1],
      [13, 3.24, 4.03],
    ];
    panel(lapel, dark ? 0x45536a : 0x858164, 0.3, "satin");
    panel(mirrored(lapel), dark ? 0x45536a : 0x858164, 0.3, "satin");
    panel(
      [
        [-2, -0.25, 0.25],
        [-1.2, -0.66, 0.66],
        [7.8, -0.4, 0.4],
        [9.22, -0.48, 0.48],
        [10.5, -0.8, 0.8],
      ],
      dark ? 0x232e46 : 0x4b4439,
      0.36,
      "satin",
    );
  }
  form.material.dispose();
}
function makeFigure(style) {
  const rig = new T.Group(),
    body = joint(rig, 0, 0, 0);
  const seated = style.wardrobe === "tweed";
  body.scale.set(style.width * 0.94, style.height, 0.97);
  const torso = joint(body, 0, 25, 0, "torso");
  const head = joint(torso, 0, 22.4, 0.65, "head");
  head.scale.set(style.face * 1.065, 1.065, 1.06);
  const fabric = new T.Color(style.coat);
  const seam = fabric.clone().lerp(new T.Color(0xc0ad8e), 0.21).getHex();
  const trousers =
    style.wardrobe === "suit"
      ? 0x2b2e31
      : style.wardrobe === "uniform"
        ? 0x4c5844
        : style.wardrobe === "robe"
          ? 0x625746
          : 0x303436;
  const leather = style.wardrobe === "robe" ? 0x423b32 : 0x303234;
  const jacket = makeJacket(style);
  part(torso, jacket, 0xffffff, 0, 0, 0, 1, 1, 1);
  dressFront(torso, jacket, style);
  part(torso, "tube", style.skin, 0, 17, 0.12, 2.55, 5.8, 2.35, false, "skin");
  part(torso, "tube", style.coat, 0, 13.7, 0.1, 3.02, 2.07, 2.85);
  part(torso, "patch", 0x3c3933, 0, -6, 5.7, 14, 1.44, 0.71);
  part(torso, "patch", style.trim, 0, -6, 6.1, 2.3, 1.81, 0.59);
  outfit(torso, style);
  signatureKit(torso, style);
  for (const sign of [-1, 1]) {
    part(
      torso,
      lace(
        [
          [sign * 7.9, 10, 2.65],
          [sign * 8.15, 5, 4.4],
          [sign * 7.45, -1, 4.6],
          [sign * 7.12, -6.8, 4.62],
        ],
        0.11,
      ),
      seam,
      0,
      0,
      0,
      1,
      1,
      1,
    );
    part(
      torso,
      lace(
        [
          [sign * 5.2, 10.8, -4.18],
          [sign * 5.8, 5, -4.42],
          [sign * 5.4, -3.15, -4.47],
        ],
        0.09,
      ),
      seam,
      0,
      0,
      0,
      1,
      1,
      1,
    );
  }
  sculptFace(head, style, part);
  headgear(head, style);
  for (const sign of [-1, 1]) {
    const shoulder = joint(torso, sign * 8.65, 11, 0.05, "shoulder" + sign);
    const elbow = joint(shoulder, 0, -8.25, 0.02, "elbow" + sign);
    part(shoulder, "upperArm", style.coat, 0, 0, 0, 1, 1, 1);
    part(
      elbow,
      "forearm",
      longSleeves.has(style.wardrobe) ? style.coat : style.skin,
      0,
      0,
      0,
      1,
      1,
      1,
    );
    part(
      elbow,
      "tube",
      longSleeves.has(style.wardrobe) ? seam : style.coat,
      0,
      -5,
      0,
      1.77,
      1.35,
      1.82,
    );
    const hand = joint(elbow, 0, -6.55, 0, "wrist" + sign);
    part(hand, "ball", style.skin, 0, -0.3, 0, 1.63, 2.08, 1.2).rotation.z =
      sign * 0.1;
    part(
      hand,
      "ball",
      style.skin,
      sign * -0.99,
      -0.12,
      0.64,
      0.65,
      1.31,
      0.61,
    ).rotation.z = sign * -0.34;
    for (let i = 0; i < 3; i++) {
      part(
        hand,
        "ball",
        style.skin,
        sign * (i - 1) * 0.52,
        -1.35,
        0.49,
        0.43,
        0.83,
        0.63,
      );
    }
    if (sign === 1 || style.prop === "bands") {
      const grip = joint(hand, 0, -0.45, 0);
      grip.scale.setScalar(style.prop === "staff" ? 0.91 : 0.86);
      prop(grip, style);
    }
    const hip = joint(body, sign * 4.02, seated ? 18.5 : 20, 0, "hip" + sign);
    const knee = joint(hip, 0, -10, 0, "knee" + sign);
    part(hip, "thigh", trousers, 0, 0, 0, 1, 1, 1);
    part(knee, "trouser", trousers, 0, 0, 0, 1, 1, 1);
    part(knee, "boot", leather, 0, 0, 0, 1, 1, 1, false, "leather");
    const welt = new T.Color(leather)
      .lerp(new T.Color(0xae9380), 0.28)
      .getHex();
    part(knee, "patch", welt, 0, -7.95, 4.56, 2.65, 0.46, 0.54);
    for (const y of [-7, -6.5])
      part(knee, "patch", welt, 0, y, 2.2, 2.2, 0.27, 1.1);
  }
  if (seated) buildChair(body);
  mergeJointMeshes(rig);
  const flare = joint(rig, 0, 10, 1, "flare");
  for (let i = 0; i < 3; i++) {
    const spark = new T.Mesh(
      i === 0 ? shapes.sweep : shapes.gem,
      material(style.aura, true),
    );
    flare.add(spark);
  }
  flare.visible = false;
  return rig;
}

function outfit(torso, style) {
  const { coat, trim, wardrobe } = style;
  const shade = new T.Color(coat).multiplyScalar(0.56).getHex();
  const panel = (color, x, y, z, w, h, d = 1, angle = 0) => {
    part(
      torso,
      "patch",
      color,
      x,
      y,
      z > 0 ? z - 0.65 : z,
      w,
      h,
      d,
    ).rotation.z = angle;
  };
  const button = (color, x, y, z, r = 1) =>
    part(torso, "ball", color, x, y, z, r, r, 0.75);
  switch (wardrobe) {
    case "apron":
      panel(0x75433c, 0, 10.36, 5.78, 2.8, 1.37, 0.65);
      break;
    case "flight":
      for (const x of [-5, 5]) {
        panel(shade, x, 2, 7.05, 6.1, 13);
        panel(trim, x, 4.7, 7.9, 3.8, 2.2);
      }
      panel(0x59636e, 0, 0, 7.3, 0.8, 15);
      panel(0x29414d, 0, 0, -7.3, 13, 11, 2);
      break;
    case "suit":
    case "tweed":
      panel(trim, -4.75, 4.2, 6.42, 2.1, 0.55, 0.42, -0.15);
      for (const y of [-4.25, -6.8, -9.3])
        button(0x77705e, 0.24, y, 5.63, 0.37);
      break;
    case "alchemy":
      const cape = loft(
        [
          [-12, 8.5, 4.1, -3.15],
          [-7, 8.75, 4.15, -3.14],
          [1, 8.8, 3.98, -3.02],
          [8, 7.3, 4, -2.62],
          [11, 4.35, 3.3, -1.47],
        ],
        30,
        19,
        (x, y, z, angle) => [
          x * (1 + 0.075 * Math.cos(angle * 8)),
          z + 0.37 * Math.sin(angle * 8 + y * 0.1),
        ],
      );
      part(torso, cape, 0x382e48, 0, 0, 0, 1, 1, 1);
      for (const x of [-5, 5]) panel(0x765390, x, 1.8, 7, 5.6, 14, 2, x * 0.08);
      for (const x of [-5, 0, 5]) {
        part(torso, "tube", 0x6bb98f, x, -6, 8.7, 0.93, 4.4, 0.93, true);
        button(0xe4be80, x, -3.6, 8.7, 0.9);
      }
      break;
    case "jungle":
      panel(0x334434, 0, 0, 6.7, 16, 15);
      for (const x of [-6, -2, 2, 6]) panel(trim, x, 1, 7.5, 2, 6, 1, -0.45);
      panel(shade, 0, -1, -6.8, 12, 11, 4);
      break;
    case "robe":
      const cloth = loft(
        [
          [-16, 8.6, 5.85],
          [-13, 8.4, 5.4],
          [-8, 7.8, 5.25],
          [-3, 7.5, 4.98],
        ],
        31,
        16,
        (x, y, z, angle) => {
          const pleat = 1 + Math.cos(angle * 11 + y * 0.13) * 0.067;
          return [x * pleat, z * pleat];
        },
        (x, y, z, angle) =>
          new T.Color(0x9c8868).lerp(
            new T.Color(0x554b3b),
            0.32 + 0.22 * Math.sin(angle * 11 + y * 0.13),
          ),
      );
      part(torso, cloth, 0xffffff, 0, 0, 0, 1, 1, 1);
      panel(0x464338, 0, 4, -7.7, 13, 12, 4, 0.1);
      break;
    case "scout":
      panel(0xb3a074, 1, 1, 7.2, 3.2, 16, 1, 0.68);
      panel(shade, 0, 1, -8.5, 12, 13, 6);
      panel(trim, 0, 5, -11, 11, 2.7);
      panel(0x68513c, -5, -5, 7.8, 6, 6, 2);
      break;
    case "tech":
      for (const [x, h] of [
        [-5, 4],
        [-2.5, 7],
        [0, 9],
        [2.5, 6],
        [5, 11],
      ]) {
        panel(trim, x, -2 + h * 0.5, 7.8, 1.35, h);
      }
      for (const x of [-5, 5]) button(0x82c9ff, x, -4, 7.8, 1);
      break;
    case "stage":
      panel(0x55406e, 0, -0.2, 6.7, 15, 12);
      for (const x of [-5, 5]) panel(trim, x, -0.1, 7.45, 1.3, 11, 1, x * 0.12);
      panel(0xdac0ed, 0, -8, 6.5, 16, 1.5);
      break;
    case "dj":
      panel(0x3e4b66, 0, -1, 6.9, 14, 12);
      for (const x of [-4, 0, 4]) panel(trim, x, 0, 7.8, 2.2, 2.7, 1, x * 0.12);
      part(torso, "ring", 0xaeccf4, 0, 5, 6.7, 5, 4, 1);
      break;
    case "shirt":
      for (const x of [-3, 3]) panel(0xe5eaf0, x, 6, 6.5, 4, 5, 1, x * 0.15);
      panel(0x7198b1, -4, 1.15, 7, 4.5, 4);
      for (const y of [2, -1, -4]) button(0xf0f0dc, 0, y, 8, 0.65);
      for (const x of [-1, 1]) {
        part(torso, "ball", 0xc6e8df, x * 7.7, 3, -8, 5.9, 9, 1.4).rotation.z =
          x * -0.65;
        part(
          torso,
          "ball",
          0x8dbfbd,
          x * 5.6,
          -2,
          -8,
          4.4,
          5.9,
          1.2,
        ).rotation.z = x * -0.8;
      }
      break;
    case "uniform":
      panel(0x707c59, 0, 1, 6.6, 16, 15);
      for (const [x, y, a] of [
        [-4, -2, -0.4],
        [2, 4, 0.55],
        [4, -4, -0.6],
        [-4, 5, 0.3],
      ]) {
        panel(shade, x, y, 7.4, 4.9, 2.5, 1, a);
      }
      for (const x of [-4.5, 4.5]) panel(trim, x, 1, 8.1, 4.9, 2.1);
      break;
    case "engineer":
      panel(0x476d7e, 0, -7, 7, 16.3, 5.7);
      for (const x of [-4, 4]) panel(0xadcbd0, x, 3.6, 7.3, 2, 11, 1, x * 0.06);
      panel(0x4cbb8c, -4, 1.2, 8, 4.8, 4, 1, 0.17);
      for (let i = 0; i < 3; i++)
        button([0x86ffd7, 0xffcb70, 0xef7778][i], -5 + i, 1.5, 8.6, 0.43);
      break;
    case "driver":
      panel(0xba8665, 0, 2, 7, 15, 13);
      panel(shade, 0, -1, 7.7, 2, 14);
      for (const x of [-5, 5]) panel(0xf0c499, x, 4, 7.9, 3.6, 8, 1, x * 0.08);
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 2; j++)
          if ((i + j) % 2 === 0)
            panel(0xf5dfc1, 3 + i * 1.1, -3 + j * 1.1, 8.3, 1.1, 1.1);
      break;
    default:
      panel(trim, 0, 3, 7, 3.6, 9, 1, 0.22);
  }
}
function signatureKit(torso, style) {
  const add = (...args) => part(torso, ...args);
  const gold = 0xbcb080,
    leather = 0x5b4536,
    steel = 0x71868d,
    edge = style.trim;
  const seam = (pts, color, size) =>
    add(lace(pts, size), color, 0, 0, 0, 1, 1, 1);
  switch (style.wardrobe) {
    case "apron":
      add("patch", 0xb88e55, -3.87, 6.5, 5.13, 1.1, 1.35, 0.61, false, "metal");
      break;
    case "flight":
      for (const side of [-1, 1]) {
        add(
          "patch",
          0x51637a,
          side * 7.9,
          10.85,
          1.6,
          4.2,
          1.22,
          5,
          false,
          "satin",
        ).rotation.z = side * -0.22;
        add(
          "patch",
          gold,
          side * 7.9,
          11.44,
          2.38,
          1.7,
          0.5,
          2.5,
          false,
          "metal",
        );
      }
      break;
    case "alchemy":
      for (let i = 0; i < 3; i++) {
        add(
          "capsule",
          i === 0 ? 0x52b998 : 0xc2ad65,
          -6.8 + i * 1.5,
          -1.7 + i * 0.37,
          -6.4,
          1.2,
          2.9,
          1.25,
          false,
          "gloss",
        );
        add(
          "thinRing",
          gold,
          -6.8 + i * 1.5,
          -0.51 + i * 0.37,
          -6.5,
          0.65,
          0.66,
          0.55,
          false,
          "metal",
        ).rotation.x = Math.PI / 2;
      }
      add("gem", 0xa5df80, 0, 10.45, 5.95, 1.35, 1.63, 0.88, false, "gloss");
      break;
    case "jungle":
      for (const side of [-1, 1]) {
        add(
          "patch",
          0xb87943,
          side * 7.8,
          10.2,
          -0.25,
          3.9,
          2.95,
          5.25,
          false,
          "leather",
        ).rotation.z = side * -0.37;
        seam(
          [
            [side * 7, 11, 2],
            [side * 8.6, 9.5, 1.9],
            [side * 9.3, 9.5, 0.65],
          ],
          0xe4b166,
          0.16,
        );
      }
      break;
    case "robe":
      add(
        "thinRing",
        0xbf9a58,
        -4.19,
        7.2,
        6.45,
        1.37,
        1.43,
        0.95,
        false,
        "metal",
      );
      break;
    case "scout":
      add(
        "patch",
        leather,
        -6,
        2.1,
        -7.2,
        5.6,
        7.8,
        3.45,
        false,
        "leather",
      ).rotation.z = 0.22;
      add(
        "tube",
        0xb78251,
        -6.3,
        5.9,
        -7.65,
        2.76,
        8,
        2.65,
        false,
        "leather",
      ).rotation.z = 0.42;
      seam(
        [
          [-5.3, 11, 3.91],
          [-2, 6.9, 6.24],
          [3, -0.25, 5.95],
          [5.1, -4.7, 5.2],
        ],
        0xc9a66c,
        0.41,
      );
      break;
    case "tech":
      add("patch", 0x234d56, 0, 2.1, -6.16, 9, 10, 3.3, false, "metal");
      for (const i of [-1, 0, 1])
        add("patch", edge, i * 2.15, 2 + i * 0.55, -7.35, 1.1, 5.2, 0.9);
      seam(
        [
          [-4.1, 7.5, -6.35],
          [-5.4, 3, -7],
          [-4.5, 0.2, -6.8],
        ],
        0x62bac1,
        0.3,
      );
      break;
    case "tweed":
      add(
        "thinRing",
        0xbda381,
        -4.55,
        3.1,
        5.89,
        0.52,
        0.52,
        0.73,
        false,
        "metal",
      );
      seam(
        [
          [-4.4, 3, 5.91],
          [-3.8, 1.9, 6.08],
          [-2.8, 1.55, 6.17],
        ],
        gold,
        0.13,
      );
      break;
    case "stage":
      seam(
        [
          [-7.8, 10, 2.3],
          [-7.1, 7, 4.38],
          [-7.4, 4.3, 3.7],
        ],
        edge,
        0.27,
      );
      seam(
        [
          [7.8, 10, 2.3],
          [7.1, 7, 4.38],
          [7.4, 4.3, 3.7],
        ],
        edge,
        0.27,
      );
      break;
    case "dj":
      add("patch", 0x3c465e, 0, 2.3, -6.77, 8, 9, 3.35, false, "satin");
      for (let i = 0; i < 3; i++)
        add(
          "thinRing",
          0x809bd2,
          (i - 1) * 2.5,
          2.3,
          -7.81,
          0.73,
          0.73,
          0.95,
          false,
          "metal",
        );
      break;
    case "shirt":
      add("gem", 0xe8c777, -4.61, 4.63, 6.17, 0.82, 1.1, 0.58, false, "metal");
      break;
    case "uniform":
      for (const side of [-1, 1])
        add(
          "patch",
          0x8e916b,
          side * 7.76,
          10.54,
          0.18,
          4,
          1.45,
          5.5,
          false,
          "leather",
        ).rotation.z = side * -0.3;
      break;
    case "engineer":
      add(
        "patch",
        0x465b68,
        -4.5,
        -2.3,
        -6.17,
        5.26,
        7.13,
        4.47,
        false,
        "metal",
      );
      add(
        "tube",
        steel,
        -6.8,
        2.2,
        -7.09,
        1.62,
        4.1,
        1.53,
        false,
        "metal",
      ).rotation.z = 0.28;
      seam(
        [
          [-4.5, 4.5, -7.9],
          [-7.3, 6.3, -5],
          [-8.26, 8.6, -2.9],
          [-7, 10, -0.3],
        ],
        0xa6c8c1,
        0.42,
      );
      break;
    case "driver":
      seam(
        [
          [-5.85, 11.25, 4.01],
          [-4.9, 8.6, 5.4],
          [-4.15, 4, 6.29],
        ],
        0xe6be8f,
        0.21,
      );
      seam(
        [
          [5.85, 11.25, 4.01],
          [4.9, 8.6, 5.4],
          [4.15, 4, 6.29],
        ],
        0xe6be8f,
        0.21,
      );
      add("patch", 0x582e26, 0, 4.53, -6.48, 9, 4.4, 2.3, false, "leather");
      break;
  }
}
function headgear(head, style) {
  if (style.wardrobe === "dj") {
    const band = part(head, "sweep", 0x242a34, 0, 2.2, -0.54, 6.62, 7.53, 5.4);
    band.rotation.z = -Math.PI * 0.18;
    for (const sign of [-1, 1]) {
      part(head, "ball", 0x252a32, sign * 6.05, -0.3, -0.12, 1.27, 2.48, 2.21);
      part(head, "ball", 0x596176, sign * 6.96, -0.3, -0.12, 0.64, 1.83, 1.7);
    }
  }
  if (style.wardrobe === "alchemy")
    part(head, "thinRing", 0xbfc6ae, -6.46, -1.58, -0.04, 0.42, 0.71, 0.36);
}
function buildChair(body) {
  const charcoal = 0x32383b,
    metal = 0x626f77,
    upholstery = 0x2e414a;
  part(body, "patch", upholstery, 0, 17.4, -2, 14, 3, 21).rotation.x = 0.12;
  part(body, "patch", upholstery, 0, 23.3, -6.9, 14, 13, 3).rotation.x = -0.19;
  part(body, "patch", charcoal, 0, 6.6, 11.35, 12.7, 1.7, 6).rotation.x = 0.11;
  for (const sign of [-1, 1]) {
    const x = sign * 7.3;
    part(
      body,
      lace(
        [
          [x, 22.2, -6.8],
          [x, 16.3, -4.5],
          [x, 12.2, 4.3],
          [x, 6.9, 11.7],
        ],
        0.58,
      ),
      metal,
      0,
      0,
      0,
      1,
      1,
      1,
    );
    part(body, "patch", charcoal, x, 20, 0.55, 2.3, 2, 11).rotation.x =
      Math.PI / 2;
    const wheel = joint(body, sign * 9.15, 9.5, -2.8, "wheel" + sign);
    const rim = part(wheel, "thinRing", metal, 0, 0, 0, 8.14, 8.14, 3.8);
    rim.rotation.y = Math.PI / 2;
    const tyre = part(wheel, "thinRing", charcoal, 0, 0, 0, 9.15, 9.15, 9.4);
    tyre.rotation.y = Math.PI / 2;
    for (let i = 0; i < 6; i++)
      part(wheel, "tube", metal, 0, 0, 0, 0.24, 16, 0.22).rotation.x =
        (i * Math.PI) / 6;
    part(wheel, "ball", charcoal, 0, 0, 0, 1.1, 1.8, 1.8);
    part(
      body,
      "tube",
      charcoal,
      sign * 6.5,
      3.15,
      8.35,
      2.45,
      1.7,
      2.45,
    ).rotation.z = Math.PI / 2;
  }
}
// Bake decorative geometry into each joint once. Copies share buffers while
// their pivots, poses and visibility remain independent.
const bakedMat = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 1,
  metalness: 0,
});
bakedMat.onBeforeCompile = (shader) => {
  shader.vertexShader = shader.vertexShader
    .replace(
      "#include <common>",
      "#include <common>\nattribute vec2 finish;\nvarying vec2 vFinish;",
    )
    .replace(
      "#include <begin_vertex>",
      "#include <begin_vertex>\nvFinish = finish;",
    );
  shader.fragmentShader = shader.fragmentShader
    .replace("#include <common>", "#include <common>\nvarying vec2 vFinish;")
    .replace(
      "#include <roughnessmap_fragment>",
      "#include <roughnessmap_fragment>\nroughnessFactor = vFinish.x;",
    )
    .replace(
      "#include <metalnessmap_fragment>",
      "#include <metalnessmap_fragment>\nmetalnessFactor = vFinish.y;",
    );
};
const templates = new Map();
function mergeJointMeshes(root) {
  root.traverse((group) => {
    if (!group.isGroup) return;
    const source = group.children.filter(
      (mesh) =>
        mesh.isMesh &&
        mesh.material.emissiveIntensity === 0.35 &&
        mesh.material.emissive.getHex() === 0,
    );
    if (!source.length) return;
    const buffers = source.map((mesh) => {
      mesh.updateMatrix();
      const geometry = mesh.geometry.index
        ? mesh.geometry.toNonIndexed()
        : mesh.geometry.clone();
      geometry.applyMatrix4(mesh.matrix);
      const count = geometry.getAttribute("position").count;
      const [roughness, metalness] =
        finishes[mesh.userData.finish] || finishes.cloth;
      const data = new Float32Array(count * 2);
      for (let i = 0; i < data.length; i += 2) {
        data[i] = roughness;
        data[i + 1] = metalness;
      }
      geometry.setAttribute("finish", new T.BufferAttribute(data, 2));
      const existing = geometry.getAttribute("color");
      if (!existing) {
        const colors = new Float32Array(
          geometry.getAttribute("position").count * 3,
        );
        for (let i = 0; i < colors.length; i += 3)
          mesh.material.color.toArray(colors, i);
        geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
      }
      return geometry;
    });
    const merged = mergeGeometries(buffers);
    for (const geometry of buffers) geometry.dispose();
    if (!merged) return;
    for (const mesh of source) mesh.removeFromParent();
    const figure = new T.Mesh(merged, bakedMat);
    figure.castShadow = figure.receiveShadow = true;
    group.add(figure);
  });
}
export function buildLegend(name) {
  const style = styles.get(name) || generic;
  if (!templates.has(style)) templates.set(style, makeFigure(style));
  const figure = templates.get(style).clone(true);
  const pivot = (name) => figure.getObjectByName(name);
  figure.userData.pose = {
    action: style.action,
    torso: pivot("torso"),
    head: pivot("head"),
    eyes: [pivot("eye-1"), pivot("eye1")].filter(Boolean),
    flare: pivot("flare"),
    limbs: [-1, 1].map((side) => ({
      shoulder: pivot("shoulder" + side),
      elbow: pivot("elbow" + side),
      wrist: pivot("wrist" + side),
      hip: pivot("hip" + side),
      knee: pivot("knee" + side),
      wheel: pivot("wheel" + side),
    })),
  };
  return figure;
}

// [left arm, right arm, reach, torso turn, lean, lift, leg extension]
const choreography = {
  toast: [0.48, 1.86, 0.4, 0.11, -0.12, 0.5, 0],
  signal: [0.82, 1.12, 0.35, -0.15, -0.2, 0.5, 0],
  spin: [1.32, 1.58, 0.92, 1.3, -0.12, 4.5, 0.25],
  brew: [0.94, 1.7, 0.5, -0.48, 0.24, 1.5, 0],
  kick: [0.8, 0.91, 0.42, 0.62, -0.32, 3.8, 1.78],
  slam: [1.38, 2.67, 0.25, -0.45, 0.64, 0.3, 0.25],
  strum: [1.23, 1.12, 0.32, 0.44, 0.08, 0.9, 0],
  orbit: [1.28, 1.26, 1.05, 0.23, -0.22, 3.5, 0.12],
  scan: [0.55, 1.46, 0.28, -0.3, -0.14, 0.6, 0],
  dance: [1.75, 0.88, 0.92, 0.6, 0.18, 3, 0.9],
  mix: [1.25, 1.04, 0.2, -0.26, 0.2, 0.8, 0],
  flare: [0.76, 1.84, 0.64, 0.24, -0.25, 1.9, 0],
  aim: [1.23, 1.49, 0.15, -0.35, 0.29, 0.4, 0],
  overload: [1.02, 1.73, 0.62, 0.52, 0.26, 2.2, 0.15],
  drive: [1.27, 1.37, 0.1, -0.32, 0.42, 1, 0.2],
};
// Distinct static silhouettes also make idle units readable from the arena camera.
const stance = {
  toast: [0.18, 0.38, -0.045],
  signal: [0.28, 0.25, 0.055],
  spin: [0.36, 0.42, 0.04],
  brew: [0.19, 0.54, -0.055],
  kick: [0.36, 0.28, 0.085],
  slam: [0.12, 0.33, -0.065],
  strum: [0.32, 0.29, 0.07],
  orbit: [0.32, 0.29, -0.07],
  scan: [0.16, 0.41, 0.04],
  dance: [0.27, 0.33, -0.09],
  mix: [0.39, 0.38, 0],
  flare: [0.21, 0.38, 0.07],
  aim: [0.34, 0.53, 0.075],
  overload: [0.32, 0.46, -0.105],
  drive: [0.39, 0.51, 0.06],
};
export const clipDuration = { attack: 0.52, special: 0.78, defeat: 0.8 };
export function poseLegend(rig, state, time, progress = 0) {
  const { torso, head, eyes, limbs, flare, action } = rig.userData.pose;
  const move = state === "move",
    power = state === "special",
    attack = state === "attack",
    defeated = state === "defeat";
  const phase = T.MathUtils.clamp(progress, 0, 1);
  const prepare = attack
    ? Math.sin(Math.PI * T.MathUtils.clamp(phase / 0.29, 0, 1))
    : 0;
  const impact = attack
    ? T.MathUtils.smoothstep(phase, 0.12, 0.48) *
      (1 - T.MathUtils.smoothstep(phase, 0.57, 0.99))
    : power
      ? Math.sin(Math.PI * phase)
      : 0;
  const fall = defeated ? T.MathUtils.smoothstep(phase, 0.12, 0.87) : 0;
  const pace =
    action === "slam"
      ? 7.8
      : action === "drive" || action === "kick"
        ? 13
        : 10.4;
  const walk = Math.sin(time * pace),
    breath = Math.sin(time * 2.8);
  const [left, right, reach, turn, lean, lift, kick] = choreography[action];
  const groove =
    action === "dance" || action === "strum" || action === "mix"
      ? Math.sin(phase * Math.PI * 5) * impact
      : 0;
  rig.rotation.set(
    fall * (action === "slam" ? 1.43 : 1.04),
    action === "spin" && power ? phase * Math.PI * 2 : 0,
    fall * 0.74 + groove * 0.2,
  );
  rig.position.y = -fall * 3 + (move ? Math.abs(walk) * 0.53 : 0);
  rig.position.z = attack ? 1.18 * impact - 0.59 * prepare : 0;
  torso.position.y =
    25 +
    (move ? Math.abs(walk) * 1.6 : breath * 0.45) +
    (power ? impact * lift : 0) -
    fall * 3 -
    prepare * 0.81;
  torso.rotation.set(
    move ? 0.16 : -0.035 + lean * impact - 0.12 * prepare,
    turn * impact + groove * 0.17 - turn * prepare * 0.26,
    fall * 0.24 + groove * 0.13,
  );
  head.rotation.set(
    -torso.rotation.x * 0.57,
    Math.sin(time * 1.8) * 0.1 + impact * turn * 0.19,
    fall * 0.25 - breath * 0.025,
  );
  for (let i = 0; i < 2; i++) {
    const { shoulder, elbow, wrist, hip, knee, wheel } = limbs[i];
    const side = i * 2 - 1;
    const stride = move ? walk * side : 0;
    shoulder.rotation.set(
      -stride * 0.59 -
        impact * (i === 0 ? left : right) -
        groove * 0.38 +
        (i > 0 ? prepare * 0.44 : 0),
      -side * impact * 0.22,
      side * (0.21 + impact * reach + fall * 0.36),
    );
    elbow.rotation.x = -(
      0.22 +
      Math.max(0, stride) * 0.36 +
      impact * (action === "brew" ? 1.12 : 0.53)
    );
    wrist.rotation.z =
      side * impact * (action === "drive" ? 0.9 : 0.34) + groove * 0.46;
    hip.rotation.x =
      stride * 0.67 +
      fall * 0.46 -
      (i === 1 ? impact * kick : -impact * kick * 0.19);
    hip.rotation.z = side * (fall * 0.22 + groove * 0.13);
    knee.rotation.x =
      Math.max(0, -stride) * 0.68 +
      fall * 0.33 +
      (i === 1 ? impact * kick * 0.42 : 0);
    if (action === "orbit" && power) {
      hip.rotation.x = -1.52 * impact;
      hip.rotation.z = side * impact * 0.44;
      knee.rotation.x = 1.48 * impact;
      knee.rotation.y = side * 0.51 * impact;
    } else knee.rotation.y = 0;
    if (wheel) {
      wheel.rotation.x = move ? time * 4 : 0;
      hip.rotation.x = -1.32 + fall * 0.46;
      knee.rotation.x = 1.2 + fall * 0.33;
      if (move) shoulder.rotation.x = -0.87 + stride * 0.36;
    }
  }
  if (state === "idle") {
    const [leftGuard, rightGuard, lean] = stance[action];
    torso.rotation.z = lean;
    const hands = [leftGuard, rightGuard];
    for (let i = 0; i < 2; i++) {
      const side = i * 2 - 1;
      const { shoulder, elbow, hip } = limbs[i];
      shoulder.rotation.x = -hands[i];
      shoulder.rotation.z = side * (0.21 + Math.abs(lean) * 0.5);
      elbow.rotation.x = -0.19 - hands[i] * 0.32;
      if (action !== "scan") hip.rotation.z = side * 0.035;
    }
  }
  const blink = (time + action.length * 0.42) % 3.73;
  const openness = defeated
    ? 1 - fall * 0.91
    : blink < 0.2
      ? 1 - Math.sin((blink * Math.PI) / 0.2) ** 2 * 0.9
      : 1;
  for (const eye of eyes) eye.scale.y = openness;
  flare.visible = power && impact > 0.13 && action !== "spin";
  if (flare.visible) {
    const arc = flare.children[0];
    flare.position.y =
      8 + phase * (action === "scan" || action === "signal" ? 32 : 13);
    flare.rotation.y = phase * (action === "drive" ? Math.PI * 3 : Math.PI);
    arc.rotation.set(-Math.PI / 2 + impact * 0.32, 0, phase * Math.PI);
    arc.scale.setScalar(8 + phase * (action === "slam" ? 23 : 13));
    for (let i = 1; i < flare.children.length; i++) {
      const spark = flare.children[i];
      spark.position.set(
        (i * 2 - 3) * (8 + phase * 12),
        impact * (5 + i * 4),
        Math.sin(i + phase * 4) * 10,
      );
      spark.rotation.y = phase * 5;
      spark.scale.setScalar(1 + impact * 2.5);
    }
  }
}
