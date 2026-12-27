// src/pages/Skill.tsx
import { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotionConfig, useScroll, useTransform, useInView } from 'framer-motion';
import { Cpu, Database, Globe, Layers, Zap, Terminal as TerminalIcon, Code2, Hexagon } from 'lucide-react';
import { cn } from "@/lib/utils";

// ==========================================
// 数据模型
// ==========================================
const SKILLS_DATA =[
  { id: "front", title: "FRONTEND_CORE", label: "Web", icon: Globe, color: "#22d3ee", stats:[0.95, 0.40, 0.85, 0.60, 0.90, 0.50], desc: "Manipulating the DOM at the speed of thought. Advanced React concurrency, Fiber architecture, and WebAssembly integration.", subs:[{ n: "React/Next.js", v: 98 }, { n: "Vue/Nuxt", v: 85 }] },
  { id: "sys", title: "SYSTEM_ARCH", label: "Systems", icon: Database, color: "#a855f7", stats:[0.50, 0.95, 0.40, 0.90, 0.80, 0.85], desc: "Designing highly available, distributed microservices. Fault tolerance, gRPC communication, and message queuing algorithms.", subs:[{ n: "Microservices", v: 92 }, { n: "Kafka/Redis", v: 88 }] },
  { id: "webgl", title: "GRAPHICS_API", label: "Graphics", icon: Layers, color: "#ec4899", stats:[0.85, 0.30, 0.98, 0.40, 0.70, 0.30], desc: "Bypassing the CPU to communicate directly with the GPU. Custom GLSL shaders, rasterization math, and matrix transformations.", subs:[{ n: "Three.js/WebGL", v: 95 }, { n: "GLSL Shaders", v: 80 }] },
  { id: "perf", title: "OPTIMIZATION", label: "Perf", icon: Zap, color: "#eab308", stats:[0.90, 0.80, 0.80, 0.70, 0.99, 0.60], desc: "Obsessive latency reduction. V8 engine heuristics, memory leak tracing, and hardware-accelerated rendering pathways.", subs:[{ n: "Lighthouse 100", v: 99 }, { n: "Mem Profiling", v: 90 }] },
  { id: "backend", title: "NODE_&_RUST", label: "Backend", icon: TerminalIcon, color: "#10b981", stats:[0.60, 0.90, 0.50, 0.85, 0.80, 0.70], desc: "Low-level system programming meets scalable event-driven backends. Memory safety and high-throughput thread management.", subs:[{ n: "Node.js Core", v: 95 }, { n: "Rust (Actix)", v: 75 }] },
  { id: "type", title: "TYPE_SYSTEMS", label: "Types", icon: Code2, color: "#3b82f6", stats:[0.85, 0.70, 0.50, 0.60, 0.85, 0.40], desc: "Strict structural typing. Turing-complete generic metaprogramming to ensure zero runtime type exceptions.", subs:[{ n: "TypeScript", v: 96 }, { n: "Type Gymnastics", v: 85 }] },
];
const RADAR_LABELS =["FRONTEND", "BACKEND", "WEBGL", "SYS_ARCH", "PERFORMANCE", "DEVOPS"];

