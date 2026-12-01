import * as T from "three";

const sample = (points, y) => {
  let i = points.findIndex((row) => row[0] >= y) - 1;
  if (i < 0) i = y <= points[0][0] ? 0 : points.length - 2;
  const a = points[i],
    b = points[i + 1];
  const before = points[Math.max(0, i - 1)],
    after = points[Math.min(i + 2, points.length - 1)];
  const span = b[0] - a[0],
    t = T.MathUtils.clamp((y - a[0]) / span, 0, 1);
  return a.slice(1).map((value, j) => {
    const k = j + 1,
      t2 = t * t,
      t3 = t2 * t;
    const m = ((b[k] - before[k]) / (b[0] - before[0])) * span;
    const n = ((after[k] - a[k]) / (after[0] - a[0])) * span;
    return (
      (2 * t3 - 3 * t2 + 1) * value +
      (t3 - 2 * t2 + t) * m +
      (-2 * t3 + 3 * t2) * b[k] +
      (t3 - t2) * n
    );
  });
};

// The rows define a smooth, closed surface around the joint. X and Z radii
// are independent, so the profile can follow the body and the fabric.
export function loft(profile, resolution = 24, rows = 22, deform, tint) {
  const pos = [],
    uv = [],
    indices = [],
    colors = [];
  for (let j = 0; j <= rows; j++) {
    const v = j / rows,
      y = T.MathUtils.lerp(profile[0][0], profile.at(-1)[0], v);
    const [rx, rz, offset = 0] = sample(profile, y);
    for (let i = 0; i < resolution; i++) {
      const u = i / resolution,
        angle = u * 2 * Math.PI;
      let x = Math.max(0.005, rx) * Math.sin(angle),
        z = offset + Math.max(0.005, rz) * Math.cos(angle);
      if (deform) [x, z] = deform(x, y, z, angle);
      pos.push(x, y, z);
      uv.push(u, v);
      if (tint) tint(x, y, z, angle).toArray(colors, colors.length);
      if (j < rows) {
        const index = j * resolution + i,
          next = j * resolution + ((i + 1) % resolution);
        indices.push(
          index,
          next,
          index + resolution,
          next,
          next + resolution,
          index + resolution,
        );
      }
    }
  }
  for (const [row, reverse] of [
    [0, true],
    [rows, false],
  ]) {
    const base = row * resolution;
    for (let i = 1; i < resolution - 1; i++)
      indices.push(
        base,
        base + i + Number(reverse),
        base + i + Number(!reverse),
      );
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new T.Float32BufferAttribute(uv, 2));
  if (tint) geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

const skull = [
  [-7.3, 0.15, 0.25, 1.9],
  [-6.3, 2.4, 2.7, 1.65],
  [-4.8, 4.35, 4.6, 0.75],
  [-2.4, 5.25, 5.55, 0.18],
  [0.55, 5.95, 6, -0.13],
  [2.65, 5.9, 5.8, -0.25],
  [5.15, 5.65, 5.75, -0.32],
  [7.35, 5.1, 5.3, -0.55],
  [8.65, 3.55, 4, -0.78],
  [9.25, 1.5, 1.9, -0.85],
  [9.6, 0.04, 0.05, -0.88],
];
const gaussian = (d, w) => Math.exp(-((d / w) ** 2));
const stroke = (points, radius = 0.16) =>
  new T.TubeGeometry(
    new T.CatmullRomCurve3(points.map(([x, y, z]) => new T.Vector3(x, y, z))),
    10,
    radius,
    6,
    false,
  );
const eyePalette = 0xd5d3c7;
const pupil = 0x20201f;

// Profiles describe sculpted expressions and anatomy for the fictional cast.
const faces = {
  apron: { jaw: 1.04, nose: 1.14, brow: 0.11, mouth: 0.12 },
  flight: { jaw: 1.13, nose: 0.96, brow: 0.06, mouth: 0.16 },
  suit: { jaw: 1.07, nose: 1.18, brow: 0.12, mouth: -0.08 },
  alchemy: { jaw: 0.89, nose: 1.35, brow: 0.23, mouth: 0.24 },
  jungle: { jaw: 1.16, nose: 1.04, brow: 0.21, mouth: -0.12 },
  robe: { jaw: 0.95, nose: 0.86, brow: 0.035, mouth: 0.05 },
  scout: { jaw: 0.87, nose: 1.17, brow: 0.09, mouth: 0.1 },
  tech: { jaw: 1.05, nose: 0.97, brow: 0.15, mouth: -0.03 },
  tweed: { jaw: 1.08, nose: 1.2, brow: 0.12, mouth: -0.06 },
  stage: { jaw: 0.98, nose: 1.05, brow: 0.04, mouth: 0.28 },
  dj: { jaw: 0.95, nose: 0.92, brow: 0.03, mouth: 0.29 },
  shirt: { jaw: 0.91, nose: 1.16, brow: 0.065, mouth: 0.08 },
  uniform: { jaw: 1.1, nose: 0.83, brow: 0.075, mouth: 0.12 },
  engineer: { jaw: 0.91, nose: 0.89, brow: 0.045, mouth: 0.38 },
  driver: { jaw: 1.19, nose: 1.2, brow: 0.27, mouth: -0.17 },
};
const eyebrow = (x, y, side, brow) =>
  3.13 + brow * (Math.abs(x) - 2) + y + side * 0.05;
export function sculptFace(head, style, part) {
  const profile = faces[style.wardrobe] || faces.apron;
  const add = (...args) => part(head, ...args);
  const widths = skull.map(([y, w, d, z]) => [
    style.cut === "bald" && y > 3 ? 3 + (y - 3) * 0.74 : y,
    w * (1 + (profile.jaw - 1) * gaussian(y + 5, 4)),
    d,
    z,
  ]);
  const surfaceDepth = (x, y, z, angle) => {
    const nose = profile.nose;
    const noseBridge = 0.91 * nose * gaussian(x, 0.8) * gaussian(y - 0.4, 2);
    const noseTip = 1.48 * nose * gaussian(x, 1.1) * gaussian(y + 1.05, 0.74);
    const cheek =
      0.64 * gaussian(Math.abs(x) - 3.5, 1.28) * gaussian(y + 0.45, 1.28);
    const socket =
      -0.84 * gaussian(Math.abs(x) - 2.5, 1.37) * gaussian(y - 2.1, 1);
    const brow =
      0.32 * gaussian(Math.abs(x) - 2.4, 1.55) * gaussian(y - 3.1, 0.69);
    const muzzle = 0.46 * gaussian(x, 2.6) * gaussian(y + 3.1, 1);
    return (
      z +
      Math.max(0, Math.cos(angle)) *
        (noseBridge + noseTip + cheek + socket + brow + muzzle)
    );
  };
  const front = (x, y) => {
    const [rx, rz, offset] = sample(widths, y);
    const a = Math.asin(T.MathUtils.clamp(x / rx, -0.999, 0.999));
    return surfaceDepth(x, y, offset + rz * Math.cos(a), a);
  };
  const skin = new T.Color(style.skin),
    hair = new T.Color(style.hair);
  const warm = skin.clone().lerp(new T.Color(0xac6961), 0.3);
  const lit = skin.clone().lerp(new T.Color(0xf6d8b2), 0.2);
  const dark = skin.clone().multiplyScalar(0.61);
  const shade = (x, y, z, a) => {
    const forward = Math.max(0, Math.cos(a));
    const col = skin
      .clone()
      .lerp(lit, 0.42 * gaussian(y - 3, 4))
      .lerp(dark, 0.25 * gaussian(y + 7, 2.5));
    col.lerp(
      warm,
      forward * 0.35 * gaussian(Math.abs(x) - 3.6, 2) * gaussian(y + 0.55, 1.8),
    );
    col.lerp(
      dark,
      forward *
        0.56 *
        gaussian(y - 2.6, 0.65) *
        gaussian(Math.abs(x) - 2.42, 1.1),
    );
    if (style.beard) {
      const texture = 0.92 + 0.07 * Math.sin(x * 8 + y * 11);
      const full = style.beard === 2;
      const jaw = T.MathUtils.smoothstep(
        -y,
        full ? 2.45 : 3.85,
        full ? 4.05 : 5.15,
      );
      const sideburn =
        gaussian(Math.abs(x) - 4.5, 0.87) * gaussian(y + 1.8, 2.8);
      const moustache =
        gaussian(y + 2.34, 0.31) * gaussian(Math.abs(x) - 0.85, 1.04);
      col.lerp(
        hair,
        forward *
          texture *
          Math.max(
            jaw * (full ? 0.91 : 0.71),
            sideburn * 0.67,
            moustache * 0.63,
          ),
      );
    }
    return col;
  };
  add(
    loft(widths, 48, 48, (x, y, z, a) => [x, surfaceDepth(x, y, z, a)], shade),
    0xffffff,
    0,
    0,
    0,
    1,
    1,
    1,
  );
  const color = shade(0, -3, 6, 0).getHex();
  for (const sign of [-1, 1]) {
    const x = sign * 5.7;
    add("ball", style.skin, x, -0.35, -1.02, 1.26, 1.83, 1.07).rotation.z =
      sign * -0.09;
    add("ball", warm.getHex(), x + sign * 0.1, -0.28, -0.35, 0.61, 1.11, 0.38);
    const yN = -1.52;
    add(
      "ball",
      skin.clone().multiplyScalar(0.42).getHex(),
      sign * 0.63,
      yN,
      front(sign * 0.63, yN) + 0.08,
      0.27,
      0.12,
      0.19,
    );
    const centre = sign * 2.52,
      y = 1.84;
    if (style.glasses !== "shade") {
      add(
        "ball",
        eyePalette,
        centre,
        y,
        front(centre, y) + 0.12,
        1.48,
        0.57,
        0.45,
      ).rotation.z = sign * 0.12;
      const iris = style.eyes || 0x624834;
      add(
        "ball",
        iris,
        centre - sign * 0.09,
        y + 0.04,
        front(centre, y) + 0.535,
        0.5,
        0.5,
        0.15,
      );
      add(
        "ball",
        pupil,
        centre - sign * 0.09,
        y + 0.04,
        front(centre, y) + 0.66,
        0.25,
        0.27,
        0.09,
      );
      add(
        "ball",
        0xf4eee2,
        centre + 0.07,
        y + 0.19,
        front(centre, y) + 0.74,
        0.083,
        0.086,
        0.041,
      );
      const lid = [
        [-1.42, 0.02],
        [-0.65, 0.43],
        [0.38, 0.47],
        [1.35, 0.13],
      ].map(([dx, dy]) => [
        centre + dx,
        y + dy + dx * sign * 0.12,
        front(centre + dx, y + dy) + 0.28,
      ]);
      add(
        stroke(lid, 0.14),
        skin.clone().multiplyScalar(0.66).getHex(),
        0,
        0,
        0,
        1,
        1,
        1,
      );
    }
    const browPoints = [-0.93, -0.33, 0.32, 1.17].map((dx, index) => {
      const x = centre + sign * dx,
        y = eyebrow(x, [0.03, 0.22, 0.29, 0.02][index], sign, profile.brow);
      return [x, y, front(x, y) + 0.18];
    });
    add(stroke(browPoints, 0.22), style.hair, 0, 0, 0, 1, 1, 1);
    if (style.glasses === "round")
      add(
        "thinRing",
        0x443832,
        sign * 2.58,
        1.83,
        front(sign * 2.58, 1.83) + 0.53,
        1.79,
        1.27,
        1,
      ).rotation.y = sign * 0.12;
    if (style.glasses === "shade")
      add(
        "ball",
        0x18202b,
        sign * 2.61,
        1.97,
        front(sign * 2.61, 1.97) + 0.46,
        1.92,
        1.12,
        0.51,
      ).rotation.z = sign * 0.12;
  }
  if (style.glasses)
    add(
      stroke(
        [
          [-0.9, 2.27, front(-0.9, 2.27) + 0.6],
          [0, 2.53, front(0, 2.53) + 0.6],
          [0.9, 2.27, front(0.9, 2.27) + 0.6],
        ],
        0.14,
      ),
      0x433830,
      0,
      0,
      0,
      1,
      1,
      1,
    );
  const mouth = [
    [-1.87, profile.mouth],
    [-0.98, 0.034],
    [0, -0.12],
    [0.99, 0.018],
    [1.89, profile.mouth * 1.14],
  ].map(([x, offset]) => {
    const y = -3.12 + offset;
    return [x, y, front(x, y) + 0.08];
  });
  add(
    stroke(mouth, style.wardrobe === "engineer" ? 0.25 : 0.14),
    new T.Color(color).multiplyScalar(0.53).getHex(),
    0,
    0,
    0,
    1,
    1,
    1,
  );
  add(
    "ball",
    warm.getHex(),
    0.22,
    -3.63,
    front(0.22, -3.63) + 0.005,
    1.16,
    0.22,
    0.16,
  );
  sculptHair(add, style);
}

function sculptHair(add, style) {
  const cut = style.cut,
    hair = style.hair;
  if (cut === "bald") return;
  const caps = cut === "beret" || cut === "beanie";
  const dark = new T.Color(hair).multiplyScalar(0.67).getHex();
  const bright = new T.Color(hair).lerp(new T.Color(0xa58365), 0.23).getHex();
  const waves =
    cut === "curl" ? 1 : cut === "spiked" ? 0.72 : cut === "swept" ? 0.5 : 0.2;
  const hairProfile = [
    [-2, 0.45, 0.58, -0.8],
    [0, 4.9, 5, -0.9],
    [2.6, 6.1, 6.18, -0.46],
    [5.28, 6.15, 6.03, -0.33],
    [7.4, 5.82, 5.65, -0.53],
    [9.02, 4.95, 4.65, -0.67],
    [10.23, 2.6, 2.7, -0.65],
    [10.72, 0.05, 0.05, -0.8],
  ];
  if (!caps) {
    const crown =
      cut === "crop" || style.wardrobe === "suit"
        ? 1
        : cut === "curl"
          ? 0.87
          : 1;
    const shaped = hairProfile.map(([y, w, d, z]) => [
      y > 5.28 ? 5.28 + (y - 5.28) * crown : y,
      w,
      d,
      z,
    ]);
    const geo = loft(
      shaped,
      52,
      29,
      (x, y, z, a) => {
        const min =
          2.15 + Math.max(0, Math.cos(a)) * 3.6 + Math.sin(a * 2) * 0.22;
        const blend = T.MathUtils.clamp((y - min) / 4, 0, 1);
        const hairRidge =
          1 +
          blend *
            waves *
            (0.045 * Math.sin(a * 13 + y * 0.59) +
              0.033 * Math.sin(a * 19 - y * 0.37));
        if (y < min) return [x * 0.63, z * 0.58];
        return [x * hairRidge, z * hairRidge];
      },
      (x, y, z, a) =>
        new T.Color(hair).lerp(
          new T.Color(bright),
          T.MathUtils.clamp(
            0.12 +
              0.26 * Math.sin(a * 10 + y * 0.7) +
              0.21 * gaussian(y - 8.6, 1.9),
            0,
            0.65,
          ),
        ),
    );
    add(geo, 0xffffff, 0, 0, 0, 1, 1, 1);
  }
  if (cut === "curl") {
    const dense = style.wardrobe === "engineer",
      count = dense ? 16 : 12;
    for (let i = 0; i < count; i++) {
      const angle = i * 2.39996,
        r = 4.4 * Math.sqrt((i + 0.4) / count);
      const x = Math.cos(angle) * r,
        z = Math.sin(angle) * r - 0.65;
      const y = 8.3 + Math.cos(r * 0.24) * 1.21 + Math.sin(i * 1.7) * 0.33;
      add(
        "ball",
        i % 4 === 0 ? bright : hair,
        x,
        y,
        z,
        1.31,
        1.08 + (i % 2) * 0.22,
        1.33,
      ).rotation.y = angle;
      add(
        stroke(
          [
            [x + 0.92, y, z + 0.08],
            [x + 0.25, y + 0.8, z + 0.87],
            [x - 0.58, y + 0.72, z + 0.38],
            [x - 0.36, y + 0.14, z - 0.26],
          ],
          0.26,
        ),
        i % 3 === 0 ? bright : hair,
        0,
        0,
        0,
        1,
        1,
        1,
      );
    }
  } else if (
    (cut === "swept" && style.wardrobe !== "suit") ||
    cut === "spiked"
  ) {
    const raised = cut === "spiked" ? 1.2 : 0.81;
    for (let i = 0; i < 5; i++) {
      const x = (i / 4 - 0.5) * 8,
        y = 8.15 + Math.sin(i * 1.8) * 0.39;
      add(
        stroke(
          [
            [x, y - 1.6, 4.41],
            [x - 0.45, y + 0.42 * raised, 4.8],
            [x - 1.4, y + 0.83 * raised, 2.4],
            [x - 1.73, y + 0.7, 0.15],
          ],
          0.51,
        ),
        i === 1 ? bright : hair,
        0,
        0,
        0,
        1,
        1,
        1,
      );
    }
  }
  if (cut === "tied") {
    add("ball", hair, 0, 0.4, -6.9, 2.65, 3.72, 2.24).rotation.x = 0.33;
    add(
      stroke(
        [
          [0, 0.32, -8.6],
          [0.3, -1.2, -8.8],
          [1, -4, -7.3],
          [1.8, -5.7, -5.9],
        ],
        1.2,
      ),
      dark,
      0,
      0,
      0,
      1,
      1,
      1,
    );
    add("thinRing", bright, 0, 0.8, -7.97, 1.87, 1.41, 1.4);
  }
  if (caps) {
    const color = cut === "beret" ? style.coat : hair;
    const cap = [
      [4.85, 5.73, 5.41, -0.3],
      [5.3, 6.1, 5.85, -0.37],
      [6.5, 6.29, 5.97, -0.39],
      [7.6, 6.42, 6.03, -0.46],
      [9.75, 5.2, 5, -0.59],
      [11.1, 2.35, 2.65, -0.64],
      [11.4, 0.11, 0.16, -0.76],
    ];
    add(
      loft(cap, 44, 21, (x, y, z, a) => {
        const rib =
          cut === "beanie"
            ? 0.085 * Math.cos(a * 34) * gaussian(y - 6.1, 1.14)
            : 0;
        return [
          x * (1 + rib) + (cut === "beret" ? (y - 5.3) * 0.36 : 0),
          z * (1 + rib),
        ];
      }),
      color,
      0,
      0,
      0,
      1,
      cut === "beret" ? 0.89 : 1,
      1,
    );
    add(
      "patch",
      style.trim,
      1.1,
      cut === "beret" ? 5.75 : 6,
      5.62,
      1.55,
      1.45,
      0.58,
    ).rotation.y = 0.15;
  }
}

export function lace(points, radius) {
  return stroke(points, radius);
}
