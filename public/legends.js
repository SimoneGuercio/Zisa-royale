import * as T from "three";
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
  ball: new T.SphereGeometry(1, 14, 10),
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
function part(parent, shape, color, x, y, z, w, h, d, glow = false) {
  const mesh = new T.Mesh(shapes[shape], material(color, glow));
  mesh.position.set(x, y, z);
  mesh.scale.set(w, h, d);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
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
      add("ball", 0x774250, 0, -2, 4, 3.8, 5.4, 3.2);
      add("tube", 0x8c514e, 0, 4, 4, 1.7, 5, 1.7);
      add("tube", c, 0, 7, 4, 2, 2, 2);
      add("box", c, 0, -2, 7, 5, 4, 1);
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
    case "ribbon":
      for (let i = 0; i < 5; i++)
        add(
          "ring",
          c,
          0,
          i * 3 - 5,
          6 + i * 1.6,
          4 - i * 0.45,
          3 - i * 0.4,
          2,
          true,
        );
      break;
    case "flask":
      add("ball", 0x9fe5a9, 0, 1, 6, 5.5, 5, 4.5, true);
      add("tube", 0x563e51, 0, 5, 6, 2.2, 5, 2.2);
      add("ring", c, 0, 0, 6, 6, 4, 6);
      break;
    case "gauntlet":
    case "bands":
      add("capsule", c, 0, 1, 2, 7, 4, 7);
      add("box", 0x302d28, 0, 0, 5, 6, 1.5, 2);
      break;
    case "staff":
      add("tube", 0x66442f, 0, 5, 5, 1.4, 32, 1.4);
      add("gem", c, 0, 22, 5, 3, 5, 3);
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
      add("ring", 0x232836, 0, 1, 6, 6, 6, 6);
      add("box", c, 0, 1, 6, 10, 1.5, 1.5);
      add("box", c, 0, -1, 6, 1.5, 5, 1.5);
      break;
  }
}
function makeFigure(style) {
  const rig = new T.Group(),
    body = joint(rig, 0, 0, 0);
  body.scale.set(style.width, style.height, 1);
  const torso = joint(body, 0, 25, 0, "torso"),
    head = joint(torso, 0, 15, 0.55, "head");
  head.scale.x = style.face;
  const dark = 0x263039,
    light = 0xf5ebd7;
  part(torso, "capsule", style.coat, 0, 0, 0, 20, 13, 14);
  part(torso, "ball", style.coat, 0, -7, 0, 9.4, 5, 6.6);
  part(torso, "box", dark, 0, -6, 5.8, 16, 2.3, 3);
  part(torso, "box", style.trim, 0, -6, 7.6, 4.5, 3.3, 1);
  outfit(torso, style);
  for (const s of [-1, 1]) {
    part(head, "ball", style.skin, s * 8.6, 3, -0.4, 2.2, 3, 2.2);
  }
  part(head, "ball", style.skin, 0, 3.5, 0, 9, 10.2, 8);
  part(head, "ball", style.skin, 0, -2.5, 2.4, 6.8, 4.4, 5.9);
  const cheeks = new T.Color(style.skin)
    .lerp(new T.Color(0xd46f61), 0.3)
    .getHex();
  part(head, "ball", style.skin, 0, 0.2, 6.9, 1.7, 2.6, 2.2);
  part(head, "ball", 0x592f2b, 0.55, -2.8, 7.4, 3.8, 0.85, 1.05).rotation.z =
    0.15;
  if (!style.beard)
    part(head, "ball", 0xffe6d2, 0.6, -2.58, 8, 2.7, 0.28, 0.37).rotation.z =
      0.15;
  if (style.beard)
    part(
      head,
      "ball",
      style.hair,
      0,
      -3.7,
      5,
      6,
      style.beard === 2 ? 3.5 : 2,
      2.8,
    );
  for (const s of [-1, 1]) {
    part(head, "ball", cheeks, s * 5.25, 0.25, 6.35, 2.05, 1.85, 1.22);
    part(head, "ball", light, s * 3.3, 4, 6.9, 2.25, 1.65, 1.34);
    part(head, "ball", style.eyes || dark, s * 3.3, 4, 7.93, 1.27, 1.36, 0.63);
    part(head, "ball", 0xffffff, s * 3.3 + 0.38, 4.47, 8.48, 0.35, 0.36, 0.15);
    part(head, "box", style.hair, s * 3.3, 6.4, 7, 3.7, 0.85, 0.85).rotation.z =
      s * 0.17;
    if (style.glasses === "round")
      part(head, "ring", dark, s * 3.5, 4, 8.2, 2.65, 2.45, 1.6);
    if (style.glasses === "shade")
      part(head, "ball", dark, s * 3.4, 4.1, 8.2, 3.15, 2.05, 1);
  }
  if (style.glasses) part(head, "box", dark, 0, 4.6, 8.1, 3.2, 0.7, 0.7);
  if (style.cut !== "bald") {
    part(head, "ball", style.hair, 0, 9.5, -1, 9.3, 5.7, 8.15);
    if (style.cut === "curl" || style.cut === "spiked") {
      for (let i = 0; i < 10; i++) {
        const a = (i * Math.PI) / 5;
        part(
          head,
          style.cut === "curl" ? "ball" : "gem",
          style.hair,
          Math.cos(a) * 7,
          11.8 + Math.sin(i * 3) * 1.3,
          Math.sin(a) * 6,
          3.5,
          3.2 + (i % 3) * 0.65,
          3.5,
        );
      }
    }
    if (style.cut === "tied")
      part(head, "capsule", style.hair, 0, 1, -9, 6, 9, 5).rotation.x = 0.4;
    if (style.cut === "swept")
      part(head, "ball", style.hair, 2, 10, 5, 7, 3.4, 4.5).rotation.z = 0.32;
    if (style.cut === "beret" || style.cut === "beanie") {
      const wool = style.cut === "beret" ? style.coat : style.hair;
      part(
        head,
        "ball",
        wool,
        style.cut === "beret" ? 2 : 0,
        10,
        0,
        10,
        5.5,
        8.8,
      );
      part(head, "tube", wool, 0, 8.3, 0, 9.4, 2.4, 8.6);
      if (style.cut === "beret")
        part(head, "gem", style.trim, 4, 9, 8, 1.1, 1.5, 0.7);
    }
  }
  headgear(head, style);
  for (const sign of [-1, 1]) {
    const shoulder = joint(torso, sign * 10, 3, 0, "shoulder" + sign),
      elbow = joint(shoulder, 0, -6.8, 0, "elbow" + sign);
    part(shoulder, "ball", style.coat, 0, -2.4, 0, 3.7, 5.1, 3.7);
    const sleeves = [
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
    ];
    const long = sleeves.includes(style.wardrobe);
    part(
      elbow,
      "capsule",
      long ? style.coat : style.skin,
      0,
      -2,
      0,
      4.7,
      4.3,
      4.7,
    );
    part(
      elbow,
      "tube",
      long ? style.trim : style.coat,
      0,
      -4.25,
      0,
      2.45,
      1.6,
      2.45,
    );
    const hand = joint(elbow, 0, -5, 0, "wrist" + sign);
    part(hand, "ball", style.skin, 0, 0, 0, 2.8, 3, 2.7);
    if (sign === 1 || style.prop === "bands") prop(hand, style);
    const hip = joint(body, sign * 4.8, 17, 0, "hip" + sign),
      knee = joint(hip, 0, -7.2, 0, "knee" + sign);
    part(hip, "capsule", dark, 0, -3.4, 0, 6.3, 5, 6.3);
    part(knee, "capsule", style.coat, 0, -3, 0, 5.5, 4.7, 5.5);
    part(knee, "ball", dark, 0, -7.5, 1.8, 4, 2.3, 6);
    part(knee, "box", style.trim, 0, -9, 2, 6.5, 1.6, 9.3);
    part(knee, "patch", style.trim, 0, -6, 5.65, 4.7, 1.2, 0.7);
  }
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
    part(torso, "patch", color, x, y, z, w, h, d).rotation.z = angle;
  };
  const button = (color, x, y, z, r = 1) =>
    part(torso, "ball", color, x, y, z, r, r, 0.75);
  switch (wardrobe) {
    case "apron":
      panel(0xebe0cb, 0, 2, 6.6, 13, 16);
      panel(0x2d3034, 0, -1, 7.3, 14, 12);
      panel(0x47474a, 0, -4, 8.2, 8, 4);
      for (const x of [-4.6, 4.6])
        panel(0x302a2b, x, 6.3, 7, 2.4, 8, 1, x * 0.05);
      panel(0x7d4757, 0, 8.2, 7.6, 5, 1.8);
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
      panel(wardrobe === "suit" ? 0xe4e9e9 : 0xb6b29a, 0, 2, 7, 8.8, 13);
      panel(0x363744, 0, 2.3, 7.9, 1.8, 10, 1, 0.08);
      for (const x of [-4.1, 4.1])
        panel(shade, x, 3, 7.8, 4.1, 11, 1, x * 0.11);
      panel(trim, -6.2, 1.8, 7.6, 3, 1.35, 1, -0.12);
      for (const y of [-1, -4, -7]) button(trim, 0.1, y, 8.2, 0.65);
      break;
    case "alchemy":
      panel(0x352a42, 0, -4, -6.1, 19, 21, 3);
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
      panel(0x85745b, 0, -9, 4.9, 20, 19, 3);
      panel(0x9c896a, 0, -8, -4.9, 20, 18, 3);
      panel(trim, 0, -4, 7.4, 18, 2.4);
      for (const x of [-3.1, 3.1])
        panel(0xe0c7a2, x, 3.4, 7, 3.4, 14, 1, x * 0.16);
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
function headgear(head, style) {
  if (style.wardrobe === "dj") {
    const band = part(head, "sweep", 0x40516e, 0, 5.3, -1, 9.3, 10.2, 8);
    band.rotation.z = -Math.PI * 0.18;
    for (const x of [-1, 1]) {
      part(head, "ball", 0x242d44, x * 9, 3, 0, 2.3, 3.5, 3.6);
      part(head, "ball", style.trim, x * 10.4, 3, 0, 1, 2.6, 2.8);
    }
  }
  if (style.cut === "beanie") {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      part(
        head,
        "ball",
        0x354158,
        9.06 * Math.cos(a),
        8.65,
        8.05 * Math.sin(a),
        1.25,
        2.2,
        1.25,
      );
    }
    part(head, "patch", style.trim, 1.8, 8.7, 8.4, 3.2, 2.1, 1.4);
  }
  if (style.wardrobe === "alchemy")
    part(head, "gem", style.trim, -7.4, 2.3, 6.5, 1.15, 1.4, 0.7);
  if (style.cut === "swept") {
    for (let i = 0; i < 3; i++)
      part(
        head,
        "ball",
        style.hair,
        -4 + i * 2.7,
        9.7 + i * 0.7,
        6.7,
        4,
        1.4,
        2.1,
      ).rotation.z = 0.22;
  }
}

