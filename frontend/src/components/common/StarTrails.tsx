import { useEffect, useRef } from "react";

interface Props {
  /** Celestial pole, as fractions of the canvas box. */
  poleX: number;
  poleY: number;
  /** Portrait-friendly pole for narrow screens; defaults to the wide values. */
  narrowPoleX?: number;
  narrowPoleY?: number;
}

interface Trail {
  radius: number;
  start: number;
  sweep: number;
  width: number;
  alpha: number;
  warm: boolean;
}

const EXPOSURE_MS = 3200;
const ROTATION_PER_MS = 0.0000045;
const FRAME_MS = 1000 / 30;
const SEGMENTS = 5;

/** Seeded so every visit photographs the same sky. */
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function createTrails(count: number): Trail[] {
  const random = createRandom(20261225);
  return Array.from({ length: count }, () => ({
    // Square root keeps the density even across the disc.
    radius: 0.05 + 0.95 * Math.sqrt(random()),
    start: random() * Math.PI * 2,
    sweep: 0.3 + random() * 0.75,
    width: random() < 0.12 ? 1.9 : 0.6 + random() * 0.7,
    alpha: 0.16 + 0.6 * random() ** 2,
    warm: random() < 0.13,
  }));
}

/**
 * Long-exposure star trails (星轨). Stars open as points and the exposure draws
 * them into arcs once; afterwards the sky turns almost imperceptibly.
 * Decorative only. Reduced motion gets the finished exposure as a still.
 * Colors come from the element's `color` / `outline-color`, set in theme.css.
 */
export default function StarTrails({ poleX, poleY, narrowPoleX = poleX, narrowPoleY = poleY }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, cx = 0, cy = 0, reach = 0;
    let trails: Trail[] = [];
    let cool = "", warm = "";
    let frame = 0, elapsed = 0, last = 0, onScreen = true;

    const draw = () => {
      const progress = motion.matches ? 1 : Math.min(1, elapsed / EXPOSURE_MS);
      const exposure = 1 - (1 - progress) ** 3;
      const turn = motion.matches ? 0 : elapsed * ROTATION_PER_MS;
      context.clearRect(0, 0, width, height);
      context.lineCap = "round";
      for (const trail of trails) {
        const radius = trail.radius * reach;
        const end = trail.start + turn + trail.sweep * exposure;
        const step = (trail.sweep * exposure) / SEGMENTS;
        context.strokeStyle = trail.warm ? warm : cool;
        context.lineWidth = trail.width;
        for (let index = 0; index < SEGMENTS; index++) {
          context.globalAlpha = trail.alpha * ((index + 1) / SEGMENTS);
          context.beginPath();
          context.arc(cx, cy, radius, end - step * (SEGMENTS - index), end - step * (SEGMENTS - index - 1) + 0.0008);
          context.stroke();
        }
      }
      context.globalAlpha = 1;
    };

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick);
      if (now - last < FRAME_MS) return;
      // A backgrounded tab must not jump the sky forward on return.
      elapsed += Math.min(now - last, 100);
      last = now;
      draw();
    };
    const run = () => {
      cancelAnimationFrame(frame);
      if (motion.matches || !onScreen) { draw(); return; }
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const readColors = () => {
      const style = getComputedStyle(canvas);
      cool = style.color;
      warm = style.outlineColor;
    };
    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      if (!width || !height) return;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      const narrow = width < 1024;
      cx = width * (narrow ? narrowPoleX : poleX);
      cy = height * (narrow ? narrowPoleY : poleY);
      reach = Math.hypot(Math.max(cx, width - cx), Math.max(cy, height - cy));
      trails = createTrails(Math.round(Math.min(460, Math.max(150, reach / 2.8))));
      draw();
    };

    readColors();
    resize();
    run();

    const sizes = new ResizeObserver(resize);
    sizes.observe(canvas);
    const visibility = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; run(); });
    visibility.observe(canvas);
    // Theme preset, dark mode and CMS color overrides all land on <html>.
    const theme = new MutationObserver(() => { readColors(); draw(); });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme", "style"] });
    motion.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      visibility.disconnect();
      theme.disconnect();
      motion.removeEventListener("change", run);
    };
  }, [poleX, poleY, narrowPoleX, narrowPoleY]);

  return <canvas ref={canvasRef} aria-hidden="true" className="star-trails" />;
}