// ==========================================
// 【回归炫技：多普勒动能粒子背景 (Doppler Scroll Particles)】
// 读取真实 window.scrollY 物理速度，产生红移蓝移残影
// ==========================================
const NeuralMatrixCanvas = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotionConfig();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true });
    if (!ctx) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    canvas.width = width;
    canvas.height = height;

    const PARTICLE_COUNT = 150;
    const density = () => Math.min(PARTICLE_COUNT, Math.max(22, Math.round(width * height / 10500)));
    let count = density();
    const CONNECT_DIST = 125;
    const CONNECT_DIST_SQ = CONNECT_DIST * CONNECT_DIST;

    const px = new Float32Array(PARTICLE_COUNT);
    const py = new Float32Array(PARTICLE_COUNT);
    const vx = new Float32Array(PARTICLE_COUNT);
    const vy = new Float32Array(PARTICLE_COUNT);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      px[i] = Math.random() * width;
      py[i] = Math.random() * height;
      vx[i] = (Math.random() - 0.5) * 1.5;
      vy[i] = (Math.random() - 0.5) * 1.5;
    }

    let mouseX = -1000, mouseY = -1000;
    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    const onMouseMove = (e: MouseEvent) => { mouseX = e.clientX; mouseY = e.clientY; };
    const onMouseLeave = () => { mouseX = -1000; mouseY = -1000; };
    const onResize = () => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      for (let i = 0; i < PARTICLE_COUNT; i++) {
        px[i] *= nextWidth / width;
        py[i] *= nextHeight / height;
      }
      canvas.width = width = nextWidth;
      canvas.height = height = nextHeight;
      count = density();
      if (reduced) render(performance.now());
    };
    
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('mouseleave', onMouseLeave);

    let rAF: number;
    let previous = 0;
    const render = (now: number) => {
      if (!reduced) rAF = requestAnimationFrame(render);
      if (previous && !reduced && now - previous < 1000 / 30 - 0.5) return;
      previous = now;
      const currentScrollY = window.scrollY;
      const dy = currentScrollY - lastScrollY;
      scrollVelocity = scrollVelocity * 0.9 + dy * 0.1; // 摩擦力平滑
      lastScrollY = currentScrollY;

      // 运动模糊轨迹
      ctx.fillStyle = 'rgba(2, 5, 10, 0.4)';
      ctx.fillRect(0, 0, width, height);
      ctx.lineWidth = 1;
      
      const absVelocity = Math.abs(scrollVelocity);
      
      // 多普勒颜色插值：红移 / 蓝移
      let r = 6, g = 182, b = 212; 
      if (scrollVelocity > 2) { r = 239; g = 68; b = 68; } 
      else if (scrollVelocity < -2) { r = 34; g = 211; b = 238; } 

      ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
      ctx.strokeStyle = ctx.fillStyle;
      for (let i = 0; i < count; i++) {
        const totalVy = vy[i] - scrollVelocity * 0.5;
        px[i] += vx[i];
        py[i] += totalVy;

        if (px[i] < 0) px[i] = width; else if (px[i] > width) px[i] = 0;
        if (py[i] < 0) py[i] = height; else if (py[i] > height) py[i] = 0;

        const dx = px[i] - mouseX;
        const dyDist = py[i] - mouseY;
        if (dx * dx + dyDist * dyDist < 20000) {
          px[i] += dx * 0.02;
          py[i] += dyDist * 0.02;
        }

        if (absVelocity > 1) {
           ctx.fillRect(px[i] - 1, py[i] - absVelocity, 2, absVelocity * 2 + 2);
        } else {
           ctx.fillRect(px[i] - 1, py[i] - 1, 2, 2);
        }
      }

      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        for (let j = i + 1; j < count; j++) {
          const dx = px[i] - px[j];
          const dyDist = py[i] - py[j];
          const distSq = dx * dx + dyDist * dyDist;
          
          if (distSq < CONNECT_DIST_SQ) {
            const alpha = (1 - Math.sqrt(distSq) / CONNECT_DIST) * (absVelocity > 5 ? 0.1 : 0.5);
            ctx.moveTo(px[i], py[i]);
            ctx.lineTo(px[j], py[j]);
            ctx.globalAlpha = alpha;
            ctx.stroke();
            ctx.beginPath();
          }
        }
      }
      ctx.globalAlpha = 1;
    };
    rAF = requestAnimationFrame(render);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('mouseleave', onMouseLeave);
      cancelAnimationFrame(rAF);
    };
  }, [reduced]);

  return <canvas ref={canvasRef} className="fixed inset-0 pointer-events-none z-0 mix-blend-screen opacity-30" />;
};