// Bake decorative geometry into each joint once. Copies share buffers while
// their pivots, poses and visibility remain independent.
const bakedMat = new T.MeshStandardMaterial({
  vertexColors: true,
  roughness: 0.72,
});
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
    if (source.length < 2) return;
    const buffers = source.map((mesh) => {
      mesh.updateMatrix();
      const geometry = mesh.geometry.index
        ? mesh.geometry.toNonIndexed()
        : mesh.geometry.clone();
      geometry.applyMatrix4(mesh.matrix);
      const colors = new Float32Array(
        geometry.getAttribute("position").count * 3,
      );
      for (let i = 0; i < colors.length; i += 3)
        mesh.material.color.toArray(colors, i);
      geometry.setAttribute("color", new T.BufferAttribute(colors, 3));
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
    flare: pivot("flare"),
    limbs: [-1, 1].map((side) => ({
      shoulder: pivot("shoulder" + side),
      elbow: pivot("elbow" + side),
      wrist: pivot("wrist" + side),
      hip: pivot("hip" + side),
      knee: pivot("knee" + side),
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
export const clipDuration = { attack: 0.52, special: 0.78, defeat: 0.8 };
export function poseLegend(rig, state, time, progress = 0) {
  const { torso, head, limbs, flare, action } = rig.userData.pose;
  const move = state === "move",
    power = state === "special",
    attack = state === "attack",
    defeated = state === "defeat";
  const phase = T.MathUtils.clamp(progress, 0, 1);
  const impact = attack || power ? Math.sin(Math.PI * phase) : 0;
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
  rig.position.y = -fall * 3;
  torso.position.y =
    25 +
    (move ? Math.abs(walk) * 1.6 : breath * 0.45) +
    (power ? impact * lift : 0) -
    fall * 3;
  torso.rotation.set(
    move ? 0.16 : -0.035 + lean * impact,
    turn * impact + groove * 0.17,
    fall * 0.24 + groove * 0.13,
  );
  head.rotation.set(
    -torso.rotation.x * 0.57,
    Math.sin(time * 1.8) * 0.1 + impact * turn * 0.19,
    fall * 0.25 - breath * 0.025,
  );
  for (let i = 0; i < 2; i++) {
    const { shoulder, elbow, wrist, hip, knee } = limbs[i];
    const side = i * 2 - 1;
    const stride = move ? walk * side : 0;
    shoulder.rotation.set(
      -stride * 0.59 - impact * (i === 0 ? left : right) - groove * 0.38,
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
  }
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
