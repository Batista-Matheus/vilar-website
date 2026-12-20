import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

export function mount(
  container: HTMLDivElement,
  poster: HTMLImageElement,
  onSelect: (n: number) => void,
) {
  const renderer = new T.WebGLRenderer({
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  const canvas = renderer.domElement;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.8));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    cam = new T.OrthographicCamera(-6, 6, 6, -6, 0.1, 80);
  const sun = new T.DirectionalLight(0xfff0dc, 2.5);
  sun.position.set(5, 11, 7);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, {
    left: -8,
    right: 8,
    top: 8,
    bottom: -8,
    near: 0.5,
    far: 28,
  });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.022;
  sun.shadow.bias = -0.0004;
  const rim = new T.DirectionalLight(0x93ddff, 2);
  rim.position.set(-4, 4, -6);
  scene.add(sun, rim, new T.HemisphereLight(0xe1f8ff, 0x967565, 1.32));
  const shapes = [
    new T.BoxGeometry(),
    new T.CylinderGeometry(0.5, 0.5, 1, 16),
    new T.IcosahedronGeometry(0.5, 1),
    new RoundedBoxGeometry(1, 1, 1, 2, 0.12),
  ];
  const mats = [
    new T.MeshStandardMaterial({ roughness: 0.83 }),
    new T.MeshBasicMaterial(),
    new T.MeshStandardMaterial({
      transparent: true,
      opacity: 0.23,
      depthWrite: false,
      roughness: 0.09,
      metalness: 0.22,
    }),
  ];
  let seed = 43;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  // Batch architecture, furniture and plantings into instanced meshes per moving part.
  function build(draw: () => void) {
    const parts = new Map<number, { mat: T.Matrix4; col: T.Color }[]>();
    function add(
      c: string,
      x: number,
      y: number,
      z: number,
      w: number,
      h: number,
      d: number,
      shape = 0,
      material = 0,
      r = 0,
      tilt = 0,
    ) {
      const k = shape * 10 + material;
      if (!parts.has(k)) parts.set(k, []);
      parts
        .get(k)!
        .push({
          mat: new T.Matrix4().compose(
            new T.Vector3(x, y, z),
            new T.Quaternion().setFromEuler(new T.Euler(0, r, tilt)),
            new T.Vector3(w, h, d),
          ),
          col: new T.Color(c),
        });
    }
    box = add;
    draw();
    const group = new T.Group();
    for (const [k, items] of parts) {
      const mesh = new T.InstancedMesh(
        shapes[Math.floor(k / 10)],
        mats[k % 10],
        items.length,
      );
      items.forEach(({ mat, col }, i) => {
        mesh.setMatrixAt(i, mat);
        mesh.setColorAt(i, col);
      });
      mesh.castShadow = mesh.receiveShadow = k % 10 === 0;
      group.add(mesh);
    }
    scene.add(group);
    return group;
  }
  let box: (
    c: string,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    shape?: number,
    m?: number,
    r?: number,
    t?: number,
  ) => void;
  const dark = "#192f36",
    metal = "#34515a",
    light = "#e0e8de",
    oak = "#b67b4e",
    warm = "#ffe2a1",
    lime = "#b1f33d",
    glass = "#82ceda";
  function planter(x: number, y: number, z: number, s: number) {
    box(light, x, y + 0.17 * s, z, 0.38 * s, 0.34 * s, 0.38 * s, 1);
    for (let j = 0; j < 9; j++)
      box(
        ["#468161", "#749733", "#285947"][j % 3],
        x + 0.085 * s * Math.sin(j * 1.4),
        y + (0.49 + rand() * 0.15) * s,
        z + 0.09 * s * Math.cos(j * 1.4),
        0.12 * s,
        0.52 * s,
        0.1 * s,
        2,
        0,
        j * 1.4,
        (rand() - 0.5) * 1.9,
      );
  }
  const base = build(() => {
    for (const [y, w, c] of [
      [-0.53, 9.4, "#13282b"],
      [-0.39, 9.36, "#4b7674"],
      [-0.26, 9.43, "#223e42"],
      [-0.13, 9.37, "#768a86"],
    ] as const)
      box(c, 0, y, 0, w, 0.15, 7.5);
    for (let i = 0; i < 20; i++)
      box("#a8b9b1", -4.45 + 0.47 * i, -0.04, 3.25, 0.45, 0.045, 0.85);
    for (const k of [-1, 1]) {
      box("#3b6050", 4 * k, 0, -0.12, 1.26, 0.12, 5.83);
      for (let j = 0; j < 25; j++)
        box(
          ["#387256", "#668443", "#255e49"][j % 3],
          k * (3.7 + rand() * 0.58),
          0.14,
          j * 0.224 - 2.85,
          0.58,
          0.32 + rand() * 0.3,
          0.54,
          2,
        );
      for (const z of [-1.95, 1.42]) {
        const x = k * 4.05,
          h = z < 0 ? 2.8 : 1.57;
        box("#7d5538", x, h * 0.42, z, 0.12, h * 0.84, 0.12, 1);
        for (let i = 0; i < 30; i++) {
          const t = i * 2.4,
            a = rand() * 0.76;
          box(
            ["#315c46", "#799f50", "#508644", "#98ad51", "#2f704d"][i % 5],
            x + Math.cos(t) * a,
            h + rand() * 0.96 - 0.6 * a,
            z + Math.sin(t) * a,
            0.66 + rand() * 0.4,
            0.96,
            0.8,
            2,
            0,
            t,
          );
        }
      }
      for (let j = 0; j < 6; j++) {
        box(dark, 3.38 * k, 0.17, 2.5 - j, 0.072, 0.42, 0.072);
        box(warm, 3.38 * k, 0.39, 2.5 - j, 0.085, 0.13, 0.085, 0, 1);
      }
    }
    for (let i = 0; i < 3; i++)
      box(light, 1.98, 0.025 + i * 0.065, 3.01 - i * 0.24, 1.45, 0.09, 0.23);
  });
  const levels = [0, 1, 2].map((i) =>
    build(() => {
      box(dark, 0, 0.05, 0, 6.55, 0.16, 5.37);
      box(light, 0, 0.155, 0, 6.62, 0.09, 5.43);
      for (let j = 0; j < 46; j++)
        box(
          j % 3 ? "#bc915e" : "#c89e72",
          -3.12 + j * 0.138,
          0.207,
          -0.33,
          0.135,
          0.026,
          4.36,
        );
      box("#e4dcbd", 0, 1.19, -2.39, 6.34, 1.98, 0.16);
      box(light, -3.11, 1.19, -0.29, 0.17, 1.99, 4.21);
      box("#e5dbc0", 0.43, 1.18, -0.98, 0.12, 1.93, 2.69);
      box(oak, -1.32, 1.08, -2.29, 1.4, 0.97, 0.065);
      box("#304f51", -1.32, 1.08, -2.25, 1.32, 0.89, 0.04);
      box(warm, -1.05, 1.18, -2.22, 0.47, 0.47, 0.015, 1, 1, 0, Math.PI / 2);
      // kitchen cabinetry and shelf lighting
      for (let j = 0; j < 5; j++) {
        box(
          j % 2 ? oak : "#aa744b",
          -2.81,
          0.54,
          -2 + j * 0.48,
          0.54,
          0.64,
          0.47,
        );
        box("#f1e3cb", -2.81, 1.68, -2 + j * 0.48, 0.51, 0.53, 0.47);
      }
      box(light, -2.8, 0.89, -1.04, 0.64, 0.07, 2.45);
      box(warm, -2.56, 1.4, -1.04, 0.04, 0.04, 2.39, 0, 1);
      box("#e8dcca", -1.19, 0.23, 0.52, 2.73, 0.021, 1.91);
      box("#496665", -1.34, 0.44, -0.09, 2.08, 0.38, 0.83, 3);
      for (let j = 0; j < 3; j++) {
        box("#b0bdb0", -2.01 + j * 0.67, 0.61, -0.08, 0.655, 0.2, 0.72, 3);
        box("#a5b6af", -2.01 + j * 0.67, 0.76, -0.45, 0.657, 0.67, 0.25, 3);
        box(
          j === 1 ? "#f4c794" : "#44807a",
          -2.01 + j * 0.67,
          0.86,
          -0.24,
          0.385,
          0.38,
          0.2,
          3,
          0,
          0,
          j * 0.12,
        );
      }
      box(dark, -1.3, 0.41, 0.98, 0.46, 0.35, 0.46, 1);
      box(oak, -1.3, 0.62, 0.98, 1.06, 0.08, 0.79, 1);
      planter(-1.4, 0.66, 0.92, 0.42);
      box(metal, 1.89, 0.44, -0.94, 1.8, 0.4, 2.46, 3);
      box("#f1e6d8", 1.89, 0.67, -0.94, 1.86, 0.29, 2.46, 3);
      box(
        ["#386963", "#80927d", "#648e9b"][i],
        1.89,
        0.8,
        -0.49,
        1.88,
        0.19,
        1.52,
        3,
      );
      for (const k of [-1, 1]) {
        box("#fff4e0", 1.89 + k * 0.45, 0.91, -1.78, 0.78, 0.21, 0.5, 3);
        box(dark, 1.89 + k * 1.16, 0.62, -1.73, 0.33, 0.77, 0.34);
        box(warm, 1.89 + k * 1.16, 1.16, -1.73, 0.32, 0.32, 0.32, 1, 1);
      }
      // windows and recessed balconies
      for (let j = 0; j < 7; j++)
        box(dark, -3.15 + j * 1.05, 1.17, 1.83, 0.063, 2.05, 0.077);
      for (let j = 0; j < 5; j++)
        box(dark, 3.12, 1.17, 1.83 - j * 1.052, 0.09, 2.05, 0.064);
      box(glass, 0, 1.18, 1.825, 6.28, 1.91, 0.039, 0, 2);
      box(glass, 3.12, 1.18, -0.26, 0.041, 1.9, 4.12, 0, 2);
      box(oak, 2.58, 1.18, 1.89, 1.04, 1.97, 0.13);
      box(dark, 2.48, 1.11, 1.98, 0.71, 1.82, 0.065);
      box(warm, 2.72, 1.1, 2.03, 0.04, 0.26, 0.047, 0, 1);
      for (let j = 0; j < 10; j++)
        box(
          j % 2 ? oak : "#da9866",
          -3.14 + j * 0.095,
          1.16,
          1.97,
          0.049,
          2.02,
          0.19,
        );
      for (let j = 0; j < 10; j++)
        box(
          j % 2 ? oak : "#db9c60",
          3.2,
          1.17,
          -2.39 + j * 0.102,
          0.176,
          2,
          0.053,
        );
      for (const k of [-1, 1]) {
        box(dark, 3.15 * k, 1.14, 2.57, 0.11, 2.14, 0.11);
        box(glass, 3.17 * k, 0.69, 2.19, 0.04, 0.88, 0.7, 0, 2);
        box(dark, 3.17 * k, 1.12, 2.19, 0.05, 0.045, 0.76);
      }
      if (i) {
        box(glass, 0, 0.66, 2.62, 6.34, 0.91, 0.03, 0, 2);
        box(metal, 0, 1.125, 2.62, 6.34, 0.05, 0.06);
        for (let j = 0; j <= 6; j++)
          box(metal, -3.15 + j * 1.05, 0.68, 2.62, 0.034, 0.92, 0.04);
      }
      box(warm, 0, 2.105, 2.42, 6.19, 0.042, 0.045, 0, 1);
      box(warm, 3.08, 2.1, -0.3, 0.06, 0.035, 4, 0, 1);
      planter(-2.77, 0.2, 2.26, 1.05);
      planter(1.26, 0.2, 2.19, 0.82);
    }),
  );
  const roof = build(() => {
    box(dark, 0, 0.12, 0, 6.79, 0.24, 5.59);
    box("#8dabae", 0, 0.26, 0, 6.68, 0.08, 5.51);
    for (const k of [-1, 1]) {
      box(metal, 0, 0.38, k * 2.72, 6.65, 0.19, 0.1);
      box(metal, k * 3.29, 0.38, 0, 0.09, 0.19, 5.52);
    }
    for (let j = 0; j < 4; j++)
      for (let q = 0; q < 2; q++) {
        const x = -2.59 + 1.02 * j,
          z = -1.32 + q * 2.11;
        box("#b5d4da", x, 0.43, z, 0.99, 0.12, 2.05);
        for (let a = 0; a < 3; a++)
          for (let b = 0; b < 6; b++)
            box(
              "#1f4055",
              x + (a - 1) * 0.31,
              0.501,
              z + (b - 2.5) * 0.325,
              0.297,
              0.036,
              0.31,
            );
      }
    box(light, 2.24, 0.7, -0.94, 1.41, 0.8, 2.3);
    box(metal, 2.24, 1.13, -0.94, 1.49, 0.09, 2.4);
    for (const z of [0.93, 1.87]) {
      box("#e0eada", 2.24, 0.55, z, 1.08, 0.5, 0.85);
      box(dark, 2.24, 0.82, z, 0.69, 0.05, 0.69, 1);
    }
  });
  const ring = build(() => {
    for (const k of [-1, 1]) {
      box(lime, 0, 0, 2.733 * k, 6.68, 0.06, 0.04, 0, 1);
      box(lime, 3.34 * k, 0, 0, 0.04, 0.06, 5.48, 0, 1);
    }
  });
  const dust = new T.BufferGeometry();
  dust.setAttribute(
    "position",
    new T.Float32BufferAttribute(
      Array.from({ length: 390 }, () => rand() * 16 - 8),
      3,
    ),
  );
  const stars = new T.Points(
    dust,
    new T.PointsMaterial({
      size: 1.8,
      color: 0x99f2c7,
      transparent: true,
      opacity: 0.45,
    }),
  );
  stars.position.y = 3;
  scene.add(stars);
  let dirty = 90,
    index = 0,
    spin = 0.62,
    goal = 0.62,
    elevation = 0.46,
    zoom = 1,
    focus = 3.05,
    dx = 0,
    dy = 0,
    drag = false,
    paused = false,
    elapsed = 0,
    id = 0,
    last = 0,
    visible = true;
  const resize = () => {
    const w = container.clientWidth,
      h = container.clientHeight;
    if (w && h) renderer.setSize(w, h, false);
  };

  const ro = new ResizeObserver(() => {
    resize();
    dirty = 90;
  });
  ro.observe(container);
  resize();
  function render(t: number) {
    id = requestAnimationFrame(render);
    if (
      !visible ||
      document.hidden ||
      t - last < 30 ||
      (paused && !drag && dirty <= 0)
    )
      return;
    dirty--;
    const dt = Math.min(0.058, (t - last) / 1000);
    last = t;
    const k = 1 - Math.exp(-dt * 4.4);
    if (!paused && !drag) elapsed += dt;
    const orbit = paused ? 0 : 0.29 * Math.sin(elapsed * 0.48);
    spin += (goal + orbit - spin) * k;
    elevation +=
      ((index ? 0.55 : 0.455) +
        (paused ? 0 : 0.05 * Math.sin(elapsed * 0.8)) -
        elevation) *
      k;
    const selected = index - 1;
    levels.forEach((g, i) => {
      const up = selected >= 0 && i > selected;
      g.position.y +=
        (i * 2.2 + (up ? 12 : 0) - g.position.y) *
        (index ? k : Math.min(1, k * 1.3));
      g.position.x += ((i === selected ? 0.32 : 0) - g.position.x) * k;
      g.position.z += ((i === selected ? 0.7 : 0) - g.position.z) * k;
      g.visible = g.position.y < 10;
    });
    roof.position.y += ((index ? 17 : 6.6) - roof.position.y) * k;
    roof.visible = roof.position.y < 10;
    ring.visible = index > 0;
    if (index) {
      ring.position.copy(levels[selected].position);
      ring.position.y += 0.14 + (paused ? 0 : 0.04 * Math.sin(elapsed * 3));
    }
    stars.rotation.y = elapsed * 0.06;
    focus += ((index ? selected * 2.2 + 1.1 : 3.26) - focus) * k;
    zoom += ((index ? 1.18 : 1) - zoom) * k;
    const aspect = canvas.width / canvas.height,
      half = Math.max(6.5, 6.39 / aspect) / zoom;
    Object.assign(cam, {
      left: -half * aspect,
      right: half * aspect,
      top: half,
      bottom: -half,
    });
    cam.updateProjectionMatrix();
    cam.position.set(
      24 * Math.sin(spin) * Math.cos(elevation),
      focus + 24 * Math.sin(elevation),
      24 * Math.cos(spin) * Math.cos(elevation),
    );
    cam.lookAt(0, focus, 0);
    renderer.render(scene, cam);
  }
  function down(e: PointerEvent) {
    drag = true;
    dx = e.clientX;
    dy = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    goal = spin;
  }
  let moved = false;
  function move(e: PointerEvent) {
    if (!drag) return;
    const change = e.clientX - dx;
    if (Math.abs(change) > 1) moved = true;
    goal -= change * 0.009;
    dx = e.clientX;
  }
  function up(e: PointerEvent) {
    if (
      drag &&
      !moved &&
      Math.abs(dy - e.clientY) < 7 &&
      e.type === "pointerup"
    ) {
      const rect = canvas.getBoundingClientRect(),
        ray = new T.Raycaster();
      ray.setFromCamera(
        new T.Vector2(
          ((e.clientX - rect.left) / rect.width) * 2 - 1,
          1 - ((e.clientY - rect.top) / rect.height) * 2,
        ),
        cam,
      );
      const hit = ray.intersectObjects(
        [...levels, roof].filter((g) => g.visible),
        true,
      )[0];
      if (hit)
        onSelect(
          hit.object.parent === roof
            ? 3
            : levels.indexOf(hit.object.parent as T.Group) + 1,
        );
    }
    dirty = 90;
    drag = moved = false;
  }
  canvas.onpointerdown = down;
  canvas.onpointermove = move;
  canvas.onpointerup = canvas.onpointercancel = up;
  const io = new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
  });
  io.observe(container);
  container.appendChild(canvas);
  poster.hidden = true;
  canvas.addEventListener("webglcontextlost", () => {
    poster.hidden = false;
    canvas.hidden = true;
  });
  base.position.y = 0;
  roof.position.y = 6.6;
  levels.forEach((g, i) => (g.position.y = i * 2.2));
  id = requestAnimationFrame(render);
  return {
    set(n: number, p: boolean, instant: boolean) {
      dirty = 90;
      index = n;
      paused = p;
      goal = [0.62, -0.42, 0.39, -0.32][n];
      if (instant) {
        spin = goal;
        focus = n ? (n - 1) * 2.2 + 1.1 : 3.26;
        zoom = n ? 1.18 : 1;
        elevation = n ? 0.55 : 0.455;
        levels.forEach((g, i) =>
          g.position.set(
            i === n - 1 ? 0.32 : 0,
            i * 2.2 + (n && i >= n ? 12 : 0),
            i === n - 1 ? 0.7 : 0,
          ),
        );
        roof.position.y = n ? 17 : 6.6;
      }
    },
    dispose() {
      cancelAnimationFrame(id);
      io.disconnect();
      ro.disconnect();
      scene.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
      });
      [...shapes, ...mats, dust, stars.material].forEach((o) => o.dispose());
      sun.shadow.dispose();
      renderer.dispose();
      canvas.remove();
      poster.hidden = false;
    },
  };
}