const MorphingRadar = ({ targetStats, color }: { targetStats: number[], color: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = useInView(canvasRef);
  const reduced = useReducedMotionConfig();
  const currentStats = useRef([...targetStats]); 
  useEffect(() => {
    const canvas = canvasRef.current; if (!canvas || !visible) return;
    const ctx = canvas.getContext('2d', { alpha: true, desynchronized: true }); if (!ctx) return;
    let width = 0;
    let height = 0;
    let rAF: number; let time = 0; const sides = 6;
    const resize = () => {
      const nextWidth = canvas.offsetWidth;
      const nextHeight = canvas.offsetHeight;
      if (nextWidth === width && nextHeight === height) return;
      width = nextWidth;
      height = nextHeight;
      canvas.width = width;
      canvas.height = height;
    };
    resize();
    const resizeObserver = new ResizeObserver(() => {
      resize();
      if (reduced) render();
    });
    resizeObserver.observe(canvas);

    const render = () => {
      time += 0.05;
      const cx = width / 2; const cy = height / 2; const radius = Math.min(width, height) * 0.35;
      ctx.clearRect(0, 0, width, height);
      ctx.lineWidth = 1;
      for (let step = 1; step <= 4; step++) {
        const r = radius * (step / 4); ctx.beginPath();
        for (let i = 0; i <= sides; i++) {
          const a = (Math.PI * 2 * i) / sides - Math.PI / 2;
          const px = cx + Math.cos(a) * r; const py = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.strokeStyle = `rgba(34, 211, 238, ${step === 4 ? 0.4 : 0.1})`; ctx.stroke();
      }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '10px "JetBrains Mono", monospace';
      for (let i = 0; i < sides; i++) {
        const a = (Math.PI * 2 * i) / sides - Math.PI / 2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.2)'; ctx.stroke();
        ctx.fillStyle = '#64748b'; ctx.fillText(RADAR_LABELS[i], cx + Math.cos(a) * (radius + 25), cy + Math.sin(a) * (radius + 25));
      }
      ctx.beginPath();
      for (let i = 0; i <= sides; i++) {
        const idx = i % sides;
        currentStats.current[idx] += (targetStats[idx] - currentStats.current[idx]) * (reduced ? 1 : 0.15);
        const pulse = Math.sin(time + idx) * 0.03; const val = currentStats.current[idx] + pulse;
        const a = (Math.PI * 2 * idx) / sides - Math.PI / 2;
        const px = cx + Math.cos(a) * radius * val; const py = cy + Math.sin(a) * radius * val;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.fillStyle = `${color}33`; ctx.fill(); ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.stroke();
      if (!reduced) rAF = requestAnimationFrame(render);
    };
    render(); return () => {
      resizeObserver.disconnect();
      cancelAnimationFrame(rAF);
    };
  }, [targetStats, color, visible, reduced]);
  return <canvas ref={canvasRef} className="w-full h-full transform-gpu" style={{ minHeight: '300px' }} />;
};

// ==========================================
// 【3D 动态轨道核心】
// ==========================================
const OrbitalSkillMatrix = () => {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeSkill = SKILLS_DATA[activeIndex];
  const containerRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<(HTMLButtonElement | null)[]>([]);
  const visible = useInView(containerRef, { margin: '80px' });
  const reduced = useReducedMotionConfig();
  const timeRef = useRef(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!visible || !container) return;
    if (reduced) {
      for (const button of itemsRef.current) {
        if (!button) continue;
        for (const key of ['transform', 'opacity', 'filter', 'z-index']) button.style.removeProperty(key);
      }
      return;
    }
    let width = container.clientWidth;
    let height = container.clientHeight;
    let rAF: number;
    let last = 0;
    const render = (now: number) => {
      const elapsed = last ? Math.min(now - last, 64) : 0;
      last = now;
      if (!paused) timeRef.current += elapsed * 0.00015;
      const items = itemsRef.current; const total = items.length;
      const radiusX = Math.min(width * 0.36, 220);
      const radiusY = Math.min(height * 0.35, 164);
      const radiusZ = width * 0.25;
      items.forEach((el, i) => {
        if (!el || !width) return;
        const angle = (i / total) * Math.PI * 2 + timeRef.current;
        const x = Math.cos(angle) * radiusX; const z = Math.sin(angle) * radiusZ;
        const y = Math.sin(angle) * radiusY;
        const depth = (Math.sin(angle) + 1) / 2;
        const scale = 0.84 + depth * 0.17;
        const opacity = 0.84 + depth * 0.16;
        const zIndex = Math.round(z + radiusZ);

        el.style.transform = `translate3d(${x}px, ${y}px, ${z}px) scale(${scale})`;
        el.style.opacity = opacity.toString();
        el.style.zIndex = zIndex.toString();
      });
      if (!paused) rAF = requestAnimationFrame(render);
    };
    const observer = new ResizeObserver(([entry]) => {
      width = entry.contentRect.width;
      height = entry.contentRect.height;
      if (paused) render(performance.now());
    });
    observer.observe(container);
    render(performance.now());
    return () => {
      observer.disconnect();
      cancelAnimationFrame(rAF);
    };
  }, [visible, reduced, paused]);

  return (
    <div className="flex flex-col lg:flex-row gap-8 lg:gap-16 items-center min-h-[600px] w-full">
      <div 
        ref={containerRef}
        className={cn("relative lg:flex-1 w-full h-[280px] lg:h-[600px] items-center justify-center group",
          reduced ? "grid grid-cols-3 justify-items-center" : "flex")}
        onBlur={() => setPaused(false)}
        onMouseLeave={() => setPaused(false)}
      >
        {!reduced && <div className="absolute h-24 w-24 lg:h-32 lg:w-32 rounded-full border border-cyan-500/30 flex items-center justify-center shadow-[inset_0_0_50px_rgba(6,182,212,0.2)]">
           <div className="w-16 h-16 rounded-full bg-[var(--surface-0)] shadow-[0_0_30px_rgba(0,0,0,1)] border border-cyan-900/50 flex items-center justify-center overflow-hidden">
              <Hexagon className="w-8 h-8 text-cyan-500/50 animate-[spin_10s_linear_infinite]" />
           </div>
        </div>}

        {SKILLS_DATA.map((skill, i) => {
          const Icon = skill.icon; const isActive = activeIndex === i;
          return (
            <button
              type="button" aria-label={skill.title} aria-pressed={isActive}
              key={skill.id} ref={(el) => (itemsRef.current[i] = el)}
              onFocus={() => { setActiveIndex(i); setPaused(true); }}
              onMouseEnter={() => { setActiveIndex(i); setPaused(true); }}
              onClick={() => setActiveIndex(i)}
              className={cn(
                !reduced && 'absolute',
                "flex h-[4.25rem] w-[4.25rem] sm:h-20 sm:w-20 lg:h-[100px] lg:w-[100px] flex-col items-center justify-center p-1 sm:p-2 cursor-crosshair transition-colors duration-300",
                "site-panel backdrop-blur-md",
                isActive ? "" : "border-cyan-900/50 hover:border-cyan-700"
              )}
              style={{
                transformOrigin: 'center center',
                borderColor: isActive ? skill.color : undefined,
                boxShadow: isActive ? `0 0 30px ${skill.color}40` : undefined,
              }}
            >
              <Icon size={28} color={isActive ? skill.color : 'var(--text-mid)'} className="h-5 w-5 lg:h-7 lg:w-7" />
              <div className="mt-2 text-[10px] font-mono uppercase lg:tracking-wider text-center" style={{ color: isActive ? skill.color : 'var(--text-mid)' }}>
                {skill.label}
              </div>
            </button>
          );
        })}
      </div>

      <div className="site-panel relative w-full max-w-md flex-1 pb-6">
        <div className="border-b border-[var(--line-soft)] p-6">
           <h3 className="text-[clamp(1.45rem,7.5vw,1.875rem)] font-black font-mono tracking-tighter uppercase" style={{ color: activeSkill.color }}>
             {activeSkill.title}
           </h3>
           <p className="mt-4 text-xs font-mono text-slate-400 leading-relaxed min-h-[60px]">{activeSkill.desc}</p>
        </div>
        <div className="w-full h-[280px] p-4 relative bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.05)_0%,transparent_70%)]">
           <MorphingRadar targetStats={activeSkill.stats} color={activeSkill.color} />
        </div>
        <div className="px-6 flex flex-col gap-3">
           {activeSkill.subs.map((sub, i) => (
             <div key={i} className="w-full">
                <div className="flex justify-between text-[10px] font-mono text-cyan-500 mb-1"><span>{sub.n}</span><span>{sub.v}%</span></div>
                <div className="w-full h-1 bg-cyan-950/50 overflow-hidden relative">
                   <motion.div 
                     className="absolute top-0 left-0 h-full shadow-[0_0_10px_currentcolor]" style={{ backgroundColor: activeSkill.color }}
                     initial={{ width: 0 }} animate={{ width: `${sub.v}%` }} transition={{ duration: 0.8, type: "spring" }} key={activeSkill.id + i} 
                   />
                </div>
             </div>
           ))}
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 【等距视角全息核心爆炸图 (Isometric Blueprint Unpack)】
// ==========================================
const IsometricCoreUnpack = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  
  const { scrollYProgress } = useScroll({ 
    target: containerRef, 
    offset: ["start start", "end end"] 
  });

  const topLayerZ = useTransform(scrollYProgress, [0.1, 0.4, 0.8],[0, 160, 200]);
  const bottomLayerZ = useTransform(scrollYProgress,[0.1, 0.4, 0.8],[0, -160, -200]);
  const coreRotateZ = useTransform(scrollYProgress, [0, 1], [-45, 45]);

  const hud1Opacity = useTransform(scrollYProgress, [0.2, 0.3],[0, 1]);
  const hud1X = useTransform(scrollYProgress,[0.2, 0.3], [-50, 0]);

  const hud2Opacity = useTransform(scrollYProgress,[0.4, 0.5],[0, 1]);
  const hud2X = useTransform(scrollYProgress,[0.4, 0.5], [50, 0]);

  const hud3Opacity = useTransform(scrollYProgress,[0.6, 0.7], [0, 1]);
  const hud3X = useTransform(scrollYProgress, [0.6, 0.7],[-50, 0]);

  const scannerY = useTransform(scrollYProgress,[0, 1],["-20%", "120%"]);

  return (
    // 注意：去除了 bg-[#02050A] ，让底层的物理多普勒粒子能透射出来！
    <div ref={containerRef} className="relative h-[300vh] w-full bg-transparent">
      <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden perspective-[2000px]">
        
        {/* 背景扫描网格（叠加在粒子层之上） */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.05)_0%,transparent_50%)] pointer-events-none" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(6,182,212,0.05)_1px,transparent_1px),linear-gradient(90deg,rgba(6,182,212,0.05)_1px,transparent_1px)] bg-[size:50px_50px] pointer-events-none[mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_10%,transparent_100%)]" />
        
        <motion.div 
          className="absolute left-0 w-full h-[2px] bg-cyan-400 shadow-[0_0_20px_#22d3ee] z-50 pointer-events-none"
          style={{ top: scannerY }}
        />

        {/* 核心 3D 解体结构 */}
        <motion.div 
          className="relative w-64 h-64 md:w-80 md:h-80"
          style={{ rotateX: 60, rotateZ: coreRotateZ, transformStyle: "preserve-3d" }}
        >
          {/* 【第 3 层】 底部硬件基座 */}
          <motion.div 
            className="absolute inset-0 bg-[#050B14]/90 border-2 border-slate-700 rounded-sm shadow-[0_0_50px_rgba(0,0,0,0.9)] flex items-center justify-center backdrop-blur-md"
            style={{ translateZ: bottomLayerZ, transformStyle: "preserve-3d" }}
          >
            <div className="absolute inset-2 border border-slate-700 rounded-xl bg-[linear-gradient(90deg,transparent_49%,rgba(255,255,255,0.05)_50%,transparent_51%)] bg-[size:20px_20px]" />
            <div className="w-24 h-24 bg-slate-950 border border-slate-800 rounded-full shadow-[inset_0_0_20px_rgba(0,0,0,1)] flex items-center justify-center">
               <Database className="w-10 h-10 text-[var(--text-low)]" />
            </div>
          </motion.div>

          {/* 【第 2 层】 中间逻辑主板 */}
          <motion.div 
            className="absolute inset-0 bg-[#02050A]/80 border-2 border-cyan-700/50 rounded-sm backdrop-blur-xl shadow-[0_0_30px_rgba(6,182,212,0.2)] flex items-center justify-center overflow-hidden"
            style={{ translateZ: 0, transformStyle: "preserve-3d" }}
          >
             <div className="absolute w-32 h-32 bg-cyan-500/20 blur-2xl rounded-full animate-pulse" />
             <div className="w-20 h-20 bg-cyan-950/80 border border-cyan-400/50 rounded-lg transform rotate-45 flex items-center justify-center shadow-[0_0_20px_rgba(34,211,238,0.4)]">
                <Cpu className="w-8 h-8 text-cyan-300 transform -rotate-45" />
             </div>
             <div className="absolute inset-4 border border-cyan-900/40 rounded-xl" />
          </motion.div>

          {/* 【第 1 层】 顶部 UI 玻璃盖板 */}
          <motion.div 
            className="absolute inset-0 bg-cyan-400/5 border border-cyan-300/30 rounded-sm backdrop-blur-md shadow-[inset_0_0_30px_rgba(255,255,255,0.1)] flex items-center justify-center"
            style={{ translateZ: topLayerZ, transformStyle: "preserve-3d" }}
          >
             <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-cyan-100/10 to-transparent opacity-50 rounded-sm" />
             <div className="w-full h-full p-4 grid grid-cols-3 grid-rows-3 gap-2 opacity-80">
                {[...Array(9)].map((_, i) => (
                  <div key={i} className="w-full h-full border border-cyan-200/20 rounded-sm bg-cyan-500/10" />
                ))}
             </div>
             <Globe className="absolute w-12 h-12 text-cyan-200/80 drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]" />
          </motion.div>

          {/* 中轴发光能量柱 */}
          <motion.div 
            className="absolute left-1/2 top-1/2 w-[2px] bg-gradient-to-b from-cyan-300 via-cyan-500 to-transparent -translate-x-1/2 -translate-y-1/2 shadow-[0_0_15px_#22d3ee]"
            style={{ height: useTransform(topLayerZ, (z) => `${Number(z) * 2 + 10}px`), rotateX: -90 }} 
          />
        </motion.div>

        {/* HUD 平面数据浮窗 */}
        <motion.div 
          className="absolute top-[20%] left-[5%] md:left-[15%] w-64 bg-[var(--surface-0)] border-l-2 border-cyan-400 p-4 backdrop-blur-md shadow-lg"
          style={{ opacity: hud1Opacity, x: hud1X }}
        >
          <div className="text-[10px] text-cyan-500 font-mono tracking-widest mb-2 border-b border-cyan-900/50 pb-1">LAYER_01 // PRESENTATION</div>
          <h4 className="text-xl font-black text-white uppercase tracking-tight mb-2">Cognitive Glass</h4>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Ultra-responsive DOM execution. Resolving complex UI states through React Fiber tree diffing algorithms.
          </p>
        </motion.div>

        <motion.div 
          className="absolute top-[45%] right-[5%] md:right-[15%] w-64 bg-[var(--surface-0)] border-r-2 border-cyan-500 p-4 backdrop-blur-md text-right shadow-lg"
          style={{ opacity: hud2Opacity, x: hud2X }}
        >
          <div className="text-[10px] text-[var(--accent-muted)] font-mono tracking-widest mb-2 border-b border-cyan-900/50 pb-1 justify-end flex">LAYER_02 // LOGIC_CORE</div>
          <h4 className="text-xl font-black text-white uppercase tracking-tight mb-2">V8 Execution Engine</h4>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Asynchronous event loops. Memory allocation and garbage collection management.
          </p>
        </motion.div>

        <motion.div 
          className="absolute bottom-[20%] left-[5%] md:left-[15%] w-64 bg-[var(--surface-0)] border-l-2 border-slate-500 p-4 backdrop-blur-md shadow-lg"
          style={{ opacity: hud3Opacity, x: hud3X }}
        >
          <div className="text-[10px] text-[var(--text-low)] font-mono tracking-widest mb-2 border-b border-slate-800 pb-1">LAYER_03 // HARDWARE</div>
          <h4 className="text-xl font-black text-slate-200 uppercase tracking-tight mb-2">Metal Infrastructure</h4>
          <p className="text-xs text-slate-400 font-mono leading-relaxed">
            Bare-metal container orchestration. Persistent database clusters and TCP/UDP socket telemetry streams.
          </p>
        </motion.div>

        <div className="absolute bottom-[var(--mobile-nav-clearance)] left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-[10px] font-mono text-[var(--accent-muted)] tracking-widest uppercase md:bottom-10">
          <span>SCROLL_TO_DISSECT</span>
          <div className="h-4 w-px bg-gradient-to-b from-cyan-400 to-transparent animate-pulse md:h-12" />
        </div>

      </div>
    </div>
  );
};

export default function Wow() {
  return (
    <div className="site-page min-h-screen w-full text-slate-300 relative overflow-x-clip selection:bg-cyan-500/50 cursor-none">
      
      {/* 恢复并置于最底层的全局动能粒子系统 (多普勒效应背景) */}
      <NeuralMatrixCanvas />

      <div className="relative z-20 w-full mx-auto pb-24">
        
        {/* 头部标题区域 */}
        <div className="mx-auto max-w-6xl px-5 pb-7 pt-24 md:px-12 md:pt-32">
          <header>
            <h1 className="site-title text-[clamp(2rem,9vw,4.5rem)] md:text-[clamp(2rem,7.5vw,4.5rem)]">
              NEURAL <br className="md:hidden" />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-200 to-cyan-400">
                ARCHITECTURE
              </span>
            </h1>
          </header>
        </div>

        <div className="max-w-6xl mx-auto px-5 md:px-12">
          <OrbitalSkillMatrix />
        </div>

        <IsometricCoreUnpack />

      </div>
    </div>
  );
}
