"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ax: number;
  ay: number;
  size: number;
  alpha: number;
  spriteIndex: number;
  isSoftBokeh: boolean;
  twinkleSpeed: number;
  triggerAt: number;
  life: number;
  maxLife: number;
  seedX: number;
  seedY: number;
}

const PARTICLE_COLORS = [
  "#0E9F6E", // 0: Rich Emerald
  "#18B981", // 1: Vibrant Emerald
  "#34D399", // 2: Luminous Mint
  "#6EE7B7", // 3: Soft Botanical Glow
  "#1D3B31", // 4: Deep Forest Ink
  "#3D5A50", // 5: Muted Pine
  "#7B8E86", // 6: Sage Mist
  "#B5C6BF", // 7: Airy Mineral Dust
];

/** Smooth cubic ease-in-out curve [0..1] -> [0..1] */
function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/** Approximate standard normal Gaussian distribution (mean 0, std ~1) without sharp bounds */
function gaussianRandom(): number {
  let u = 0;
  let v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

/** Pre-render soft radial-gradient particle sprites once for 120fps bokeh dust */
function buildParticleSprites(): HTMLCanvasElement[] {
  if (typeof document === "undefined") return [];
  return PARTICLE_COLORS.map((hex) => {
    const size = 28;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const g = c.getContext("2d");
    if (g) {
      const half = size / 2;
      const grad = g.createRadialGradient(half, half, 0.5, half, half, half);
      grad.addColorStop(0, hex);
      grad.addColorStop(0.38, `${hex}BF`);
      grad.addColorStop(0.72, `${hex}40`);
      grad.addColorStop(1, `${hex}00`);
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
    }
    return c;
  });
}

/**
 * Organic Full-Height Particle Dust Dispersion & Staggered Materialization Stage.
 * - Uses a unified vertical span equal to the full Register form height (~540px) for BOTH Login & Register
 * - Spawns organic Gaussian & flowing wisp clouds (never stamps rectangular input/button boxes!)
 */
export function DustFormStage<T extends string>({
  activeKey,
  renderContent,
  onTransitionSettled,
}: {
  activeKey: T;
  renderContent: (displayedKey: T, isBusy: boolean, isEntering: boolean) => ReactNode;
  onTransitionSettled?: (settledKey: T) => void;
}) {
  const [displayedKey, setDisplayedKey] = useState<T>(activeKey);
  const [stagePhase, setStagePhase] = useState<"idle" | "dusting" | "entering">("idle");
  const [enterCount, setEnterCount] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const spritesRef = useRef<HTMLCanvasElement[] | null>(null);
  const rafRef = useRef<number | null>(null);
  const enterTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const displayedKeyRef = useRef<T>(activeKey);

  const stopAnimation = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (enterTimerRef.current !== null) {
      clearTimeout(enterTimerRef.current);
      enterTimerRef.current = null;
    }
  }, []);

  const spawnOrganicDustField = useCallback((): DustParticle[] => {
    const stageEl = stageRef.current;
    const contentEl = contentRef.current;
    if (!stageEl || !contentEl) return [];

    const stageRect = stageEl.getBoundingClientRect();
    const contentRect = contentEl.getBoundingClientRect();

    // Unified center & full Register-equivalent height so Login & Register dust fields match 100%!
    const centerX = contentRect.left - stageRect.left + contentRect.width * 0.5;
    const centerY = stageRect.height * 0.5;
    const unifiedWidth = Math.min(stageRect.width * 0.86, 420);
    const unifiedHeight = Math.max(contentRect.height, 540);

    const fieldTop = centerY - unifiedHeight * 0.5;
    const fieldLeft = centerX - unifiedWidth * 0.5;

    const particles: DustParticle[] = [];
    const TOTAL_PARTICLES = 960;

    // Generate organic swirling wisp centers along the unified vertical span (no rectangles!)
    const wispCount = 9;
    const wisps = Array.from({ length: wispCount }, (_, idx) => {
      const t = idx / (wispCount - 1);
      return {
        cx: centerX + Math.sin(idx * 1.9 + 0.4) * (unifiedWidth * 0.24),
        cy: fieldTop + unifiedHeight * (0.08 + t * 0.84),
        rx: unifiedWidth * (0.28 + Math.random() * 0.16),
        ry: unifiedHeight * (0.09 + Math.random() * 0.05),
      };
    });

    for (let i = 0; i < TOTAL_PARTICLES; i++) {
      // Blend organic wisp clusters + soft elliptical ambient mist so edges feather naturally
      const wisp = wisps[i % wispCount];
      let px: number;
      let py: number;

      if (Math.random() < 0.72) {
        // Soft Gaussian cluster around organic wisp ribbon (zero straight edges or 90-deg corners)
        const angle = Math.random() * Math.PI * 2;
        const radial = Math.abs(gaussianRandom()) * 0.62;
        const waveOffset = Math.sin((i * 0.13) % (Math.PI * 2)) * 18;
        px = wisp.cx + Math.cos(angle) * wisp.rx * radial + waveOffset;
        py = wisp.cy + Math.sin(angle) * wisp.ry * radial;
      } else {
        // Wide airy ambient dust across the entire unified 540px vertical envelope
        px = centerX + gaussianRandom() * (unifiedWidth * 0.34);
        py = centerY + gaussianRandom() * (unifiedHeight * 0.36);
      }

      const normX = Math.min(1, Math.max(0, (px - fieldLeft) / unifiedWidth));
      const normY = Math.min(1, Math.max(0, (py - fieldTop) / unifiedHeight));

      // Organic billowing wind-wave front
      const billow =
        Math.sin(normY * 7.5 + 0.5) * 0.055 +
        Math.cos(normX * 6.0) * 0.045 +
        (Math.random() - 0.5) * 0.08;
      const diagonalPos = normX * 0.52 + normY * 0.48 + billow;

      // Natural color harmony blended softly across the cloud (never locked into boxy shapes)
      const rColor = Math.random();
      let spriteIndex: number;
      if (rColor < 0.34) {
        // Emerald & luminous botanical motes scattered organically throughout
        spriteIndex = [0, 1, 2, 3][Math.floor(Math.random() * 4)];
      } else if (rColor < 0.62) {
        // Soft sage & mineral mist
        spriteIndex = [6, 7][Math.floor(Math.random() * 2)];
      } else {
        // Fine deep forest charcoal specs
        spriteIndex = [4, 5, 6][Math.floor(Math.random() * 3)];
      }

      // Distance from center softens outer particles so cloud edges dissolve seamlessly into air
      const dxNorm = (px - centerX) / (unifiedWidth * 0.6);
      const dyNorm = (py - centerY) / (unifiedHeight * 0.6);
      const edgeFalloff = Math.max(0.28, 1 - Math.min(0.72, (dxNorm * dxNorm + dyNorm * dyNorm) * 0.45));

      const windAngle = -Math.PI * (0.06 + Math.random() * 0.34);
      const windForce = 85 + Math.random() * 170;
      const isSoftBokeh = Math.random() < 0.34;

      particles.push({
        x: px,
        y: py,
        vx: (Math.random() - 0.35) * 10,
        vy: (Math.random() - 0.6) * 10,
        ax: Math.cos(windAngle) * windForce,
        ay: Math.sin(windAngle) * windForce,
        size: isSoftBokeh
          ? (2.4 + Math.random() * 3.0) * 1.85
          : 0.9 + Math.random() * 1.85,
        alpha: (isSoftBokeh ? 0.28 + Math.random() * 0.22 : 0.62 + Math.random() * 0.3) * edgeFalloff,
        spriteIndex,
        isSoftBokeh,
        twinkleSpeed: 3.5 + Math.random() * 6.5,
        triggerAt: Math.max(0, Math.min(0.94, diagonalPos)),
        life: 0,
        maxLife: 0.82 + Math.random() * 0.66,
        seedX: Math.random() * 100,
        seedY: Math.random() * 100,
      });
    }

    return particles;
  }, []);

  useEffect(() => {
    if (activeKey === displayedKeyRef.current) return;

    const nextKey = activeKey;
    stopAnimation();

    const stageEl = stageRef.current;
    const contentEl = contentRef.current;
    const canvas = canvasRef.current;

    if (!stageEl || !contentEl || !canvas) {
      displayedKeyRef.current = nextKey;
      setDisplayedKey(nextKey);
      return;
    }

    if (!spritesRef.current || spritesRef.current.length === 0) {
      spritesRef.current = buildParticleSprites();
    }
    const sprites = spritesRef.current;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const stageRect = stageEl.getBoundingClientRect();
    canvas.width = Math.max(1, Math.floor(stageRect.width * dpr));
    canvas.height = Math.max(1, Math.floor(stageRect.height * dpr));

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      displayedKeyRef.current = nextKey;
      setDisplayedKey(nextKey);
      return;
    }

    const particles = spawnOrganicDustField();
    setStagePhase("dusting");

    const EROSION_DURATION_SEC = 0.92;
    let startTime: number | null = null;
    let lastTime: number | null = null;
    let swappedToNextForm = false;

    function applySilkyErosionMask(rawT: number) {
      if (!contentEl) return;
      const eased = easeInOutCubic(Math.min(1, Math.max(0, rawT)));
      // Ultra-wide feathered sweep + gentle overall opacity melt so form borders never look boxy
      const front = -26 + eased * 156;
      const mask = `linear-gradient(127deg, rgba(0,0,0,0) ${front - 26}%, rgba(0,0,0,0.16) ${front - 11}%, rgba(0,0,0,0.58) ${front + 4}%, rgba(0,0,0,1) ${front + 20}%)`;
      contentEl.style.webkitMaskImage = mask;
      contentEl.style.maskImage = mask;
      contentEl.style.opacity = String(Math.max(0, 1 - Math.pow(eased, 1.55) * 0.45));
      contentEl.style.transform = `translate3d(${eased * 12}px, ${-eased * 8}px, 0) scale(${1 - eased * 0.015})`;
    }

    function clearErosionMask() {
      if (!contentEl) return;
      contentEl.style.webkitMaskImage = "";
      contentEl.style.maskImage = "";
      contentEl.style.opacity = "";
      contentEl.style.transform = "";
    }

    function frame(now: number) {
      if (startTime === null) startTime = now;
      if (lastTime === null) lastTime = now;
      const elapsedSec = (now - startTime) / 1000;
      const dt = Math.min(0.04, (now - lastTime) / 1000);
      lastTime = now;

      const rawWave = elapsedSec / EROSION_DURATION_SEC;
      const easedWave = easeInOutCubic(Math.min(1, rawWave));

      if (!swappedToNextForm) {
        if (rawWave < 0.97) {
          applySilkyErosionMask(rawWave);
        } else {
          swappedToNextForm = true;
          clearErosionMask();
          displayedKeyRef.current = nextKey;
          setDisplayedKey(nextKey);
          setEnterCount((c) => c + 1);
          setStagePhase("entering");
          onTransitionSettled?.(nextKey);

          enterTimerRef.current = setTimeout(() => {
            setStagePhase("idle");
            enterTimerRef.current = null;
          }, 780);
        }
      }

      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx!.clearRect(0, 0, stageRect.width, stageRect.height);

      let aliveCount = 0;

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        const waveVal = rawWave < 1 ? easedWave : 1.1;

        if (waveVal < p.triggerAt) {
          aliveCount++;
          continue;
        }

        p.life += dt;
        if (p.life >= p.maxLife) continue;
        aliveCount++;

        const t = p.life / p.maxLife;

        // Organic 2D swirling wind field
        const windRamp = Math.min(1, p.life * 4.0);
        const flowX = Math.sin(p.y * 0.022 + p.life * 3.0 + p.seedX) * 30;
        const flowY = Math.cos(p.x * 0.02 + p.life * 2.6 + p.seedY) * 22;

        p.vx += p.ax * windRamp * dt;
        p.vy += p.ay * windRamp * dt;
        const drag = Math.pow(0.26, dt);
        p.vx *= drag;
        p.vy *= drag;

        p.x += (p.vx + flowX * windRamp) * dt;
        p.y += (p.vy + flowY * windRamp) * dt;

        const birthEase = Math.min(1, t / 0.14);
        const fadeOut = Math.pow(1 - t, 1.8);
        const twinkle = p.isSoftBokeh ? 1 : 0.8 + 0.2 * Math.sin(p.life * p.twinkleSpeed + p.seedX);
        const alpha = p.alpha * birthEase * fadeOut * twinkle;
        if (alpha <= 0.008) continue;

        const scale = 1 - t * 0.32;
        const drawRadius = Math.max(0.45, p.size * scale);

        ctx!.globalAlpha = alpha;
        const sprite = sprites[p.spriteIndex];
        if (p.isSoftBokeh && sprite) {
          const d = drawRadius * 2.5;
          ctx!.drawImage(sprite, p.x - d / 2, p.y - d / 2, d, d);
        } else {
          ctx!.fillStyle = PARTICLE_COLORS[p.spriteIndex];
          ctx!.beginPath();
          ctx!.arc(p.x, p.y, drawRadius, 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      ctx!.globalAlpha = 1;

      if (!swappedToNextForm || aliveCount > 0) {
        rafRef.current = requestAnimationFrame(frame);
      } else {
        ctx!.clearRect(0, 0, stageRect.width, stageRect.height);
        rafRef.current = null;
      }
    }

    rafRef.current = requestAnimationFrame(frame);

    return () => {
      stopAnimation();
      clearErosionMask();
    };
  }, [activeKey, onTransitionSettled, spawnOrganicDustField, stopAnimation]);

  return (
    <div ref={stageRef} className="relative flex min-h-screen w-full flex-col justify-center overflow-hidden">
      {/* 120fps Organic Particle Dust Canvas Overlay */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-30 h-full w-full"
      />

      {/* Unified Form Envelope (Consistent Full Height Across Both Forms) */}
      <div
        ref={contentRef}
        key={`${displayedKey}-${enterCount}`}
        className={cn(
          "relative z-20 flex min-h-[540px] w-full flex-col justify-center will-change-transform",
          stagePhase === "dusting" && "pointer-events-none select-none",
          stagePhase === "entering" && "auth-stagger-enter",
          stagePhase === "idle" && enterCount === 0 && "animate-page-enter",
        )}
      >
        {renderContent(displayedKey, stagePhase !== "idle", stagePhase === "entering")}
      </div>
    </div>
  );
}
