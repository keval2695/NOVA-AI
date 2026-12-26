import React, { useEffect, useRef } from "react";

/**
 * Ambient satin waves canvas (inspired by React Bits GradientWaves).
 * Uses ResizeObserver so waves stay seamless edge-to-edge on resize/transitions.
 */
export function GradientWaves({ containerRef, paused = false, theme = "dark" }) {
  const canvasRef = useRef(null);
  const pointerRef = useRef({ x: 0.5, y: 0.5, tx: 0.5, ty: 0.5 });

  useEffect(() => {
    const canvas = canvasRef.current;
    const host = containerRef?.current || canvas?.parentElement;
    if (!canvas || !host) return undefined;

    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      w = Math.max(1, host.clientWidth);
      h = Math.max(1, host.clientHeight);
      canvas.width = Math.ceil(w * dpr);
      canvas.height = Math.ceil(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const observer =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(resize) : null;
    observer?.observe(host);
    window.addEventListener("resize", resize);
    resize();

    const onPointerMove = (e) => {
      const r = host.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      pointerRef.current.tx = (e.clientX - r.left) / r.width;
      pointerRef.current.ty = (e.clientY - r.top) / r.height;
    };
    host.addEventListener("pointermove", onPointerMove, { passive: true });

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let t = 0;

    const palette =
      theme === "light"
        ? [
            { color: "rgba(14, 165, 233, 0.16)", y: 0.46, amp: 52, freq: 1.6, dir: 0.8 },
            { color: "rgba(99, 102, 241, 0.11)", y: 0.56, amp: 66, freq: 1.25, dir: -0.6 },
            { color: "rgba(20, 184, 166, 0.11)", y: 0.68, amp: 44, freq: 2.0, dir: 1.05 },
          ]
        : [
            { color: "rgba(14, 165, 233, 0.28)", y: 0.46, amp: 52, freq: 1.6, dir: 0.8 },
            { color: "rgba(99, 102, 241, 0.20)", y: 0.56, amp: 66, freq: 1.25, dir: -0.6 },
            { color: "rgba(45, 212, 191, 0.16)", y: 0.68, amp: 44, freq: 2.0, dir: 1.05 },
          ];

    const renderFrame = () => {
      const p = pointerRef.current;
      p.x += (p.tx - p.x) * 0.06;
      p.y += (p.ty - p.y) * 0.06;

      if (!paused && !reduceMotion) {
        t += 0.014;
      }

      ctx.clearRect(0, 0, w, h);

      palette.forEach((layer, idx) => {
        const phase =
          idx === 1
            ? t * layer.dir + p.y * 1.2
            : t * layer.dir + (idx === 0 ? p.x * 1.4 : -p.x);
        const grad = ctx.createLinearGradient(0, h * (layer.y - 0.18), 0, h);
        grad.addColorStop(0, layer.color);
        grad.addColorStop(1, "transparent");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, h);
        const segments = 56;
        for (let i = 0; i <= segments; i += 1) {
          const nx = i / segments;
          const x = nx * w;
          const y =
            h * layer.y +
            Math.sin(nx * Math.PI * layer.freq + phase) * layer.amp +
            Math.cos(nx * Math.PI * 2.7 - phase * 0.6) * (layer.amp * 0.35);
          ctx.lineTo(x, y);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.fill();
      });

      if (!paused && !reduceMotion) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", resize);
      host.removeEventListener("pointermove", onPointerMove);
    };
  }, [containerRef, paused, theme]);

  return (
    <>
      <canvas ref={canvasRef} className="nova-waves-canvas" aria-hidden="true" />
      <div className="nova-canvas-scrim" aria-hidden="true" />
    </>
  );
}

/**
 * Interactive living orb (inspired by React Bits SignalOrb).
 * Reflects idle / listening / thinking / speaking voice states.
 */
export function SignalOrb({ size = 104, state = "idle", paused = false }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.ceil(size * dpr);
    canvas.height = Math.ceil(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const reduceMotion =
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let rafId = 0;
    let t = 0;

    const draw = () => {
      const cx = size / 2;
      const cy = size / 2;
      const baseR = size * 0.31;

      const speed =
        state === "thinking"
          ? 2.8
          : state === "listening"
          ? 2.2
          : state === "speaking"
          ? 3.2
          : 1.0;
      const amp =
        state === "idle"
          ? 0.06
          : state === "listening"
          ? 0.14
          : state === "thinking"
          ? 0.11
          : 0.17;
      const glowColor =
        state === "listening"
          ? "rgba(248, 113, 113, 0.42)"
          : state === "speaking"
          ? "rgba(129, 140, 248, 0.48)"
          : "rgba(56, 189, 248, 0.45)";

      if (!paused && !reduceMotion) t += 0.018;

      ctx.clearRect(0, 0, size, size);

      const aura = ctx.createRadialGradient(cx, cy, baseR * 0.4, cx, cy, size * 0.5);
      aura.addColorStop(0, glowColor);
      aura.addColorStop(1, "transparent");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.beginPath();
      const steps = 64;
      for (let i = 0; i <= steps; i += 1) {
        const a = (i / steps) * Math.PI * 2;
        const wobble =
          Math.sin(a * 3 + t * speed) * amp +
          Math.cos(a * 5 - t * speed * 1.3) * (amp * 0.5);
        const r = baseR * (1 + wobble);
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      const core = ctx.createLinearGradient(
        cx - baseR,
        cy - baseR,
        cx + baseR,
        cy + baseR
      );
      if (state === "listening") {
        core.addColorStop(0, "#fb7185");
        core.addColorStop(0.55, "#f43f5e");
        core.addColorStop(1, "#818cf8");
      } else if (state === "speaking") {
        core.addColorStop(0, "#5eead4");
        core.addColorStop(0.5, "#38bdf8");
        core.addColorStop(1, "#8b5cf6");
      } else {
        core.addColorStop(0, "#67e8f9");
        core.addColorStop(0.45, "#0ea5e9");
        core.addColorStop(1, "#6366f1");
      }
      ctx.fillStyle = core;
      ctx.fill();

      const hl = ctx.createRadialGradient(
        cx - baseR * 0.35,
        cy - baseR * 0.35,
        1,
        cx,
        cy,
        baseR * 1.1
      );
      hl.addColorStop(0, "rgba(255,255,255,0.68)");
      hl.addColorStop(0.42, "rgba(255,255,255,0.10)");
      hl.addColorStop(1, "transparent");
      ctx.fillStyle = hl;
      ctx.fill();
      ctx.restore();

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * (state === "thinking" ? 1.8 : 0.45));
      ctx.strokeStyle =
        state === "listening"
          ? "rgba(251, 113, 133, 0.45)"
          : "rgba(125, 211, 252, 0.42)";
      ctx.lineWidth = size > 60 ? 1.25 : 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, baseR * 1.28, baseR * 0.56, 0.3, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      if (!paused && !reduceMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, [size, state, paused]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width: size, height: size, display: "block" }}
      aria-hidden="true"
    />
  );
}
