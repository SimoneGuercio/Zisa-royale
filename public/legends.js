import * as T from "three";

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
      action: "cast",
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
      action: "pulse",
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
      action: "spin",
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
      action: "throw",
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
      width: 1.15,
      prop: "gauntlet",
      action: "punch",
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
      width: 1.18,
      prop: "staff",
      action: "slam",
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
      action: "strum",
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
      action: "cast",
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
      action: "pulse",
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
      action: "dance",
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
      action: "strum",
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
      action: "cast",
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
      action: "aim",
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
      action: "pulse",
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
      action: "drive",
    },
  ],
]);
const generic = {
  coat: 0x365568,
  trim: 0xa2c8ce,
  hair: 0x41342f,
  skin: 0xcf9d7a,
  cut: "crop",
  action: "punch",
};
const shapes = {
  ball: new T.SphereGeometry(1, 12, 8),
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
  parent.add(mesh);
  return mesh;
}
function joint(parent, x, y, z) {
  const group = new T.Group();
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
    case "decks": {
      add("box", 0x262b36, 0, -2, 5, 13, 7, 5);
      for (const x of [-3.5, 3.5]) add("ring", c, x, -2, 8, 2, 2, 2, true);
      break;
    }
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
export function buildLegend(name) {
  const style = styles.get(name) || generic;
  const rig = new T.Group(),
    body = joint(rig, 0, 0, 0);
  body.scale.x = style.width || 1;
  const torso = joint(body, 0, 25, 0),
    head = joint(torso, 0, 15, 0);
  const dark = 0x263039,
    light = 0xf5ebd7;
  part(torso, "capsule", style.coat, 0, 0, 0, 20, 13, 14);
  part(torso, "ball", style.coat, 0, -7, 0, 9.4, 5, 6.6);
  part(torso, "box", dark, 0, -6, 5.8, 16, 2.3, 3);
  part(torso, "box", style.trim, 0, -6, 7.6, 4.5, 3.3, 1);
  for (const s of [-1, 1]) {
    part(torso, "box", style.trim, s * 3.1, 4, 6.4, 2, 8, 1).rotation.z =
      s * 0.48;
    part(head, "ball", style.skin, s * 8.6, 3, -0.4, 2.2, 3, 2.2);
  }
  part(head, "ball", style.skin, 0, 3.5, 0, 9, 10.2, 8);
  part(head, "ball", style.skin, 0, 0.2, 6.9, 1.7, 2.6, 2.2);
  part(head, "ball", style.hair, 0, -2.8, 6.9, 3.7, 1, 1.2);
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
  const arms = [],
    legs = [];
  for (const sign of [-1, 1]) {
    const shoulder = joint(torso, sign * 10, 3, 0),
      elbow = joint(shoulder, 0, -6.8, 0);
    part(shoulder, "ball", style.coat, 0, -2.4, 0, 3.7, 5.1, 3.7);
    part(elbow, "capsule", style.skin, 0, -2, 0, 4.7, 4.3, 4.7);
    const hand = joint(elbow, 0, -5, 0);
    part(hand, "ball", style.skin, 0, 0, 0, 2.8, 3, 2.7);
    if (sign === 1 || style.prop === "bands") prop(hand, style);
    arms.push({ shoulder, elbow });
    const hip = joint(body, sign * 4.8, 17, 0),
      knee = joint(hip, 0, -7.2, 0);
    part(hip, "capsule", dark, 0, -3.4, 0, 6.3, 5, 6.3);
    part(knee, "capsule", style.coat, 0, -3, 0, 5.5, 4.7, 5.5);
    part(knee, "ball", dark, 0, -7.5, 1.8, 4, 2.3, 6);
    part(knee, "box", style.trim, 0, -9, 2, 6.5, 1.6, 9.3);
    legs.push({ hip, knee });
  }
  rig.userData.pose = { torso, head, arms, legs, action: style.action };
  return rig;
}

export function poseLegend(rig, state, time, progress = 0) {
  const { torso, head, arms, legs, action } = rig.userData.pose;
  const moving = state === "move",
    fallen = state === "defeat";
  const power = state === "special";
  const strike =
    state === "attack" || power
      ? Math.sin(Math.PI * T.MathUtils.clamp(progress, 0, 1))
      : 0;
  const wave = Math.sin(time * (moving ? 11 : 3));
  rig.rotation.set(
    fallen ? Math.min(1, progress) * 1.46 : 0,
    0,
    action === "dance" && power ? wave * 0.22 : 0,
  );
  torso.position.y =
    25 +
    (moving ? Math.abs(wave) * 2 : wave * 0.55) +
    (action === "spin" && power ? strike * 4 : 0);
  torso.rotation.set(
    moving ? 0.15 : action === "slam" ? strike * 0.6 : -0.05,
    strike * (action === "spin" ? 1.5 : 0.35),
    0,
  );
  head.rotation.set(
    -torso.rotation.x * 0.45,
    Math.sin(time * 2) * 0.12,
    fallen ? 0.12 : -wave * 0.035,
  );
  for (let i = 0; i < 2; i++) {
    const sign = i === 0 ? -1 : 1,
      { shoulder, elbow } = arms[i],
      { hip, knee } = legs[i];
    hip.rotation.x = moving
      ? wave * sign * 0.64
      : fallen
        ? 0.42
        : action === "dance"
          ? strike * sign * 0.6
          : 0;
    knee.rotation.x = moving
      ? Math.max(0, -wave * sign) * 0.67
      : fallen
        ? 0.35
        : 0;
    shoulder.rotation.z =
      sign *
      (0.19 + strike * (action === "cast" || action === "dance" ? 0.8 : 0.21));
    shoulder.rotation.x =
      (moving ? -wave * sign * 0.55 : 0) -
      strike *
        (i === 1 || ["aim", "drive", "slam"].includes(action) ? 1.55 : 0.4);
    elbow.rotation.x = -(0.22 + strike * (action === "throw" ? 1.15 : 0.6));
  }
}
