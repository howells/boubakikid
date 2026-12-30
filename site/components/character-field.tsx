"use client";

import { useEffect, useRef, useState } from "react";

import { createId } from "@/lib/boubakikid";
import { applyPhysics, createGrid, getResponsiveConfig } from "@/lib/particles";
import type { Particle, PhysicsMode } from "@/lib/particles";

interface Field {
  charSize: number;
  nextId: () => string;
  particles: Particle[];
}

const MODES: { corners: string; label: string; value: PhysicsMode }[] = [
  { corners: "rounded-l-md border-r-0", label: "Magnetic", value: "magnetic" },
  { corners: "", label: "Scatter", value: "scatter" },
  { corners: "rounded-r-md border-l-0", label: "Gravity", value: "gravity" },
];

const drawParticles = (
  canvas: HTMLCanvasElement,
  ctx: CanvasRenderingContext2D,
  { charSize, particles }: Field
) => {
  const dpr = window.devicePixelRatio || 1;

  ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `${charSize}px "Geist Mono", monospace`;

  for (const p of particles) {
    if (p.kind === "spiky") {
      const displacement = Math.hypot(p.x - p.baseX, p.y - p.baseY);
      const opacity = Math.min(0.18 + displacement * 0.004, 0.45);

      ctx.fillStyle = `rgba(160, 160, 160, ${opacity})`;
    } else {
      // ID and label chars: both black
      ctx.fillStyle = "#0a0a0a";
    }

    ctx.fillText(p.char, p.x, p.y);
  }
};

export default function CharacterField({
  mode: initialMode = "magnetic",
}: {
  mode?: PhysicsMode;
}) {
  const [mode, setMode] = useState<PhysicsMode>(initialMode);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fieldRef = useRef<Field>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });

  const [github, setGithub] = useState<{
    size: number;
    x: number;
    y: number;
  } | null>(null);

  // Cycle IDs — rebuild only the ID particles in place
  useEffect(() => {
    const interval = setInterval(() => {
      const field = fieldRef.current;

      if (!field) {
        return;
      }

      const newId = field.nextId();
      const idParticles = field.particles.filter((p) => p.kind === "id");

      for (const [i, particle] of idParticles.entries()) {
        particle.char = newId[i];
      }
    }, 2000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // Setup canvas and particles
  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;

      canvas.width = window.innerWidth * dpr;
      canvas.height = window.innerHeight * dpr;
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;

      const ctx = canvas.getContext("2d");

      if (!ctx) {
        return;
      }

      ctx.scale(dpr, dpr);

      const { charSize, idLength, spacing } = getResponsiveConfig(
        window.innerWidth
      );

      const nextId = createId(idLength);

      const particles = createGrid(
        window.innerWidth,
        window.innerHeight,
        nextId(),
        spacing
      );

      fieldRef.current = { charSize, nextId, particles };

      const icon = particles.find((p) => p.kind === "github");

      if (icon) {
        setGithub({ size: charSize * 0.7, x: icon.baseX, y: icon.baseY });
      }
    };

    resize();
    window.addEventListener("resize", resize);

    return () => {
      window.removeEventListener("resize", resize);
    };
  }, []);

  // Mouse + touch tracking
  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const onLeave = () => {
      mouseRef.current = { x: -1000, y: -1000 };
    };

    const onTouch = (e: TouchEvent) => {
      // Cancelling a touch also cancels its click, so leave the controls alone
      if (e.target instanceof Element && e.target.closest("a, button")) {
        return;
      }

      e.preventDefault();

      const [touch] = e.touches;

      mouseRef.current = { x: touch.clientX, y: touch.clientY };
    };

    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseleave", onLeave);
    window.addEventListener("touchmove", onTouch, { passive: false });
    window.addEventListener("touchstart", onTouch, { passive: false });
    window.addEventListener("touchend", onLeave);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchend", onLeave);
    };
  }, []);

  // Animation loop
  useEffect(() => {
    let frame = 0;

    const draw = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      const field = fieldRef.current;

      if (!(canvas && ctx && field)) {
        return;
      }

      applyPhysics(
        field.particles,
        mouseRef.current.x,
        mouseRef.current.y,
        mode
      );
      drawParticles(canvas, ctx, field);
      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [mode]);

  return (
    <div className="fixed inset-0">
      <canvas ref={canvasRef} className="absolute inset-0" />

      {/* GitHub link positioned at grid cell */}
      {github && (
        <a
          href="https://github.com/howells/boubakikid"
          target="_blank"
          rel="noopener noreferrer"
          className="pointer-events-auto absolute transition-opacity hover:opacity-60"
          style={{
            left: github.x,
            top: github.y - 2,
            transform: "translate(-50%, -50%)",
          }}
        >
          <svg
            aria-label="GitHub"
            width={github.size}
            height={github.size}
            viewBox="0 0 24 24"
            fill="#0a0a0a"
            role="img"
          >
            <title>GitHub</title>
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
          </svg>
        </a>
      )}

      {/* Mode toggle */}
      <div className="pointer-events-auto fixed bottom-6 left-1/2 flex -translate-x-1/2 gap-0">
        {MODES.map((m) => (
          <button
            key={m.value}
            className={`text-control border px-4 py-1.5 tracking-wide uppercase transition-colors ${
              mode === m.value
                ? "bg-ink border-ink text-white"
                : "hover:text-ink border-neutral-200 bg-white/80 text-[var(--muted)] hover:border-neutral-400"
            } ${m.corners}`}
            onClick={() => {
              setMode(m.value);
            }}
            type="button"
          >
            {m.label}
          </button>
        ))}
      </div>
    </div>
  );
}
