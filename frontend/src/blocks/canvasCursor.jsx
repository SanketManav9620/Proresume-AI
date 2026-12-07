/**
 * ============================================================================
 * FILE: frontend/src/blocks/canvasCursor.jsx
 * ============================================================================
 * `useCanvasCursor` — a spring-physics ribbon that trails the pointer.
 *
 * Rewritten from the original so the effect belongs to this brand rather than
 * announcing itself:
 *
 *  - The hue oscillates inside a narrow violet-to-indigo band (262deg - 282deg)
 *    instead of cycling the entire rainbow, which previously clashed with the
 *    purple palette and read as a stock demo effect.
 *  - It no longer mounts at all for touch-only devices (nothing to trail) or
 *    for `prefers-reduced-motion`.
 *
 * Defects fixed from the previous implementation:
 *  - The `blur` handler set `running = true`, so the loop never actually paused
 *    off-screen; it now stops and resumes on focus.
 *  - `focus`/`blur` cleanup passed fresh arrow functions to `removeEventListener`,
 *    so the originals were never detached; handlers are now named references.
 *  - `update()` assigned to an undeclared `e`, leaking an implicit global.
 *  - The canvas ignored device pixel ratio, rendering a soft, doubled line.
 * ============================================================================
 */

import { useEffect } from "react";

const CONFIG = {
  friction: 0.5,
  trails: 8,
  size: 24,
  dampening: 0.25,
  tension: 0.98,
  /** Centre of the hue band, in degrees. 272 sits between violet and indigo. */
  hueCenter: 272,
  /** How far the hue is allowed to drift either side of centre. */
  hueSpread: 10,
  saturation: 72,
  lightness: 62,
  alpha: 0.13,
};

const useCanvasCursor = () => {
  useEffect(() => {
    const canvas = document.getElementById("canvas");
    if (!canvas) return undefined;

    // A pointer trail has no meaning without a hovering pointer, and it is
    // exactly the kind of ambient motion reduced-motion users opt out of.
    const prefersReducedMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const hasFinePointer =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(hover: hover) and (pointer: fine)").matches;

    if (prefersReducedMotion || !hasFinePointer) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    let lines = [];
    let running = true;
    let animId = null;
    let phase = Math.random() * Math.PI * 2;
    let started = false;

    /** A single node in the spring chain. */
    function Node() {
      this.x = pos.x;
      this.y = pos.y;
      this.vx = 0;
      this.vy = 0;
    }

    /** A chain of nodes that follows the pointer with tension and momentum. */
    function Line(spring) {
      this.spring = spring + 0.1 * Math.random() - 0.02;
      this.friction = CONFIG.friction + 0.01 * Math.random() - 0.002;
      this.nodes = [];
      for (let i = 0; i < CONFIG.size; i++) this.nodes.push(new Node());
    }

    Line.prototype.update = function update() {
      let spring = this.spring;
      let node = this.nodes[0];
      node.vx += (pos.x - node.x) * spring;
      node.vy += (pos.y - node.y) * spring;

      for (let i = 0, len = this.nodes.length; i < len; i++) {
        node = this.nodes[i];
        if (i > 0) {
          const prev = this.nodes[i - 1];
          node.vx += (prev.x - node.x) * spring;
          node.vy += (prev.y - node.y) * spring;
          node.vx += prev.vx * CONFIG.dampening;
          node.vy += prev.vy * CONFIG.dampening;
        }
        node.vx *= this.friction;
        node.vy *= this.friction;
        node.x += node.vx;
        node.y += node.vy;
        spring *= CONFIG.tension;
      }
    };

    Line.prototype.draw = function draw() {
      const nodes = this.nodes;
      if (nodes.length < 3) return;

      let x = nodes[0].x;
      let y = nodes[0].y;

      ctx.beginPath();
      ctx.moveTo(x, y);

      let i = 1;
      for (const last = nodes.length - 2; i < last; i++) {
        const a = nodes[i];
        const b = nodes[i + 1];
        x = 0.5 * (a.x + b.x);
        y = 0.5 * (a.y + b.y);
        ctx.quadraticCurveTo(a.x, a.y, x, y);
      }

      const a = nodes[i];
      const b = nodes[i + 1];
      ctx.quadraticCurveTo(a.x, a.y, b.x, b.y);
      ctx.stroke();
      ctx.closePath();
    };

    function resetLines() {
      lines = [];
      for (let i = 0; i < CONFIG.trails; i++) {
        lines.push(new Line(0.4 + (i / CONFIG.trails) * 0.025));
      }
    }

    function render() {
      if (!running) return;

      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      ctx.globalCompositeOperation = "lighter";

      // Narrow violet band rather than a full rainbow sweep.
      phase += 0.0015;
      const hue = Math.round(CONFIG.hueCenter + Math.sin(phase) * CONFIG.hueSpread);
      ctx.strokeStyle = `hsla(${hue}, ${CONFIG.saturation}%, ${CONFIG.lightness}%, ${CONFIG.alpha})`;
      ctx.lineWidth = 1;

      for (let i = 0; i < lines.length; i++) {
        lines[i].update();
        lines[i].draw();
      }

      animId = window.requestAnimationFrame(render);
    }

    function resizeCanvas() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function onPointerMove(e) {
      pos.x = e.clientX;
      pos.y = e.clientY;

      // Seed the chain at the first real pointer position so the ribbon does
      // not whip across the screen from a stale origin.
      if (!started) {
        started = true;
        resetLines();
      }
    }

    function onFocus() {
      if (!running) {
        running = true;
        render();
      }
    }

    function onBlur() {
      running = false;
      if (animId) window.cancelAnimationFrame(animId);
      animId = null;
    }

    resizeCanvas();
    resetLines();
    render();

    document.addEventListener("mousemove", onPointerMove, { passive: true });
    window.addEventListener("resize", resizeCanvas);
    window.addEventListener("focus", onFocus);
    window.addEventListener("blur", onBlur);

    return () => {
      running = false;
      if (animId) window.cancelAnimationFrame(animId);
      document.removeEventListener("mousemove", onPointerMove);
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("blur", onBlur);
    };
  }, []);
};

export default useCanvasCursor;
