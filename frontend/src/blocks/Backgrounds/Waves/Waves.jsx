/**
 * ============================================================================
 * FILE: frontend/src/blocks/Backgrounds/Waves/Waves.jsx
 * ============================================================================
 * Interactive Perlin-noise wave field rendered on a 2D canvas, with "the scan".
 *
 * THE WAVES (unchanged behaviour)
 *  - A cached vertical gradient stroke, violet at the top, iris at the base.
 *  - A travelling shimmer: line brightness and weight rise and fall across
 *    the comb so the field breathes while idle.
 *  - A cursor halo: lines near the pointer brighten and thicken.
 *  - Device-pixel-ratio scaling, capped at 2x.
 *
 * THE SCAN
 * The headline promises "your resume the way a recruiter's software reads it",
 * so the background acts that out. A scanner bar sweeps down the field and, as
 * it passes, the waves straighten into ordered parallel lines — disorder read
 * into structure — then ripple slowly back to waves in its wake.
 *
 * Each point carries a `settle` value from 0 (free wave) to 1 (straight). It
 * rises quickly as the bar arrives and decays slowly after it leaves, and the
 * wave displacement is damped by it. The slow decay is what draws the wake.
 *
 *   scanMode "idle"    one eased sweep shortly after load, then one roughly
 *                      every 16 seconds: ambient, not insistent
 *   scanMode "active"  continuous, steady sweeps while an analysis is running,
 *                      so the field stays mostly "being read" behind the loader
 *   scanMode "off"     no scan; used while the report is on screen
 *
 * The mode lives in a ref, so changing it never restarts the simulation.
 *
 * Performance and accessibility:
 *  - `prefers-reduced-motion` paints one static frame and never scans.
 *  - The loop pauses while the tab is hidden.
 *  - The scan's highlight pass only re-strokes the rows inside the band.
 * ============================================================================
 */

import { useRef, useEffect } from "react";
import PropTypes from "prop-types";

/** Vector gradient helper for Perlin noise. */
class Grad {
  constructor(x, y, z) {
    this.x = x;
    this.y = y;
    this.z = z;
  }
  dot2(x, y) {
    return this.x * x + this.y * y;
  }
}

