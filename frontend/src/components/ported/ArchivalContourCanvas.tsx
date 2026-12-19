import React, { useEffect, useRef } from 'react';

export interface ArchivalContourCanvasProps {
  /** Additional class names for the outer container */
  className?: string;
  /** Inline styles for the outer container */
  style?: React.CSSProperties;
  /** Deterministic seed for the 2D Perlin noise field (defaults to 42 for archival consistency) */
  seed?: number;
  /** CSS custom property from THEME.css to resolve for contour hairlines */
  lineColorToken?: string;
  /** Optional explicit color override (hex/rgb/hsl) */
  lineColor?: string;
  /** Opacity multiplier for low-contrast recessed hairlines (0..1) */
  lineOpacity?: number;
  /** Stroke width in CSS pixels */
  lineWidth?: number;
  /** Horizontal Perlin time drift speed */
  waveSpeedX?: number;
  /** Vertical Perlin time drift speed */
  waveSpeedY?: number;
  /** Horizontal wave displacement amplitude in CSS pixels */
  waveAmpX?: number;
  /** Vertical wave displacement amplitude in CSS pixels */
  waveAmpY?: number;
  /** Spring damping friction for pointer displacement */
  friction?: number;
  /** Spring tension for pointer return */
  tension?: number;
  /** Maximum cursor-induced displacement in CSS pixels */
  maxCursorMove?: number;
  /** Horizontal spacing between contour columns in CSS pixels */
  xGap?: number;
  /** Vertical spacing between points along each contour line in CSS pixels */
  yGap?: number;
  /** Whether the contour field subtly responds to pointer/touch movement */
  interactive?: boolean;
  /** Optional override for prefers-reduced-motion */
  reducedMotion?: boolean;
  /** Maximum devicePixelRatio cap for canvas backing store */
  maxDpr?: number;
  /** Composable intensity multiplier (e.g., driven by parent fusion state) */
  intensity?: number;
  /** Optional external scroll progress ref (0..1) for multi-component fusion */
  scrollProgressRef?: React.RefObject<number>;
  /** Optional foreground content rendered above the recessed canvas plane */
  children?: React.ReactNode;
}

interface Grad {
  x: number;
  y: number;
  z: number;
}

interface ContourPoint {
  x: number;
  y: number;
  wave: { x: number; y: number };
  cursor: { x: number; y: number; vx: number; vy: number };
}

interface RgbColor {
  r: number;
  g: number;
  b: number;
}

const PERM_TABLE = [
  151, 160, 137, 91, 90, 15, 131, 13, 201, 95, 96, 53, 194, 233, 7, 225,
  140, 36, 103, 30, 69, 142, 8, 99, 37, 240, 21, 10, 23, 190, 6, 148, 247,
  120, 234, 75, 0, 26, 197, 62, 94, 252, 219, 203, 117, 35, 11, 32, 57, 177,
  33, 88, 237, 149, 56, 87, 174, 20, 125, 136, 171, 168, 68, 175, 74, 165,
  71, 134, 139, 48, 27, 166, 77, 146, 158, 231, 83, 111, 229, 122, 60, 211,
  133, 230, 220, 105, 92, 41, 55, 46, 245, 40, 244, 102, 143, 54, 65, 25,
  63, 161, 1, 216, 80, 73, 209, 76, 132, 187, 208, 89, 18, 169, 200, 196,
  135, 130, 116, 188, 159, 86, 164, 100, 109, 198, 173, 186, 3, 64, 52, 217,
  226, 250, 124, 123, 5, 202, 38, 147, 118, 126, 255, 82, 85, 212, 207, 206,
  59, 227, 47, 16, 58, 17, 182, 189, 28, 42, 223, 183, 170, 213, 119, 248,
  152, 2, 44, 154, 163, 70, 221, 153, 101, 155, 167, 43, 172, 9, 129, 22,
  39, 253, 19, 98, 108, 110, 79, 113, 224, 232, 178, 185, 112, 104, 218,
  246, 97, 228, 251, 34, 242, 193, 238, 210, 144, 12, 191, 179, 162, 241,
  81, 51, 145, 235, 249, 14, 239, 107, 49, 192, 214, 31, 181, 199, 106, 157,
  184, 84, 204, 176, 115, 121, 50, 45, 127, 4, 150, 254, 138, 236, 205, 93,
  222, 114, 67, 29, 24, 72, 243, 141, 128, 195, 78, 66, 215, 61, 156, 180,
];

