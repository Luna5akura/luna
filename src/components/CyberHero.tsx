// src/components/CyberHero.tsx
import React, { useEffect, useRef, memo } from 'react';

// Depth and sweep highlights share the same palette.
const FRONT_COLORS = new Array(151);
const BACK_COLORS = new Array(151);
for (let i = 0; i <= 150; i++) {
  const d = i / 100;
  FRONT_COLORS[i] = `rgba(66, 220, 238, ${d * 0.48})`;
  BACK_COLORS[i] = `rgba(53, 145, 180, ${d * 0.34})`;
}

const FRONT_FONT = 'bold 11px ui-monospace, monospace';
const BACK_FONT = '10px ui-monospace, monospace';
const CHAR_SET = ['A', 'B', 'C', 'D', 'E', 'F', '0', '1', 'X', 'Z', '◉'];

interface MotionGateProps {
  allowRichMotion?: boolean;
}

const DataSphere = memo(({ allowRichMotion = true }: MotionGateProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!allowRichMotion) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!ctx) return;

    let size = 0;
    let pixelRatio = 1;

    const POINTS_COUNT = window.innerWidth < 768 ? 150 : 520;
    let sphereRadius = 0;

    const x = new Float32Array(POINTS_COUNT);
    const y = new Float32Array(POINTS_COUNT);
    const z = new Float32Array(POINTS_COUNT);
    const chars = new Array(POINTS_COUNT);

    const phi = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < POINTS_COUNT; i++) {
      const currentY = 1 - (i / (POINTS_COUNT - 1)) * 2;
      const radiusAtY = Math.sqrt(1 - currentY * currentY);
      const theta = phi * i;
      x[i] = Math.cos(theta) * radiusAtY;
      y[i] = currentY;
      z[i] = Math.sin(theta) * radiusAtY;
      chars[i] = CHAR_SET[Math.floor(Math.random() * CHAR_SET.length)];
    }

    const projectedX = new Float32Array(POINTS_COUNT);
    const projectedY = new Float32Array(POINTS_COUNT);
    const projectedZ = new Float32Array(POINTS_COUNT);
    const indices = new Int32Array(POINTS_COUNT);

    let angleX = 0;
    let angleY = 0;
    let animationId: number;
    let lastFrameTime = 0;
    let scrollBoostUntil = 0;

    let elapsedSeconds = 0;
    let steerX = 0;
    let steerY = 0;
    let pointerTime = -Infinity;

    let mouseX = -1000;
    let mouseY = -1000;
    let ticks = new Path2D();

    const resize = () => {
      sphereRadius = Math.min(window.innerWidth * 0.33, window.innerHeight * 0.27);
      size = Math.ceil(sphereRadius * 2.8 + 16);
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.style.width = canvas.style.height = size + 'px';
      canvas.width = canvas.height = Math.round(size * pixelRatio);
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Keep the dial geometry out of the animation loop.
      ticks = new Path2D();
      const radius = sphereRadius * 1.26;
      const count = radius < 210 ? 90 : 180;
      for (let i = 0; i < count; i++) {
        const theta = i * Math.PI * 2 / count;
        const inset = i % 15 === 0 ? 10 : i % 5 === 0 ? 6 : 2;
        const dx = Math.cos(theta);
        const dy = Math.sin(theta);
        ticks.moveTo(size / 2 + dx * radius, size / 2 + dy * radius);
        ticks.lineTo(size / 2 + dx * (radius - inset), size / 2 + dy * (radius - inset));
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      pointerTime = performance.now();
      mouseX = e.clientX - (window.innerWidth - size) / 2;
      mouseY = e.clientY - (window.innerHeight - size) / 2;
    };

    const resetPointer = () => {
      mouseX = mouseY = -1000;
      pointerTime = -Infinity;
    };

    const onScroll = () => {
      scrollBoostUntil = performance.now() + 180;
    };

    const animate = (now: number) => {
      animationId = requestAnimationFrame(animate);
      const isScrollActive = now < scrollBoostUntil;
      const minFrameInterval = 1000 / (isScrollActive ? 22 : 30);
      const elapsed = now - lastFrameTime;
      if (lastFrameTime && elapsed < minFrameInterval - 0.5) return;
      lastFrameTime = now;

      ctx.clearRect(0, 0, size, size);
      // The pointer nudges the orbit, then the sphere coasts back to its idle speed.
      const dt = Math.min(elapsed, 64) / 1000;
      elapsedSeconds += dt;
      const steering = now - pointerTime < 700;
      const ease = 1 - Math.exp(-dt * (steering ? 6 : 2));
      steerX += ((steering ? (mouseY - size / 2) / window.innerHeight : 0) - steerX) * ease;
      steerY += ((steering ? (mouseX - size / 2) / window.innerWidth : 0) - steerY) * ease;
      angleX += (0.065 + steerX * 0.4) * dt;
      angleY += (0.115 + steerY * 0.48) * dt;

      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      for (let i = 0; i < POINTS_COUNT; i++) {
        const y1 = y[i] * cosX - z[i] * sinX;
        const z1 = y[i] * sinX + z[i] * cosX;
        const x2 = x[i] * cosY + z1 * sinY;
        const z2 = -x[i] * sinY + z1 * cosY;
        projectedX[i] = x2;
        projectedY[i] = y1;
        projectedZ[i] = z2;
        indices[i] = i;
      }
      indices.sort((a, b) => projectedZ[a] - projectedZ[b]);

      const fov = Math.max(850, sphereRadius * 2);
      const cx = size / 2;
      const cy = size / 2;

      // Only the characters close to the moving scan line pick up extra light.
      const sweep = (elapsedSeconds % 9) / 9;
      const scanY = cy + (sweep * 2 - 1) * sphereRadius * 1.32;

      let currentFont = '';
      let currentColor = '';

      const activeNodes: { x: number; y: number }[] = [];

      for (let i = 0; i < POINTS_COUNT; i++) {
        const idx = indices[i];
        const pz = projectedZ[idx];
        const depthNormalized = (pz + 1) / 2;
        if (depthNormalized < 0.06) continue;

        const scale = fov / (fov + pz * sphereRadius);
        let screenX = cx + projectedX[idx] * sphereRadius * scale;
        let screenY = cy + projectedY[idx] * sphereRadius * scale;

        const dx = screenX - mouseX;
        const dy = screenY - mouseY;
        const distSq = dx * dx + dy * dy;
        const repulseRadius = 130;

        let isOverloaded = false;
        if (distSq > 0 && distSq < repulseRadius * repulseRadius) {
          const dist = Math.sqrt(distSq);
          const force = (repulseRadius - dist) / repulseRadius;
          screenX += (dx / dist) * force * 11;
          screenY += (dy / dist) * force * 11;
          isOverloaded = true;
          if (activeNodes.length < 14) activeNodes.push({ x: screenX, y: screenY });
          if (steering && Math.random() < 0.012) chars[idx] = CHAR_SET[Math.floor(Math.random() * CHAR_SET.length)];
        }

        const isFront = depthNormalized > 0.84;
        const targetFont = isFront ? FRONT_FONT : BACK_FONT;
        if (currentFont !== targetFont) {
          ctx.font = targetFont;
          currentFont = targetFont;
        }

        const light = Math.max(0, 1 - Math.abs(screenY - scanY) / 32);
        const shade = Math.floor(depthNormalized * (100 + 48 * light));
        const targetColor = isOverloaded
          ? 'rgba(66, 220, 238, 0.56)'
          : isFront ? FRONT_COLORS[shade] : BACK_COLORS[shade];

        if (currentColor !== targetColor) {
          ctx.fillStyle = targetColor;
          currentColor = targetColor;
        }
        ctx.fillText(chars[idx], screenX, screenY);
      }

      // 高级神经网络脉冲连线
      if (!isScrollActive && activeNodes.length > 1) {
        ctx.beginPath();
        for (let i = 0; i < activeNodes.length; i++) {
          for (let j = i + 1; j < activeNodes.length; j++) {
            const dx = activeNodes[i].x - activeNodes[j].x;
            const dy = activeNodes[i].y - activeNodes[j].y;
            if (dx * dx + dy * dy < 11000) {
              ctx.moveTo(activeNodes[i].x, activeNodes[i].y);
              ctx.lineTo(activeNodes[j].x, activeNodes[j].y);
            }
          }
        }
        ctx.strokeStyle = 'rgba(6, 182, 212, 0.22)';
        ctx.lineWidth = 0.7;
        ctx.stroke();
      }

      const halfChord = Math.sqrt(Math.max(0, (sphereRadius * 1.16) ** 2 - (scanY - cy) ** 2));
      if (halfChord > 1) {
        const beam = ctx.createLinearGradient(cx - halfChord, 0, cx + halfChord, 0);
        beam.addColorStop(0, 'transparent');
        beam.addColorStop(0.5, 'rgba(96, 227, 245, 0.21)');
        beam.addColorStop(1, 'transparent');
        ctx.fillStyle = beam;
        ctx.fillRect(cx - halfChord, scanY, halfChord * 2, 1);
      }

      ctx.strokeStyle = 'rgba(93, 213, 237, 0.37)';
      ctx.lineWidth = 1;
      ctx.stroke(ticks);
      const edge = sphereRadius * 1.28;
      ctx.beginPath();
      ctx.arc(cx, cy, edge, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(72, 179, 206, 0.14)';
      ctx.stroke();

      // Give the two fine arcs an independent period so they never stall at the center.
      const heading = elapsedSeconds * 0.18 + 0.26;
      const endX = cx + Math.cos(heading) * edge;
      const endY = cy + Math.sin(heading) * edge;
      const tail = heading - 1.1;
      const trail = ctx.createLinearGradient(cx + Math.cos(tail) * edge, cy + Math.sin(tail) * edge, endX, endY);
      trail.addColorStop(0, 'rgba(66, 220, 238, 0)');
      trail.addColorStop(1, 'rgba(66, 220, 238, 0.88)');
      ctx.beginPath();
      ctx.arc(cx, cy, edge, tail, heading);
      ctx.strokeStyle = trail;
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(endX, endY, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = '#94f4ff';
      ctx.shadowColor = '#42dcee';
      ctx.shadowBlur = 7;
      ctx.fill();
      ctx.shadowBlur = 0;

      const counter = 3.8 - elapsedSeconds * 0.105;
      ctx.beginPath();
      ctx.arc(cx, cy, sphereRadius * 1.35, counter - 0.96, counter);
      ctx.strokeStyle = 'rgba(80, 212, 238, 0.31)';
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    resize();
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    document.addEventListener('mouseleave', resetPointer);
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', resetPointer);
      window.removeEventListener('resize', resize);
      window.removeEventListener('scroll', onScroll);
    };
  }, [allowRichMotion]);

  if (!allowRichMotion) return null;
  return <canvas ref={canvasRef} className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-10 opacity-90" />;
});
DataSphere.displayName = 'DataSphere';

const CyberHeroComponent: React.FC<MotionGateProps> = ({ allowRichMotion = true }) => {
  return (
    <div aria-hidden="true" className="site-page fixed inset-0 overflow-hidden pointer-events-none z-0 font-mono">
      <div className={`hero-glow absolute inset-0 ${allowRichMotion ? 'is-animated' : ''}`} />
      <DataSphere allowRichMotion={allowRichMotion} />

      {/* 超级暗角 + 全息暗边 */}
      <div className="absolute inset-0 z-40 bg-[radial-gradient(ellipse_at_center,transparent_46%,rgba(3,7,14,0.84)_100%)]" />

      {/* A single faint scanline texture behind the title. */}
      <div className="absolute inset-0 z-40 pointer-events-none opacity-10 bg-[repeating-linear-gradient(0deg,transparent,transparent_3px,#000000_3px,#000000_4px)]" />

      {/* 底部遮罩 */}
      <div className="absolute inset-x-0 bottom-0 z-50 h-[28%] bg-gradient-to-t from-[var(--bg-void)] from-35% to-transparent" />
    </div>
  );
};

export const CyberHero = memo(CyberHeroComponent);
CyberHero.displayName = 'CyberHero';
