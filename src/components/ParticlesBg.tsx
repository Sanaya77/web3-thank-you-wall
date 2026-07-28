import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  alpha: number;
  color: string;
}

interface EthDiamond {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  rotation: number;
  rotationSpeed: number;
}

function drawDiamond(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  alpha: number,
  rotation: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.globalAlpha = alpha;

  // Ethereum diamond shape
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.6, 0);
  ctx.lineTo(0, size * 0.7);
  ctx.lineTo(-size * 0.6, 0);
  ctx.closePath();

  ctx.strokeStyle = "rgba(34, 197, 94, 0.4)";
  ctx.lineWidth = 0.8;
  ctx.stroke();

  // Inner line
  ctx.beginPath();
  ctx.moveTo(-size * 0.6, 0);
  ctx.lineTo(size * 0.6, 0);
  ctx.strokeStyle = "rgba(34, 197, 94, 0.2)";
  ctx.lineWidth = 0.5;
  ctx.stroke();

  ctx.restore();
}

export function ParticlesBg() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Update CSS vars for spotlight on mouse move
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      document.documentElement.style.setProperty("--cursor-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--cursor-y", `${e.clientY}px`);
    };
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  // Canvas particle + diamond animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animId: number;
    let w = window.innerWidth;
    let h = window.innerHeight;

    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
    };
    resize();
    window.addEventListener("resize", resize);

    // Warm ivory + emerald tint particles
    const particles: Particle[] = Array.from({ length: 60 }, () => {
      const isEmerald = Math.random() > 0.7;
      return {
        x: Math.random() * w,
        y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.15,
        vy: (Math.random() - 0.5) * 0.15,
        r: Math.random() * 1.4 + 0.3,
        alpha: Math.random() * 0.12 + 0.02,
        color: isEmerald
          ? `rgba(34, 197, 94, `
          : `rgba(248, 246, 242, `,
      };
    });

    // Floating Ethereum diamonds
    const diamonds: EthDiamond[] = Array.from({ length: 8 }, () => ({
      x: Math.random() * w,
      y: Math.random() * h,
      vx: (Math.random() - 0.5) * 0.08,
      vy: (Math.random() - 0.5) * 0.08,
      size: Math.random() * 8 + 5,
      alpha: Math.random() * 0.12 + 0.03,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.003,
    }));

    const draw = () => {
      ctx.clearRect(0, 0, w, h);

      // Draw particles
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = w;
        if (p.x > w) p.x = 0;
        if (p.y < 0) p.y = h;
        if (p.y > h) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.color + p.alpha + ")";
        ctx.fill();
      }

      // Draw Ethereum diamonds
      for (const d of diamonds) {
        d.x += d.vx;
        d.y += d.vy;
        d.rotation += d.rotationSpeed;

        if (d.x < -20) d.x = w + 20;
        if (d.x > w + 20) d.x = -20;
        if (d.y < -20) d.y = h + 20;
        if (d.y > h + 20) d.y = -20;

        drawDiamond(ctx, d.x, d.y, d.size, d.alpha, d.rotation);
      }

      animId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      <div className="mesh-gradient" aria-hidden="true" />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 0,
          pointerEvents: "none",
        }}
      />
      <div className="spotlight" aria-hidden="true" />
    </>
  );
}