const GRAD3: Grad[] = [
  { x: 1, y: 1, z: 0 },
  { x: -1, y: 1, z: 0 },
  { x: 1, y: -1, z: 0 },
  { x: -1, y: -1, z: 0 },
  { x: 1, y: 0, z: 1 },
  { x: -1, y: 0, z: 1 },
  { x: 1, y: 0, z: -1 },
  { x: -1, y: 0, z: -1 },
  { x: 0, y: 1, z: 1 },
  { x: 0, y: -1, z: 1 },
  { x: 0, y: 1, z: -1 },
  { x: 0, y: -1, z: -1 },
];

class PerlinNoise2D {
  private perm: number[] = new Array(512);
  private gradP: Grad[] = new Array(512);

  constructor(seed = 0) {
    this.seed(seed);
  }

  seed(rawSeed: number): void {
    let s = rawSeed;
    if (s > 0 && s < 1) s *= 65536;
    s = Math.floor(s);
    if (s < 256) s |= s << 8;
    for (let i = 0; i < 256; i++) {
      const v = i & 1 ? PERM_TABLE[i] ^ (s & 255) : PERM_TABLE[i] ^ ((s >> 8) & 255);
      this.perm[i] = this.perm[i + 256] = v;
      this.gradP[i] = this.gradP[i + 256] = GRAD3[v % 12];
    }
  }

  private fade(t: number): number {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }

  private lerp(a: number, b: number, t: number): number {
    return (1 - t) * a + t * b;
  }

  perlin2(x: number, y: number): number {
    let X = Math.floor(x);
    let Y = Math.floor(y);
    const fx = x - X;
    const fy = y - Y;
    X &= 255;
    Y &= 255;

    const g00 = this.gradP[X + this.perm[Y]];
    const g01 = this.gradP[X + this.perm[Y + 1]];
    const g10 = this.gradP[X + 1 + this.perm[Y]];
    const g11 = this.gradP[X + 1 + this.perm[Y + 1]];

    const n00 = g00.x * fx + g00.y * fy;
    const n01 = g01.x * fx + g01.y * (fy - 1);
    const n10 = g10.x * (fx - 1) + g10.y * fy;
    const n11 = g11.x * (fx - 1) + g11.y * (fy - 1);

    const u = this.fade(fx);
    return this.lerp(
      this.lerp(n00, n10, u),
      this.lerp(n01, n11, u),
      this.fade(fy),
    );
  }
}

/**
 * Resolves a CSS custom property or color string to numeric RGB values for Canvas 2D rendering.
 * Falls back to THEME.css `--color-secondary` (#6B6B49) if resolution fails.
 */
function resolveThemeRgb(
  element: HTMLElement | null,
  tokenName: string,
  explicitColor?: string,
): RgbColor {
  const fallback: RgbColor = { r: 107, g: 107, b: 73 }; // #6B6B49 (--color-secondary)
  if (typeof window === 'undefined') return fallback;

  let raw = explicitColor?.trim() || '';
  if (!raw) {
    const target = element ?? document.documentElement;
    raw = getComputedStyle(target).getPropertyValue(tokenName).trim();
    if (!raw && element) {
      raw = getComputedStyle(document.documentElement).getPropertyValue(tokenName).trim();
    }
  }
  if (!raw) return fallback;

  // Fast-path #rrggbb or #rgb
  const hexMatch = raw.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (hexMatch) {
    const hex = hexMatch[1];
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
      };
    }
    return {
      r: parseInt(hex.slice(0, 2), 16),
      g: parseInt(hex.slice(2, 4), 16),
      b: parseInt(hex.slice(4, 6), 16),
    };
  }

  // Fallback parser via 1x1 offscreen canvas context (normalizes rgb/hsl/oklch)
  const probeCanvas = document.createElement('canvas');
  probeCanvas.width = 1;
  probeCanvas.height = 1;
  const probeCtx = probeCanvas.getContext('2d');
  if (!probeCtx) return fallback;

  probeCtx.fillStyle = raw;
  probeCtx.fillRect(0, 0, 1, 1);
  const data = probeCtx.getImageData(0, 0, 1, 1).data;
  return { r: data[0], g: data[1], b: data[2] };
}

/**
 * ArchivalContourCanvas
 *
 * Ported from `animmaster-background-animations-5` (FlowingContourLines).
 * Renders low-contrast Canvas 2D Perlin topographic contour hairlines recessed
 * on the background plane (`r-contour-ambient`) behind the Chronicle Ledger.
 */
