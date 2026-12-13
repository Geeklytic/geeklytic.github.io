import { useEffect, useRef } from "react";

// A glass cube around a processor, drawn on a 2D canvas so the site needs no 3D library.
const PITCH = 0.5;
const YAW = 0.66;

// Vertex order: bit 0 is x, bit 1 is y, bit 2 is z. Faces wind counter-clockwise seen from outside.
const FACES = [
  [4, 5, 7, 6],
  [1, 0, 2, 3],
  [5, 1, 3, 7],
  [0, 4, 6, 2],
  [6, 7, 3, 2],
  [0, 1, 5, 4],
];
const box = (w, h, d) =>
  Array.from({ length: 8 }, (_, i) => [i & 1 ? w : -w, i & 2 ? h : -h, i & 4 ? d : -d]);
const CUBE = box(1, 1, 1);
const CHIP = box(0.5, 0.09, 0.5);
const DIE_TOP = [
  [-0.23, 0.09, 0.23],
  [0.23, 0.09, 0.23],
  [0.23, 0.09, -0.23],
  [-0.23, 0.09, -0.23],
];
const PINS = [-0.36, -0.18, 0, 0.18, 0.36].flatMap((t) => [
  [
    [0.5, 0, t],
    [0.7, 0, t],
  ],
  [
    [-0.5, 0, t],
    [-0.7, 0, t],
  ],
  [
    [t, 0, 0.5],
    [t, 0, 0.7],
  ],
  [
    [t, 0, -0.5],
    [t, 0, -0.7],
  ],
]);
const FOOTPRINT = [
  [-1, -1.55, 1],
  [1, -1.55, 1],
  [1, -1.55, -1],
  [-1, -1.55, -1],
];

function draw(canvas, yaw, pitch) {
  const ctx = canvas.getContext("2d");
  const { clientWidth: width, clientHeight: height } = canvas;
  const ratio = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const style = getComputedStyle(canvas);
  const token = (name) => style.getPropertyValue(name).trim();
  const primary = token("--primary");
  const size = Math.min(width, height) * 0.24;

  const project = ([x, y, z]) => {
    const rx = x * Math.cos(yaw) + z * Math.sin(yaw);
    const rz = z * Math.cos(yaw) - x * Math.sin(yaw);
    const ry = y * Math.cos(pitch) - rz * Math.sin(pitch);
    const depth = y * Math.sin(pitch) + rz * Math.cos(pitch);
    const scale = (size * 7) / (7 - depth);
    return { x: width / 2 + rx * scale, y: height * 0.46 - ry * scale, depth };
  };
  const path = (points) => {
    ctx.beginPath();
    points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
  };
  const paint = (
    points,
    { fill, fillAlpha = 1, stroke, strokeAlpha = 1, line = 1, open = false },
  ) => {
    path(points);
    if (!open) ctx.closePath();
    if (fill) {
      ctx.globalAlpha = fillAlpha;
      ctx.fillStyle = fill;
      ctx.fill();
    }
    if (stroke) {
      ctx.globalAlpha = strokeAlpha;
      ctx.strokeStyle = stroke;
      ctx.lineWidth = line;
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  };
  // A face points at the viewer when its projected outline has negative area.
  const faces = (vertices) => {
    const points = vertices.map(project);
    return FACES.map((indices, id) => {
      const corners = indices.map((i) => points[i]);
      const area = corners.reduce((sum, p, i) => {
        const next = corners[(i + 1) % 4];
        return sum + p.x * next.y - next.x * p.y;
      }, 0);
      return { id, corners, front: area < 0 };
    });
  };

  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  paint(FOOTPRINT.map(project), { fill: primary, fillAlpha: 0.04, stroke: token("--input") });

  const cube = faces(CUBE);
  cube
    .filter((f) => !f.front)
    .forEach((f) =>
      paint(f.corners, { fill: primary, fillAlpha: 0.035, stroke: primary, strokeAlpha: 0.28 }),
    );

  PINS.forEach((pin) =>
    paint(pin.map(project), { stroke: primary, strokeAlpha: 0.85, line: size * 0.028, open: true }),
  );
  faces(CHIP)
    .filter((f) => f.front)
    .forEach((f) =>
      paint(f.corners, {
        fill: token(f.id === 4 ? "--secondary" : "--card"),
        stroke: primary,
        strokeAlpha: 0.7,
        line: 1.5,
      }),
    );
  if (pitch > 0) paint(DIE_TOP.map(project), { fill: primary, fillAlpha: 0.9 });

  cube
    .filter((f) => f.front)
    .forEach((f) =>
      paint(f.corners, {
        fill: f.id === 4 ? token("--foreground") : primary,
        fillAlpha: f.id === 4 ? 0.045 : 0.07,
        stroke: primary,
        strokeAlpha: 0.9,
        line: 1.75,
      }),
    );

  CUBE.map(project).forEach((p) => {
    ctx.beginPath();
    ctx.arc(p.x, p.y, size * 0.028 * (1 + p.depth * 0.18), 0, Math.PI * 2);
    ctx.fillStyle = primary;
    ctx.fill();
  });
}

export default function HeroArt() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    let yaw = YAW;
    let pitch = PITCH;
    let frame = 0;
    let last = null;
    const render = () => draw(canvas, yaw, pitch);
    const stop = () => cancelAnimationFrame(frame);
    const turn = (dx, dy) => {
      stop();
      yaw += dx;
      pitch = Math.max(-0.2, Math.min(1.1, pitch + dy));
      render();
    };

    // One settling turn on load, then the cube stays still until the visitor moves it.
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const start = performance.now();
      const settle = (now) => {
        const t = Math.min(1, (now - start) / 1400);
        yaw = YAW - 1.3 * (1 - t) ** 3;
        render();
        if (t < 1) frame = requestAnimationFrame(settle);
      };
      frame = requestAnimationFrame(settle);
    }

    const down = (e) => {
      last = [e.clientX, e.clientY];
      canvas.setPointerCapture(e.pointerId);
    };
    const move = (e) => {
      if (!last) return;
      turn((e.clientX - last[0]) * 0.01, (e.clientY - last[1]) * 0.006);
      last = [e.clientX, e.clientY];
    };
    const up = () => {
      last = null;
    };
    const key = (e) => {
      const step = {
        ArrowLeft: [-0.15, 0],
        ArrowRight: [0.15, 0],
        ArrowUp: [0, -0.1],
        ArrowDown: [0, 0.1],
      }[e.key];
      if (!step) return;
      e.preventDefault();
      turn(...step);
    };

    const events = {
      pointerdown: down,
      pointermove: move,
      pointerup: up,
      pointercancel: up,
      keydown: key,
    };
    Object.entries(events).forEach(([name, handler]) => canvas.addEventListener(name, handler));
    const observer = new ResizeObserver(render);
    observer.observe(canvas);
    render();
    return () => {
      stop();
      observer.disconnect();
      Object.entries(events).forEach(([name, handler]) =>
        canvas.removeEventListener(name, handler),
      );
    };
  }, []);

  return (
    <figure className="hero-model">
      <canvas
        ref={ref}
        tabIndex={0}
        role="img"
        aria-label="3D model of a processor inside a glass cube. Drag or use the arrow keys to rotate it."
      />
      <figcaption>Drag to rotate</figcaption>
    </figure>
  );
}
