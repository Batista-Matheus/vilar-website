import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Batch repeated details by material and floor, so a whole balcony moves as one.
const dark = 0x112732,
  graphite = 0x223e4a,
  steel = 0x63858a,
  stone = 0xc9d9d3,
  wood = 0xb57b4c,
  foliage = 0x54834a,
  lime = 0xb1ff50,
  ice = 0x78eee3;
type Part = { matrix: T.Matrix4; color: T.Color };
export function workshop() {
  const shapes = [
    new T.BoxGeometry(),
    new T.DodecahedronGeometry(0.5, 0),
    new T.CylinderGeometry(0.5, 0.5, 1, 24),
    new RoundedBoxGeometry(1, 1, 1, 2, 0.12),
  ];
  const matte = new T.MeshStandardMaterial({ roughness: 0.68, metalness: 0.13 }),
    glass = new T.MeshStandardMaterial({
      transparent: true,
      opacity: 0.37,
      depthWrite: false,
      roughness: 0.19,
      metalness: 0.32,
    }),
    light = new T.MeshBasicMaterial();
  const block = new T.Object3D();
  let seed = 221;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  function kit(parent: T.Object3D) {
    const batches = new Map<number, Part[]>();
    // The two local axes follow each facade, including the corner balconies.
    let face = 0;
    function put(
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      c: number,
      kind = 0,
      rx = 0,
      rz = 0,
    ) {
      const a = (face * Math.PI) / 2;
      block.position.set(x * Math.cos(a) + z * Math.sin(a), y, z * Math.cos(a) - x * Math.sin(a));
      block.rotation.set(rx, a, rz, "YXZ");
      block.scale.set(w, h, d);
      block.updateMatrix();
      if (!batches.has(kind)) batches.set(kind, []);
      batches.get(kind)!.push({ matrix: block.matrix.clone(), color: new T.Color(c) });
    }
    function finish() {
      for (const [kind, parts] of batches) {
        const mesh = new T.InstancedMesh(
          shapes[kind % 4],
          kind >= 8 ? glass : kind >= 4 ? light : matte,
          parts.length,
        );
        parts.forEach(({ matrix, color }, i) => {
          mesh.setMatrixAt(i, matrix);
          mesh.setColorAt(i, color);
        });
        mesh.castShadow = mesh.receiveShadow = kind < 4;
        parent.add(mesh);
      }
    }
    function tree(x: number, y: number, z: number, s: number) {
      put(x, y + 0.31 * s, z, 0.052 * s, 0.62 * s, 0.052 * s, 0x573d31, 2);
      for (let j = 0; j < 6; j++) {
        const a = j * 2.4,
          r = j === 5 ? 0 : 0.16 * s;
        put(
          x + Math.cos(a) * r,
          y + s * (0.54 + j * 0.073),
          z + Math.sin(a) * r,
          s * 0.45,
          s * (0.45 + random() * 0.2),
          s * 0.44,
          [0x1f613e, 0x2d784c, foliage, 0x79a94a, 0x6ea748, 0x99bf5c][j],
          1,
          a,
          a,
        );
      }
    }
    return {
      put,
      tree,
      finish,
      side: (n: number) => {
        face = n;
      },
    };
  }
  function tower(root: T.Group, stories: number) {
    const floors: T.Group[] = [];
    for (let j = 0; j <= stories; j++) {
      const floor = new T.Group();
      root.add(floor);
      floors.push(floor);
      floor.position.y = j;
      const { put, side, finish, tree } = kit(floor);
      const roof = j === stories,
        lobby = j === 0,
        upper = j >= stories - 2;
      const w = upper ? 2.09 : 2.48,
        d = upper ? 1.35 : 1.55;
      put(0, 0.025, 0, 2 * w + 0.59, 0.091, 2 * d + 0.53, stone);
      put(0, 0.089, 0, 2 * w + 0.56, 0.04, 2 * d + 0.5, graphite);
      if (roof) {
        put(-0.52, 0.39, -0.25, 2.3, 0.59, 1.37, graphite);
        put(-0.52, 0.72, -0.25, 2.43, 0.09, 1.5, stone);
        for (let k = 0; k < 9; k++) put(-1.5 + k * 0.24, 0.78, -0.25, 0.18, 0.043, 1.2, dark);
        for (const x of [0.96, 1.62]) {
          put(x, 0.25, -0.65, 0.55, 0.28, 0.65, steel);
          put(x, 0.41, -0.65, 0.44, 0.04, 0.44, dark, 2);
          for (let k = -2; k <= 2; k++) put(x + k * 0.07, 0.435, -0.65, 0.022, 0.02, 0.32, steel);
        }
        put(0.01, 0.18, 1, 3.94, 0.19, 0.46, dark);
        put(0.01, 0.3, 1, 3.85, 0.15, 0.42, foliage);
        tree(1.38, 0.37, 1, 0.79);
        tree(1.87, 0.37, 1, 0.56);
        for (let k = 0; k < 4; k++) {
          side(k);
          put(0, 0.23, (k % 2 ? w : d) + 0.19, 2 * (k % 2 ? d : w) + 0.35, 0.3, 0.05, 0x83c7d0, 8);
          put(0, 0.39, (k % 2 ? w : d) + 0.19, 2 * (k % 2 ? d : w) + 0.35, 0.025, 0.05, steel);
        }
        finish();
        continue;
      }
      put(0, 0.52, 0, w * 2, 0.93, d * 2, dark);
      if (j === stories - 2) {
        put(0, 0.025, 0, 5.56, 0.098, 3.66, stone);
        for (let i = -2; i <= 2; i++) put(i, 0.23, 1.62, 0.93, 0.22, 0.29, foliage, 3);
      }
      for (let k = 0; k < 4; k++) {
        side(k);
        const half = k % 2 ? d : w,
          depth = k % 2 ? w : d,
          n = k % 2 ? 5 : 8,
          pitch = (2 * half) / n;
        for (let i = 0; i < n; i++) {
          const x = -half + (i + 0.5) * pitch;
          const warm = random() < 0.24;
          const tint = warm
            ? [0xfed99c, 0xffefc4, 0xe69d61][(j + i) % 3]
            : [0x21505e, 0x336a78, 0x18505a, 0x317081, 0x234552][Math.floor(random() * 5)];
          put(x, 0.53, depth + 0.01, pitch - 0.038, 0.78, 0.035, tint, warm ? 4 : 0);
          put(x - pitch * 0.44, 0.52, depth + 0.046, 0.031, 0.9, 0.055, steel);
          put(x, 0.83, depth + 0.05, pitch, 0.024, 0.038, graphite);
          if (warm) {
            put(x + 0.1, 0.47, depth + 0.045, 0.036, 0.66, 0.03, 0x93603a);
            put(x - 0.12, 0.27, depth + 0.055, 0.26, 0.19, 0.04, 0xb87540);
          }
          if ((i === 0 || i === n - 1) && !lobby) put(x, 0.53, depth + 0.07, 0.13, 0.96, 0.17, stone);
        }
        if (lobby) {
          for (const sign of [-1, 1])
            for (let i = 0; i < 8; i++)
              put(sign * (half - 0.06 - i * 0.093), 0.52, depth + 0.09, 0.056, 0.93, 0.17, wood);
          put(0, 0.88, depth + 0.31, 1.6, 0.105, 0.82, graphite);
          put(0, 0.83, depth + 0.72, 1.5, 0.028, 0.028, 0xffdb9f, 4);
          put(0, 0.44, depth + 0.07, 1, 0.73, 0.08, 0x487382);
          for (const x of [-0.48, 0, 0.48]) put(x, 0.45, depth + 0.13, 0.035, 0.78, 0.065, stone);
        } else {
          const len = half * 0.99,
            offset = ((j + k) % 2 ? 1 : -1) * half * 0.426;
          put(offset, 0.092, depth + 0.26, len, 0.105, 0.51, stone);
          put(offset, 0.16, depth + 0.25, len - 0.08, 0.04, 0.48, graphite);
          put(offset, 0.33, depth + 0.498, len, 0.32, 0.026, 0x8cb7c9, 8);
          put(offset, 0.51, depth + 0.498, len, 0.027, 0.036, 0x99babc);
          for (const pos of [-1, 0, 1])
            put(offset + pos * (len * 0.5 - 0.02), 0.34, depth + 0.498, 0.026, 0.35, 0.03, steel);
          put(offset + len * 0.29, 0.25, depth + 0.31, 0.36, 0.14, 0.19, dark);
          put(offset + len * 0.29, 0.36, depth + 0.31, 0.39, 0.13, 0.22, foliage, 3);
          const strip = -offset * 0.94;
          for (let i = -2; i <= 2; i++)
            put(strip + 0.088 * i, 0.53, depth + 0.082, 0.053, 0.93, 0.14, wood);
        }
      }
      finish();
    }
    return floors;
  }
  function lot(parent: T.Group) {
    const { put, tree, finish } = kit(parent);
    put(0, -0.32, 0, 7.7, 0.29, 6.4, dark, 3);
    put(0, -0.16, 0, 7.63, 0.038, 6.33, ice, 7);
    put(0, -0.08, 0, 7.68, 0.14, 6.37, 0x738888, 3);
    for (let i = -5; i <= 5; i++) put(i * 0.67, 0.002, 0, 0.016, 0.012, 6.29, 0x496263);
    for (const sign of [-1, 1]) {
      put(3.11 * sign, 0.08, 0.04, 0.87, 0.15, 4.9, graphite, 3);
      put(3.11 * sign, 0.17, 0.04, 0.81, 0.09, 4.83, 0x427243);
      for (let j = 0; j < 5; j++) tree(3.13 * sign, 0.21, j * 1.03 - 2, 0.81 + random() * 0.58);
      put(1.87 * sign, 0.11, 2.38, 1.86, 0.21, 0.52, dark, 3);
      put(1.87 * sign, 0.28, 2.38, 1.79, 0.23, 0.5, foliage, 3);
      for (let i = 0; i < 3; i++) {
        const x = sign * (0.9 + i * 1.36);
        put(x, 0.17, 2.89, 0.065, 0.34, 0.065, dark, 2);
        put(x, 0.36, 2.89, 0.067, 0.1, 0.067, 0xffe1aa, 6);
      }
    }
    for (let i = 0; i < 4; i++)
      put(0, 0.01 + i * 0.026, 3.04 - i * 0.19, 1.46, 0.025 + i * 0.052, 0.18, stone);
    finish();
  }
  function homes(parent: T.Group) {
    const { put, finish, tree } = kit(parent);
    put(0, 0.04, 0, 6.95, 0.12, 4.5, 0x699150, 3);
    for (const i of [-1, 0, 1]) {
      const x = i * 1.77,
        z = i === 0 ? 0.15 : -0.12;
      put(x, 1.03, z, 1.73, 1.84, 2.36, i === 0 ? 0xa05a41 : stone);
      put(x, 1, z + 1.18, 1.8, 0.075, 0.25, graphite);
      for (let j = 0; j < 14; j++)
        put(x, 1.95 + j * 0.058, z, 1.74 - j * 0.12, 0.06, 2.36, i === 0 ? wood : stone);
      for (const k of [-1, 1]) {
        put(x + k * 0.47, 2.3, z, 1.3, 0.115, 2.75, graphite, 0, 0, -k * 0.75);
        put(x + k * 0.47, 2.3, z + 1.38, 1.3, 0.086, 0.05, stone, 0, 0, -k * 0.75);
        for (let r = 0; r < 2; r++) {
          put(x + 0.39 * k, 0.58 + r * 0.88, z + 1.2, 0.59, 0.66, 0.08, dark);
          put(
            x + 0.39 * k,
            0.58 + r * 0.88,
            z + 1.25,
            0.49,
            0.56,
            0.027,
            (r + i + k) % 2 ? 0xffda95 : 0x40727c,
            4,
          );
          put(x + 0.39 * k, 0.58 + r * 0.88, z + 1.27, 0.027, 0.56, 0.03, dark);
        }
      }
      put(x - 0.39, 0.57, z + 1.26, 0.64, 0.89, 0.11, graphite);
      put(x - 0.39, 0.57, z + 1.33, 0.48, 0.8, 0.04, wood);
      put(x - 0.39, 1.1, z + 1.43, 0.95, 0.08, 0.58, graphite);
      put(x - 0.39, 0.12, 1.74, 0.65, 0.07, 1, stone);
      put(x + 0.44, 0.25, z + 1.52, 0.68, 0.34, 0.45, foliage, 3);
      put(x + 0.52, 2.37, z - 0.65, 0.26, 0.8, 0.35, wood);
    }
    for (const s of [-1, 1]) {
      tree(s * 3, 0.11, 1.42, 1.56);
      tree(s * 3.06, 0.1, -1.09, 2.35);
    }
    finish();
  }
  return {
    kit,
    lot,
    tower,
    homes,
    dispose() {
      shapes.forEach((g) => g.dispose());
      [matte, glass, light].forEach((m) => m.dispose());
    },
  };
}