class Noise {
  constructor(seed = 0) {
    this.grad3 = [
      new Grad(1, 1, 0), new Grad(-1, 1, 0), new Grad(1, -1, 0),
      new Grad(-1, -1, 0), new Grad(1, 0, 1), new Grad(-1, 0, 1),
      new Grad(1, 0, -1), new Grad(-1, 0, -1), new Grad(0, 1, 1),
      new Grad(0, -1, 1), new Grad(0, 1, -1), new Grad(0, -1, -1),
    ];
    this.p = [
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
    this.perm = new Array(512);
    this.gradP = new Array(512);
    this.seed(seed);
  }
  seed(seed) {
    if (seed > 0 && seed < 1) seed *= 65536;
    seed = Math.floor(seed);
    if (seed < 256) seed |= seed << 8;
    for (let i = 0; i < 256; i++) {
      const v = i & 1 ? this.p[i] ^ (seed & 255) : this.p[i] ^ ((seed >> 8) & 255);
      this.perm[i] = this.perm[i + 256] = v;
      this.gradP[i] = this.gradP[i + 256] = this.grad3[v % 12];
    }
  }
  fade(t) {
    return t * t * t * (t * (t * 6 - 15) + 10);
  }
  lerp(a, b, t) {
    return (1 - t) * a + t * b;
  }
  perlin2(x, y) {
    let X = Math.floor(x);
    let Y = Math.floor(y);
    x -= X;
    y -= Y;
    X &= 255;
    Y &= 255;
    const n00 = this.gradP[X + this.perm[Y]].dot2(x, y);
    const n01 = this.gradP[X + this.perm[Y + 1]].dot2(x, y - 1);
    const n10 = this.gradP[X + 1 + this.perm[Y]].dot2(x - 1, y);
    const n11 = this.gradP[X + 1 + this.perm[Y + 1]].dot2(x - 1, y - 1);
    const u = this.fade(x);
    return this.lerp(this.lerp(n00, n10, u), this.lerp(n01, n11, u), this.fade(y));
  }
}

/** Tuning for the scan. Distances are CSS pixels, rates are per frame. */
const SCAN = {
  bandHalf: 70, // half-height of the lit band
  settleRadius: 115, // distance from the bar at which points begin to straighten
  settleStrength: 0.88, // 1 would be perfectly straight inside the band
  enterRate: 0.2, // how fast points straighten as the bar arrives
  exitRate: 0.016, // how slowly they relax afterwards: the wake
  firstSweepDelayMs: 450,
  idleSweepMs: 6800,
  idleRestMs: 9500,
  activeSweepMs: 2400,
};

const easeInOutSine = (p) => -(Math.cos(Math.PI * p) - 1) / 2;

export default function Waves({
  lineColor = "rgba(139, 92, 246, 0.62)",
  lineColorEnd = "rgba(91, 74, 224, 0.30)",
  backgroundColor = "transparent",
  waveSpeedX = 0.0125,
  waveSpeedY = 0.005,
  waveAmpX = 32,
  waveAmpY = 16,
  xGap = 12,
  yGap = 32,
  friction = 0.925,
  tension = 0.005,
  maxCursorMove = 100,
  /** Peak extra brightness applied to lines sitting under the pointer. */
  cursorGlow = 0.55,
  /** Half-width, in px, of the pointer's brightening halo. */
  glowRadius = 260,
  /** "idle" | "active" | "off" — see the file header. */
  scanMode = "idle",
  style = {},
  className = "",
}) {
  const containerRef = useRef(null);
  const canvasRef = useRef(null);
  const ctxRef = useRef(null);
  const gradientRef = useRef(null);
  const boundingRef = useRef({ width: 0, height: 0, left: 0, top: 0 });
  const noiseRef = useRef(new Noise(Math.random()));
  const linesRef = useRef([]);
  const mouseRef = useRef({
    x: -9999, y: -9999, lx: 0, ly: 0, sx: -9999, sy: -9999,
    v: 0, vs: 0, a: 0, set: false,
  });
  const scanModeRef = useRef(scanMode);
  const scanT0Ref = useRef(0);

  // Declared before the main effect so the clock is set before the loop's
  // first frame. A mode change restarts the sweep from the top of the page
  // without touching the simulation.
  useEffect(() => {
    scanModeRef.current = scanMode;
    const now = performance.now();
    scanT0Ref.current = scanMode === "active" ? now : now + SCAN.firstSweepDelayMs;
  }, [scanMode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;
    ctxRef.current = ctx;

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---- sizing -------------------------------------------------------- */
    function setSize() {
      const rect = container.getBoundingClientRect();
      boundingRef.current = rect;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const g = ctx.createLinearGradient(0, 0, 0, rect.height);
      g.addColorStop(0, "rgba(139, 92, 246, 0)");
      g.addColorStop(0.18, lineColor);
      g.addColorStop(0.62, lineColorEnd);
      g.addColorStop(1, "rgba(91, 74, 224, 0)");
      gradientRef.current = g;
    }

    function setLines() {
      const { width, height } = boundingRef.current;
      linesRef.current = [];
      const oWidth = width + 200;
      const oHeight = height + 30;
      const totalLines = Math.ceil(oWidth / xGap);
      const totalPoints = Math.ceil(oHeight / yGap);
      const xStart = (width - xGap * totalLines) / 2;
      const yStart = (height - yGap * totalPoints) / 2;
      for (let i = 0; i <= totalLines; i++) {
        const pts = [];
        for (let j = 0; j <= totalPoints; j++) {
          pts.push({
            x: xStart + xGap * i,
            y: yStart + yGap * j,
            wave: { x: 0, y: 0 },
            cursor: { x: 0, y: 0, vx: 0, vy: 0 },
            settle: 0,
          });
        }
        linesRef.current.push(pts);
      }
    }

    /* ---- scan clock ---------------------------------------------------- */
    /** Where the scan bar is at `now`, or null when it is resting or off. */
    function scanYAt(now) {
      const mode = scanModeRef.current;
      if (mode === "off" || reduceMotion) return null;

      const elapsed = now - scanT0Ref.current;
      if (elapsed < 0) return null;

      const from = -SCAN.bandHalf;
      const to = boundingRef.current.height + SCAN.bandHalf;

      if (mode === "active") {
        // Linear: a steady, machine-like pass while the analysis runs.
        const p = (elapsed % SCAN.activeSweepMs) / SCAN.activeSweepMs;
        return from + (to - from) * p;
      }

      const period = SCAN.idleSweepMs + SCAN.idleRestMs;
      const e = elapsed % period;
      if (e > SCAN.idleSweepMs) return null;
      return from + (to - from) * easeInOutSine(e / SCAN.idleSweepMs);
    }

    /* ---- simulation ---------------------------------------------------- */
    function movePoints(time, scanY) {
      const lines = linesRef.current;
      const mouse = mouseRef.current;
      const noise = noiseRef.current;

      lines.forEach((pts) => {
        pts.forEach((p) => {
          const move =
            noise.perlin2(
              (p.x + time * waveSpeedX) * 0.002,
              (p.y + time * waveSpeedY) * 0.0015
            ) * 12;

          // How "read" this point is. Fast in, slow out: the slow decay
          // behind the bar is the wake of straightened lines.
          let target = 0;
          if (scanY !== null) {
            const d = Math.abs(p.y - scanY);
            if (d < SCAN.settleRadius) {
              const u = 1 - d / SCAN.settleRadius;
              target = u * u * (3 - 2 * u);
            }
          }
          p.settle += (target - p.settle) * (target > p.settle ? SCAN.enterRate : SCAN.exitRate);
          const damp = 1 - p.settle * SCAN.settleStrength;

          p.wave.x = Math.cos(move) * waveAmpX * damp;
          p.wave.y = Math.sin(move) * waveAmpY * damp;

          const dx = p.x - mouse.sx;
          const dy = p.y - mouse.sy;
          const dist = Math.hypot(dx, dy);
          const l = Math.max(175, mouse.vs);
          if (dist < l) {
            const s = 1 - dist / l;
            const f = Math.cos(dist * 0.001) * s;
            p.cursor.vx += Math.cos(mouse.a) * f * l * mouse.vs * 0.00065;
            p.cursor.vy += Math.sin(mouse.a) * f * l * mouse.vs * 0.00065;
          }

          p.cursor.vx += (0 - p.cursor.x) * tension;
          p.cursor.vy += (0 - p.cursor.y) * tension;
          p.cursor.vx *= friction;
          p.cursor.vy *= friction;
          p.cursor.x += p.cursor.vx * 2;
          p.cursor.y += p.cursor.vy * 2;

          p.cursor.x = Math.min(maxCursorMove, Math.max(-maxCursorMove, p.cursor.x));
          p.cursor.y = Math.min(maxCursorMove, Math.max(-maxCursorMove, p.cursor.y));
        });
      });
    }

    function moved(point, withCursor = true) {
      const x = point.x + point.wave.x + (withCursor ? point.cursor.x : 0);
      const y = point.y + point.wave.y + (withCursor ? point.cursor.y : 0);
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    }

    /* ---- paint --------------------------------------------------------- */
    function drawLines(time, scanY) {
      const { width, height } = boundingRef.current;
      const mouse = mouseRef.current;

      ctx.clearRect(0, 0, width, height);
      ctx.strokeStyle = gradientRef.current || lineColor;
      ctx.lineCap = "round";

      const lines = linesRef.current;
      const pointerActive = mouse.sx > -9000;

      for (let i = 0; i < lines.length; i++) {
        const points = lines[i];
        if (points.length < 2) continue;

        const phase = i * 0.075 - time * 0.00028;
        const breath = 0.5 + 0.5 * Math.sin(phase);
        let alpha = 0.46 + 0.54 * breath;
        let weight = 0.8 + 0.55 * breath;

        if (pointerActive && cursorGlow > 0) {
          const lineX = points[0].x;
          const prox = 1 - Math.min(1, Math.abs(lineX - mouse.sx) / glowRadius);
          if (prox > 0) {
            const eased = prox * prox;
            alpha += cursorGlow * eased;
            weight += 0.65 * eased;
          }
        }

        ctx.globalAlpha = Math.min(1, alpha);
        ctx.lineWidth = weight;

        ctx.beginPath();
        const p0 = moved(points[0], true);
        ctx.moveTo(p0.x, p0.y);
        for (let j = 0; j < points.length - 1; j++) {
          const p1 = moved(points[j], true);
          const p2 = moved(points[j + 1], true);
          ctx.quadraticCurveTo(p1.x, p1.y, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
        }
        ctx.stroke();
      }

      ctx.globalAlpha = 1;
      if (scanY !== null) drawScan(scanY);
    }

    /**
     * The bar itself: a soft wash of light, the rows it is passing over
     * re-stroked bright, and a hairline rule faded at the page edges. The
     * re-stroke follows the exact same curve construction as the main pass,
     * so the bright segments sit precisely on the lines beneath them.
     */
    function drawScan(scanY) {
      const { width } = boundingRef.current;
      const h = SCAN.bandHalf;
      const lines = linesRef.current;
      if (!lines.length) return;

      // 1. wash
      const washTop = scanY - h * 1.8;
      const wash = ctx.createLinearGradient(0, washTop, 0, scanY + h * 1.8);
      wash.addColorStop(0, "rgba(139, 92, 246, 0)");
      wash.addColorStop(0.5, "rgba(139, 92, 246, 0.08)");
      wash.addColorStop(1, "rgba(139, 92, 246, 0)");
      ctx.fillStyle = wash;
      ctx.fillRect(0, washTop, width, h * 3.6);

      // 2. lit rows. All lines share the same row spacing, so the index range
      //    inside the band is computed once from the first line.
      const margin = waveAmpY + yGap;
      const rows = lines[0];
      let j0 = 0;
      while (j0 < rows.length && rows[j0].y < scanY - h - margin) j0++;
      let j1 = j0;
      while (j1 < rows.length - 1 && rows[j1].y < scanY + h + margin) j1++;
      if (j1 - j0 < 1) return;

      const lit = ctx.createLinearGradient(0, scanY - h, 0, scanY + h);
      lit.addColorStop(0, "rgba(222, 212, 255, 0)");
      lit.addColorStop(0.5, "rgba(234, 226, 255, 0.95)");
      lit.addColorStop(1, "rgba(222, 212, 255, 0)");
      ctx.strokeStyle = lit;
      ctx.lineWidth = 1.2;

      for (let i = 0; i < lines.length; i++) {
        const points = lines[i];
        ctx.beginPath();
        let prevMid = null;
        for (let j = Math.max(0, j0 - 1); j < j1 && j < points.length - 1; j++) {
          const cur = moved(points[j], true);
          const next = moved(points[j + 1], true);
          const mid = { x: (cur.x + next.x) / 2, y: (cur.y + next.y) / 2 };
          if (prevMid === null) ctx.moveTo(mid.x, mid.y);
          else ctx.quadraticCurveTo(cur.x, cur.y, mid.x, mid.y);
          prevMid = mid;
        }
        if (prevMid) ctx.stroke();
      }

      // 3. rule
      const rule = ctx.createLinearGradient(0, 0, width, 0);
      rule.addColorStop(0, "rgba(234, 226, 255, 0)");
      rule.addColorStop(0.2, "rgba(234, 226, 255, 0.3)");
      rule.addColorStop(0.8, "rgba(234, 226, 255, 0.3)");
      rule.addColorStop(1, "rgba(234, 226, 255, 0)");
      ctx.fillStyle = rule;
      ctx.fillRect(0, Math.round(scanY), width, 1);
    }

    /* ---- loop ---------------------------------------------------------- */
    let animId = null;
    let running = false;

    function tick(t) {
      const mouse = mouseRef.current;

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

      const scanY = scanYAt(t);
      movePoints(t, scanY);
      drawLines(t, scanY);
      animId = requestAnimationFrame(tick);
    }

    function start() {
      if (running || reduceMotion) return;
      running = true;
      animId = requestAnimationFrame(tick);
    }

    function stop() {
      running = false;
      if (animId) cancelAnimationFrame(animId);
      animId = null;
    }

    function paintStatic() {
      movePoints(0, null);
      drawLines(0, null);
    }

    /* ---- events -------------------------------------------------------- */
    let resizeId = null;
    function onResize() {
      if (resizeId) cancelAnimationFrame(resizeId);
      resizeId = requestAnimationFrame(() => {
        setSize();
        setLines();
        if (!running) paintStatic();
      });
    }

    // The container is position:fixed, so pointer coordinates are already in
    // viewport space; no scroll offset is added.
    function updateMouse(clientX, clientY) {
      const mouse = mouseRef.current;
      const b = boundingRef.current;
      mouse.x = clientX - b.left;
      mouse.y = clientY - b.top;
      if (!mouse.set) {
        mouse.sx = mouse.x;
        mouse.sy = mouse.y;
        mouse.lx = mouse.x;
        mouse.ly = mouse.y;
        mouse.set = true;
      }
    }

    function onMouseMove(e) {
      updateMouse(e.clientX, e.clientY);
    }
    function onTouchMove(e) {
      const touch = e.touches && e.touches[0];
      if (touch) updateMouse(touch.clientX, touch.clientY);
    }
    function onMouseLeave() {
      const mouse = mouseRef.current;
      mouse.x = -9999;
      mouse.y = -9999;
    }
    function onVisibility() {
      if (document.hidden) stop();
      else start();
    }

    setSize();
    setLines();

    if (reduceMotion) paintStatic();
    else start();

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      if (resizeId) cancelAnimationFrame(resizeId);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("touchmove", onTouchMove);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [
    lineColor, lineColorEnd, backgroundColor, waveSpeedX, waveSpeedY,
    waveAmpX, waveAmpY, friction, tension, maxCursorMove, xGap, yGap,
    cursorGlow, glowRadius,
  ]);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{ backgroundColor, ...style }}
      className={`absolute top-0 left-0 w-full h-full overflow-hidden ${className}`}
    >
      <canvas ref={canvasRef} className="block w-full h-full" />
    </div>
  );
}

Waves.propTypes = {
  lineColor: PropTypes.string,
  lineColorEnd: PropTypes.string,
  backgroundColor: PropTypes.string,
  waveSpeedX: PropTypes.number,
  waveSpeedY: PropTypes.number,
  waveAmpX: PropTypes.number,
  waveAmpY: PropTypes.number,
  xGap: PropTypes.number,
  yGap: PropTypes.number,
  friction: PropTypes.number,
  tension: PropTypes.number,
  maxCursorMove: PropTypes.number,
  cursorGlow: PropTypes.number,
  glowRadius: PropTypes.number,
  scanMode: PropTypes.oneOf(["idle", "active", "off"]),
  style: PropTypes.object,
  className: PropTypes.string,
};