export const ArchivalContourCanvas: React.FC<ArchivalContourCanvasProps> = ({
  className = '',
  style,
  seed = 42,
  lineColorToken = '--color-secondary',
  lineColor,
  lineOpacity = 0.18,
  lineWidth = 1,
  waveSpeedX = 0.0125,
  waveSpeedY = 0.01,
  waveAmpX = 40,
  waveAmpY = 20,
  friction = 0.9,
  tension = 0.01,
  maxCursorMove = 120,
  xGap = 14,
  yGap = 34,
  interactive = true,
  reducedMotion,
  maxDpr = 2,
  intensity = 1,
  scrollProgressRef,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReducedMotion = reducedMotion ?? mq.matches;

    const noise = new PerlinNoise2D(seed);
    let lines: ContourPoint[][] = [];
    let bounding = { width: 0, height: 0, left: 0, top: 0 };
    let dpr = 1;
    let rafId: number | null = null;
    let isDisposed = false;

    const resolvedRgb = resolveThemeRgb(container, lineColorToken, lineColor);
    const clampedOpacity = Math.min(1, Math.max(0, lineOpacity));
    const strokeStyle = `rgba(${resolvedRgb.r}, ${resolvedRgb.g}, ${resolvedRgb.b}, ${clampedOpacity})`;

    const mouse = {
      x: -10,
      y: 0,
      lx: 0,
      ly: 0,
      sx: 0,
      sy: 0,
      v: 0,
      vs: 0,
      a: 0,
      set: false,
    };

    const setSize = () => {
      const rect = container.getBoundingClientRect();
      bounding = {
        width: rect.width,
        height: rect.height,
        left: rect.left,
        top: rect.top,
      };
      dpr = Math.min(window.devicePixelRatio || 1, Math.max(1, maxDpr));
      const cssW = Math.max(1, Math.floor(bounding.width));
      const cssH = Math.max(1, Math.floor(bounding.height));
      canvas.width = Math.max(1, Math.floor(cssW * dpr));
      canvas.height = Math.max(1, Math.floor(cssH * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const setLines = () => {
      const { width, height } = bounding;
      lines = [];
      if (width <= 0 || height <= 0) return;

      // Adapt spacing slightly on narrow mobile viewports to keep frame budget light
      const effectiveXGap = width < 640 ? Math.max(xGap, 18) : xGap;
      const effectiveYGap = width < 640 ? Math.max(yGap, 38) : yGap;

      const oWidth = width + 200;
      const oHeight = height + 30;
      const totalLines = Math.ceil(oWidth / effectiveXGap);
      const totalPoints = Math.ceil(oHeight / effectiveYGap);
      const xStart = (width - effectiveXGap * totalLines) / 2;
      const yStart = (height - effectiveYGap * totalPoints) / 2;

      for (let i = 0; i <= totalLines; i++) {
        const pts: ContourPoint[] = [];
        for (let j = 0; j <= totalPoints; j++) {
          pts.push({
            x: xStart + effectiveXGap * i,
            y: yStart + effectiveYGap * j,
            wave: { x: 0, y: 0 },
            cursor: { x: 0, y: 0, vx: 0, vy: 0 },
          });
        }
        lines.push(pts);
      }
    };

    const movePoints = (time: number, staticOnly: boolean) => {
      const scrollPhase = (scrollProgressRef?.current ?? 0) * 180;
      const effAmpX = waveAmpX * intensity;
      const effAmpY = waveAmpY * intensity;

      for (let li = 0; li < lines.length; li++) {
        const pts = lines[li];
        for (let pi = 0; pi < pts.length; pi++) {
          const p = pts[pi];
          const move =
            noise.perlin2(
              (p.x + time * waveSpeedX + scrollPhase) * 2e-3,
              (p.y + time * waveSpeedY) * 15e-4,
            ) * 12;

          p.wave.x = Math.cos(move) * effAmpX;
          p.wave.y = Math.sin(move) * effAmpY;

          if (staticOnly || !interactive) {
            p.cursor.x = 0;
            p.cursor.y = 0;
            p.cursor.vx = 0;
            p.cursor.vy = 0;
            continue;
          }

          const dx = p.x - mouse.sx;
          const dy = p.y - mouse.sy;
          const dist = Math.hypot(dx, dy);
          const l = Math.max(175, mouse.vs);
          if (dist < l) {
            const s = 1 - dist / l;
            const f = Math.cos(dist * 1e-3) * s;
            p.cursor.vx += Math.cos(mouse.a) * f * l * mouse.vs * 65e-5 * intensity;
            p.cursor.vy += Math.sin(mouse.a) * f * l * mouse.vs * 65e-5 * intensity;
          }

          p.cursor.vx += (0 - p.cursor.x) * tension;
          p.cursor.vy += (0 - p.cursor.y) * tension;
          p.cursor.vx *= friction;
          p.cursor.vy *= friction;
          p.cursor.x += p.cursor.vx * 2;
          p.cursor.y += p.cursor.vy * 2;
          p.cursor.x = Math.min(maxCursorMove, Math.max(-maxCursorMove, p.cursor.x));
          p.cursor.y = Math.min(maxCursorMove, Math.max(-maxCursorMove, p.cursor.y));
        }
      }
    };

    const moved = (point: ContourPoint, withCursor = true) => {
      const x = point.x + point.wave.x + (withCursor ? point.cursor.x : 0);
      const y = point.y + point.wave.y + (withCursor ? point.cursor.y : 0);
      return {
        x: Math.round(x * 10) / 10,
        y: Math.round(y * 10) / 10,
      };
    };

    const drawLines = () => {
      ctx.clearRect(0, 0, bounding.width, bounding.height);
      if (lines.length === 0) return;

      ctx.beginPath();
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;

      for (let li = 0; li < lines.length; li++) {
        const points = lines[li];
        if (points.length === 0) continue;
        let p1 = moved(points[0], false);
        ctx.moveTo(p1.x, p1.y);
        for (let idx = 0; idx < points.length; idx++) {
          const isLast = idx === points.length - 1;
          p1 = moved(points[idx], !isLast);
          const nextPoint = points[idx + 1] || points[points.length - 1];
          const p2 = moved(nextPoint, !isLast);
          ctx.lineTo(p1.x, p1.y);
          if (isLast) ctx.moveTo(p2.x, p2.y);
        }
      }
      ctx.stroke();
    };

    const updateMouse = (clientX: number, clientY: number) => {
      const rect = container.getBoundingClientRect();
      bounding.left = rect.left;
      bounding.top = rect.top;
      mouse.x = clientX - rect.left;
      mouse.y = clientY - rect.top;
      if (!mouse.set) {
        mouse.sx = mouse.x;
        mouse.sy = mouse.y;
        mouse.lx = mouse.x;
        mouse.ly = mouse.y;
        mouse.set = true;
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!interactive || isReducedMotion) return;
      updateMouse(e.clientX, e.clientY);
    };

    const onTouchMove = (e: TouchEvent) => {
      if (!interactive || isReducedMotion) return;
      if (!e.touches || e.touches.length === 0) return;
      const t = e.touches[0];
      updateMouse(t.clientX, t.clientY);
    };

    const renderStaticFrame = () => {
      movePoints(0, true);
      drawLines();
    };

    const tick = (t: number) => {
      if (isDisposed || isReducedMotion) return;

      if (!document.hidden) {
        if (interactive) {
          mouse.sx += (mouse.x - mouse.sx) * 0.1;
          mouse.sy += (mouse.y - mouse.sy) * 0.1;
          const dx = mouse.x - mouse.lx;
          const dy = mouse.y - mouse.ly;
          const d = Math.hypot(dx, dy);
          mouse.v = d;
          mouse.vs += (d - mouse.vs) * 0.1;
          mouse.vs = Math.min(100, mouse.vs);
          mouse.lx = mouse.x;
          mouse.ly = mouse.y;
          mouse.a = Math.atan2(dy, dx);
        }
        movePoints(t, false);
        drawLines();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (isReducedMotion) {
        renderStaticFrame();
      } else {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      isReducedMotion = reducedMotion ?? e.matches;
      startLoop();
    };

    setSize();
    setLines();
    startLoop();

    const ro = new ResizeObserver(() => {
      const rect = container.getBoundingClientRect();
      if (
        Math.abs(Math.round(rect.width) - Math.round(bounding.width)) < 2 &&
        Math.abs(Math.round(rect.height) - Math.round(bounding.height)) < 2
      ) {
        return;
      }
      setSize();
      setLines();
      if (isReducedMotion) {
        renderStaticFrame();
      } else {
        movePoints(performance.now(), false);
        drawLines();
      }
    });
    ro.observe(container);

    if (interactive) {
      window.addEventListener('mousemove', onMouseMove, { passive: true });
      window.addEventListener('touchmove', onTouchMove, { passive: true });
    }
    mq.addEventListener('change', onMotionChange);

    return () => {
      isDisposed = true;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      ro.disconnect();
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('touchmove', onTouchMove);
      mq.removeEventListener('change', onMotionChange);
    };
  }, [
    seed,
    lineColorToken,
    lineColor,
    lineOpacity,
    lineWidth,
    waveSpeedX,
    waveSpeedY,
    waveAmpX,
    waveAmpY,
    friction,
    tension,
    maxCursorMove,
    xGap,
    yGap,
    interactive,
    reducedMotion,
    maxDpr,
    intensity,
    scrollProgressRef,
  ]);

  return (
    <div
      ref={containerRef}
      className={`relative overflow-hidden ${className}`.trim()}
      style={style}
      data-component-id="animmaster-background-animations-5"
      data-z-depth="background"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 block h-full w-full select-none"
      />
      {children ? <div className="relative z-10 h-full w-full">{children}</div> : null}
    </div>
  );
};

export default ArchivalContourCanvas;
