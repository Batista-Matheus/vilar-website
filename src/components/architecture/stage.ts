import * as T from "three";
import { workshop } from "./model";

const green = 0xb1ff42;
const curve = (n: number) => n * n * (3 - 2 * n);

export function mount(
  canvas: HTMLCanvasElement,
  pricing: boolean,
  tag: HTMLDivElement | null,
  next: () => void,
) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.85));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-6, 6, 6, -6, 0.1, 90);
  const sun = new T.DirectionalLight(0xfff3d3, 2.35);
  sun.position.set(-7, 13, 8);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 0.1, far: 40 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.018;
  sun.shadow.bias = -0.00025;
  const rim = new T.DirectionalLight(0x86eaf8, 2.05);
  rim.position.set(5, 6, -5);
  scene.add(sun, rim, new T.HemisphereLight(0xe2faff, 0x9cbac6, 1.48));
  const world = workshop(),
    model = new T.Group();
  scene.add(model);
  const floors: T.Group[] = [],
    plates: T.Group[] = [],
    views: T.Group[] = [];
  const markers: T.Group[] = [],
    coord = new T.Vector3();
  const grid = new T.GridHelper(26, 32, 0x6cddd0, 0x5bcabd);
  grid.material.transparent = true;
  grid.material.opacity = 0.095;
  grid.position.y = pricing ? -1.55 : -0.68;
  scene.add(grid);
  const rings = [0, 1, 2].map((i) => {
    const r = (pricing ? 4.23 : 4.91) + i * 0.3;
    const ring = new T.Mesh(
      new T.RingGeometry(r, r + (i === 1 ? 0.024 : 0.011), 140),
      new T.MeshBasicMaterial({
        color: i === 1 ? green : 0x84fff3,
        transparent: true,
        opacity: 0.4,
        side: T.DoubleSide,
      }),
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = pricing ? -1.18 : -0.58;
    scene.add(ring);
    return ring;
  });
  const dots = new T.InstancedMesh(
    new T.SphereGeometry(0.04, 8, 6),
    new T.MeshBasicMaterial({ color: 0xc6ff7a }),
    40,
  );
  scene.add(dots);
  const orbit = new T.Object3D();
  if (pricing) {
    for (let i = 0; i < 3; i++) {
      const plate = new T.Group();
      model.add(plate);
      plates.push(plate);
      const { put, finish } = world.kit(plate);
      put(0, -0.1, 0, 7.3, 0.196, 4.92, i === 0 ? 0x385966 : 0x18323e, 3);
      put(0, -0.19, 0, 7.28, 0.049, 4.91, i === 1 ? green : 0x66ccce, 7);
      put(0, -0.28, 0, 7.17, 0.14, 4.83, 0x0a232c, 3);
      for (let k = 0; k < 7; k++)
        put(2.24 + k * 0.14, -0.089, 2.47, 0.07, 0.036, 0.025, k < 3 ? green : 0x559491, 4);
      finish();
    }
    const campus = new T.Group(),
      homes = new T.Group();
    for (const [x, z, s, n] of [
      [-1.17, -0.56, 0.49, 8],
      [1.49, 0.44, 0.388, 6],
    ]) {
      const condo = new T.Group();
      condo.position.set(x, 0, z);
      condo.scale.setScalar(s);
      world.tower(condo, n);
      campus.add(condo);
    }
    const { put, finish, tree } = world.kit(campus);
    put(0, 0.013, 0, 6.95, 0.04, 4.55, 0x809596, 3);
    for (let i = 0; i < 6; i++) {
      put(-2.9 + i * 1.14, 0.058, 1.98, 0.96, 0.04, 0.39, 0x526969);
      tree(-2.9 + i * 1.14, 0.076, 1.98, 0.42 + (i % 3) * 0.12);
    }
    for (const x of [-3.05, 3.05])
      for (let j = 0; j < 4; j++) tree(x, 0.05, j * 0.94 - 1.56, 0.68 + (j % 2) * 0.27);
    finish();
    world.homes(homes);
    views.push(campus, homes);
    model.add(...views);
  } else {
    world.lot(model);
    floors.push(...world.tower(model, 9));
    for (const [level, x] of [
      [7, 0.56],
      [0, 0],
      [4, 1.71],
    ]) {
      const marker = new T.Group();
      floors[level].add(marker);
      markers.push(marker);
      marker.position.set(x, 0.51, level === 7 ? 1.99 : 2.14);
      const { put, finish } = world.kit(marker);
      const w = level === 0 ? 1.52 : 1.06;
      put(0, 0, -0.17, w, 0.74, 0.32, green, 8);
      for (const s of [-1, 1]) {
        put((w * s) / 2, 0, 0, 0.046, 0.8, 0.05, green, 4);
        put(0, s * 0.389, 0, w + 0.046, 0.044, 0.05, green, 4);
        put(0, s * 0.389, -0.27, w, 0.025, 0.54, green, 4);
      }
      finish();
    }
  }
  // A horizontal slice reveals the full-scale models as they rise through the top plate.
  const horizon = new T.Plane(new T.Vector3(0, 1, 0), 0);
  if (pricing) {
    renderer.localClippingEnabled = true;
    const clipped = new Map<T.Material, T.Material>();
    for (const v of views)
      v.traverse((obj) => {
        if (!(obj instanceof T.Mesh)) return;
        // The deck and the architecture share materials. Only clip the exhibits.

        if (!clipped.has(obj.material)) clipped.set(obj.material, obj.material.clone());
        obj.material = clipped.get(obj.material)!;
        obj.material.clippingPlanes = [horizon];
        obj.material.clipShadows = true;
      });
  }
  const scanner = new T.Group();
  if (!pricing) {
    const { put, finish } = world.kit(scanner);
    for (const x of [-1, 1])
      for (const z of [-1, 1]) {
        put(x * 2.48, 0, z * 2.18, 0.91, 0.027, 0.034, green, 4);
        put(x * 2.92, 0, z * 1.79, 0.034, 0.027, 0.8, green, 4);
        put(x * 2.92, 0.115, z * 2.18, 0.034, 0.23, 0.034, green, 4);
      }
    finish();
    const panel = new T.Mesh(
      new T.BoxGeometry(5.84, 0.025, 4.36),
      new T.MeshBasicMaterial({
        color: 0x7effbc,
        transparent: true,
        opacity: 0.14,
        depthWrite: false,
      }),
    );
    scanner.add(panel);
    model.add(scanner);
  }
  const mq = matchMedia("(prefers-reduced-motion: reduce)");
  let frame = 0,
    visible = false,
    playing = !mq.matches,
    angle = -0.58,
    goal = angle,
    elapsed = 0,
    last = 0,
    cycle = 0,
    index = 0,
    shown = 0,
    change = 1;
  let currentLevel = 7,
    fromLevel = 7;
  const levels = [7, 0, 4];
  function paint(now: number) {
    frame = 0;
    if (document.hidden || !visible) return;
    if (playing && last && now - last < 30) {
      start();
      return;
    }
    const dt = last ? Math.min((now - last) / 1000, 0.09) : 0.033;
    last = now;
    if (playing) {
      elapsed += dt;
      cycle += dt;
      if (pricing && cycle > 6.4) {
        cycle = 0;
        next();
      }
    }
    change = mq.matches ? 1 : Math.min(1, change + dt * (pricing ? 1.22 : 1.55));
    angle += (goal - angle) * (mq.matches ? 1 : 1 - Math.exp(-8 * dt));
    const t = elapsed,
      wave = Math.sin(t * 0.73);
    model.rotation.y = angle + (pricing ? 0.15 : 0.21) * Math.sin(t * 0.43);
    const tilt = (pricing ? 0.39 : 0.308) + wave * 0.023;
    if (pricing) {
      const bob = Math.cos(t * 1.31) * 0.085;
      plates.forEach((o, i) => {
        o.position.y = bob - i * (0.49 + 0.11 * wave + 0.12 * Math.sin(change * Math.PI));
      });
      if (change >= 0.5) shown = index;
      const show = curve(Math.abs(2 * change - 1));
      views.forEach((v, i) => {
        v.visible = i === shown;
        if (!v.visible) return;
        horizon.constant = -bob;
        v.position.y = bob - (1 - show) * (i === 0 ? 5 : 3.6);
      });
    } else {
      const lift = (i: number, level: number) => (i > level ? 0.59 : i === level ? 0.16 : 0);
      floors.forEach((floor, i) => {
        floor.position.y =
          i + T.MathUtils.lerp(lift(i, fromLevel), lift(i, currentLevel), curve(change));
      });
      const scan = T.MathUtils.lerp(fromLevel, currentLevel, curve(change));
      scanner.position.y = scan + 0.27 + 0.34 * (1 + Math.sin(t * 1.6));
      const width = 1 - 0.13 * T.MathUtils.smoothstep(scan, 6, 7);
      scanner.scale.set(width, 1, width);
      markers.forEach((m, i) => {
        m.visible = i === index;
      });
    }
    const focus = pricing ? 1.23 : 4.49;
    camera.position.set(0, focus + 20 * Math.sin(tilt), 20 * Math.cos(tilt));
    camera.lookAt(0, focus, 0);
    camera.updateMatrixWorld();
    rings.forEach((ring, i) => {
      ring.material.opacity = (i === 1 ? 0.32 : 0.17) + 0.1 * Math.sin(t * 1.76 - i);
    });
    const a = t * 0.6;
    for (let j = 0; j < 40; j++) {
      const theta = a + (j % 2) * Math.PI - 0.023 * Math.floor(j / 2),
        r = pricing ? 4.54 : 5.22;
      orbit.position.set(r * Math.sin(theta), rings[1].position.y + 0.01, r * Math.cos(theta));
      orbit.scale.setScalar(1.36 - j * 0.032);
      orbit.updateMatrix();
      dots.setMatrixAt(j, orbit.matrix);
    }
    dots.instanceMatrix.needsUpdate = true;
    renderer.render(scene, camera);
    if (!pricing && tag) {
      const p = markers[index].getWorldPosition(coord).project(camera);
      tag.style.left = 50 + 50 * p.x + "%";
      tag.style.top = 50 - 50 * p.y + "%";
      tag.style.opacity = Math.cos(model.rotation.y) > 0.22 ? "1" : "0";
    }
    if (!canvas.dataset.ready) canvas.dataset.ready = "true";
    if (playing || change < 1 || Math.abs(goal - angle) > 0.0002) start();
  }
  function start() {
    if (visible && !frame && !document.hidden) frame = requestAnimationFrame(paint);
  }
  const resize = new ResizeObserver(([entry]) => {
    const { width: w, height: h } = entry.contentRect;
    if (!h || !w) return;
    const extent = Math.max(pricing ? 8.35 : 13.15, ((pricing ? 10.65 : 11.95) * h) / w);
    camera.top = extent / 2;
    camera.bottom = -camera.top;
    camera.right = (camera.top * w) / h;
    camera.left = -camera.right;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    start();
  });
  const observe = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    last = 0;
    start();
  });
  const visibility = () => {
    last = 0;
    start();
  };
  document.addEventListener("visibilitychange", visibility);
  resize.observe(canvas);
  observe.observe(canvas);
  return {
    set(active: number, run: boolean) {
      playing = run;
      if (index !== active) {
        index = active;
        cycle = 0;
        change = 0;
        fromLevel = currentLevel;
        currentLevel = levels[active];
        const heading = (pricing ? [-0.58, -0.37] : [-0.58, 0.29, -0.31])[active];
        goal = angle + Math.atan2(Math.sin(heading - angle), Math.cos(heading - angle));
      }
      start();
    },
    turn(by: number) {
      goal += by;
      start();
    },
    dispose() {
      cancelAnimationFrame(frame);
      observe.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", visibility);
      scene.traverse((o) => {
        if (o instanceof T.InstancedMesh) o.dispose();
        if (o instanceof T.Mesh || o instanceof T.Line) {
          o.geometry.dispose();
          const material = o.material;
          if (Array.isArray(material)) material.forEach((m) => m.dispose());
          else material.dispose();
        }
      });
      sun.shadow.dispose();
      world.dispose();
      renderer.dispose();
    },
  };
}
