// Orthographic architectural model. Project the four facades in painter's order,
// so the dial can orbit continuously without reconstructing the building DOM.
export function drawTower(
  ctx: CanvasRenderingContext2D,
  yaw: number,
  level: number,
  amount: number,
) {
  const c = ctx,
    n = c.canvas.width / 600;
  c.setTransform(n, 0, 0, n, 0, 0);
  c.clearRect(0, 0, 600, 600);
  const co = Math.cos(yaw),
    si = Math.sin(yaw);
  const point = (x: number, y: number, h: number) =>
    [300 + x * co - y * si, 463 + (x * si + y * co) * 0.355 - h] as const;
  function path(
    color: string,
    points: ReadonlyArray<readonly [number, number]>,
    stroke = "",
    width = 1,
  ) {
    c.beginPath();
    for (const [x, y] of points) c.lineTo(x, y);
    c.closePath();
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (stroke) {
      c.strokeStyle = stroke;
      c.lineWidth = width;
      c.stroke();
    }
  }
  function box(
    x: number,
    y: number,
    w: number,
    d: number,
    z: number,
    h: number,
    top: string,
    wall: string,
    side: string,
    edge = "",
  ) {
    const l = si > 0 ? x + w : x,
      b = co > 0 ? y + d : y;
    path(
      wall,
      [
        point(x, b, z),
        point(x + w, b, z),
        point(x + w, b, z + h),
        point(x, b, z + h),
      ],
      edge,
      0.65,
    );
    path(
      side,
      [
        point(l, y, z),
        point(l, y + d, z),
        point(l, y + d, z + h),
        point(l, y, z + h),
      ],
      edge,
      0.65,
    );
    path(
      top,
      [
        point(x, y, z + h),
        point(x + w, y, z + h),
        point(x + w, y + d, z + h),
        point(x, y + d, z + h),
      ],
      edge,
      0.65,
    );
  }
  c.lineWidth = 0.85;
  for (let i = -7; i <= 7; i++) {
    c.beginPath();
    c.moveTo(...point(-310, i * 42, 0));
    c.lineTo(...point(310, i * 42, 0));
    c.moveTo(...point(i * 42, -310, 0));
    c.lineTo(...point(i * 42, 310, 0));
    c.strokeStyle = "#8ecabe1b";
    c.stroke();
  }
  for (const r of [224, 241, 281]) {
    c.beginPath();
    c.ellipse(300, 463, r, r * 0.355, 0, 0, Math.PI * 2);
    c.strokeStyle = r === 241 ? "#bde8db68" : "#c2e4d328";
    c.stroke();
  }
  box(-160, -100, 320, 200, 0, 7, "#244b48", "#102829", "#0a1c21", "#85b4a89c");
  function elevation(axis: boolean, z: number, f: number, active: boolean) {
    const count = axis ? 7 : 11,
      start = -count * 11;
    const at = (k: number, h: number) =>
      axis
        ? point(si > 0 ? 121 : -121, k, z + h)
        : point(k, co > 0 ? 77 : -77, z + h);
    const pane = (a: number, b: number, y: number, t: number, color: string) =>
      path(color, [at(a, y), at(b, y), at(b, t), at(a, t)]);
    for (let j = 0; j < count; j++) {
      const a = start + j * 22;
      const hot =
        active &&
        j >= Math.floor(count / 2) - 1 &&
        j < Math.floor(count / 2) + 2;
      const lit = (j * 9 + f * 7 + (axis ? 2 : 0)) % 13;
      pane(a, a + 22, 0, 33, hot ? "#baf565" : axis ? "#507976" : "#7da69f");
      pane(
        a + 1.1,
        a + 21.1,
        1,
        32,
        hot
          ? "#c9fc7f"
          : lit < 2
            ? "#e1d6a6"
            : lit < 5
              ? "#619796"
              : axis
                ? "#153739"
                : "#234e50",
      );
      pane(
        a + 1.1,
        a + 21.1,
        21,
        32,
        hot ? "#edffb9" : lit < 2 ? "#fff2ce" : "#abd8d927",
      );
      pane(a + 1.1, a + 21.1, 0, 7, hot ? "#75bc49" : "#071f26a8");
      pane(a + 2, a + 3.8, 6, 32, "#ffffff37");
      if (j % 3 === 0) pane(a, a + 2.4, 0, 33, "#bccac5");
      if (f === 0 && !axis && j === 5) pane(a, a + 21, 0, 31, "#e4f4df");
    }
    pane(start, -start, 9, 10.3, "#d0ede5bc");
    pane(start, -start, 26, 27, "#092b32a1");
  }
  for (let f = 0; f <= 8; f++) {
    const active = f === level,
      z = 8 + f * 38 + (f > level ? 24 : f === level ? 12 : 0) * amount;
    box(
      -130,
      -85,
      260,
      170,
      z,
      5,
      active ? "#b4f45c" : "#6c9a93",
      active ? "#ceff8a" : "#a4bfb9",
      active ? "#8bbd4b" : "#5b817b",
      "#b6dbd970",
    );
    elevation(true, z + 5, f, active);
    elevation(false, z + 5, f, active);
    if (active || f === 8) {
      const h = z + 38;
      box(
        -130,
        -85,
        260,
        170,
        h,
        4,
        active ? "#75b34b" : "#71928e",
        active ? "#d4ff96" : "#bbd2c9",
        active ? "#b9ef75" : "#628a82",
        "#cdebdc",
      );
      if (f === 8) {
        box(-122, -77, 244, 154, h + 4, 1, "#335953", "#3f736b", "#617e79");
        box(
          -50,
          -35,
          98,
          57,
          h + 5,
          22,
          "#8ca8a1",
          "#587c77",
          "#284d4c",
          "#b1cdc5",
        );
        for (let j = 0; j < 4; j++)
          box(
            -43 + j * 23,
            -26,
            17,
            35,
            h + 27,
            4,
            "#315252",
            "#1b3a38",
            "#204342",
            "#bdd8cd",
          );
        for (let j = 0; j < 6; j++)
          box(
            -104 + j * 35,
            40,
            28,
            22,
            h + 5,
            3,
            "#1c4041",
            "#709692",
            "#112f31",
            "#8ca7a0",
          );
      }
    }
  }
}
