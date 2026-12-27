// src/pages/Warp.tsx
import React, { useRef, useEffect, useState } from 'react';
import { motion, useReducedMotionConfig, useInView, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';

const portals =[
  { title: "Cameudis", url: "https://www.cameudis.com/", desc: "Murderous Utopia" },
  { title: "IceLava", url: "https://icelava.top", desc: "No Code No Life" },
  { title: "Twilight", url: "https://blog.iin0.cn/", desc: "Sound of Silence" },
  { title: "Sapium", url: "https://www.sapium.site", desc: "Thinking Space" },
];

type Portal = (typeof portals)[number];

// ==========================================
// 【顶级炫技点 1：原生 3D 透视跃迁引擎 (Software Warp Drive)】
// 纯数学计算 Z 轴深度衰减与 FOV 透视投影，实现超光速星流特效。
// ==========================================
const WarpDriveCanvas = ({ isHovered }: { isHovered: boolean }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = useInView(canvasRef);
  const reduced = useReducedMotionConfig();
  const hovered = useRef(isHovered);
  useEffect(() => { hovered.current = isHovered; }, [isHovered]);
  
  // 使用 ref 存储物理状态，避免触发 React 渲染
  const speedRef = useRef(0.5);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !visible) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = canvas.width = canvas.offsetWidth;
    let height = canvas.height = canvas.offsetHeight;
    
    const STAR_COUNT = 150;
    const FOV = 120;
    
    // 初始化 3D 坐标空间
    const stars = Array.from({ length: STAR_COUNT }, () => ({
      x: (Math.random() - 0.5) * width * 2,
      y: (Math.random() - 0.5) * height * 2,
      z: Math.random() * width,
      pz: 0 // 上一帧的 Z 坐标，用于绘制拖尾
    }));

    let animationId: number;
    let last = 0;

    const render = (now: number) => {
      if (!reduced) animationId = requestAnimationFrame(render);
      if (last && !reduced && now - last < 1000 / 30 - 0.5) return;
      const step = last ? Math.min(now - last, 64) * 0.06 : 1;
      last = now;
      // 动态速度平滑插值 (Lerp)：悬停时加速进入跃迁，离开时减速
      const targetSpeed = hovered.current ? 6 : 0.65;
      speedRef.current += (targetSpeed - speedRef.current) * 0.1;

      // 制造运动模糊残影
      ctx.fillStyle = hovered.current ? 'rgba(2, 5, 9, 0.3)' : 'rgba(2, 5, 9, 0.8)';
      ctx.fillRect(0, 0, width, height);

      const cx = width / 2;
      const cy = height / 2;

      stars.forEach(star => {
        star.pz = star.z;
        star.z -= speedRef.current * step;

        // 如果星星飞出屏幕后方，将其重置到极远处
        if (star.z < 1) {
          star.x = (Math.random() - 0.5) * width * 2;
          star.y = (Math.random() - 0.5) * height * 2;
          star.z = width;
          star.pz = width;
        }

        // 透视投影公式 (Perspective Projection): 2D = 3D * (FOV / Z)
        const scale = FOV / star.z;
        const x2d = cx + star.x * scale;
        const y2d = cy + star.y * scale;

        const pScale = FOV / star.pz;
        const px2d = cx + star.x * pScale;
        const py2d = cy + star.y * pScale;

        // 计算深度衰减不透明度
        const alpha = Math.min(1, (width - star.z) / width);
        
        ctx.beginPath();
        ctx.moveTo(px2d, py2d);
        ctx.lineTo(x2d, y2d);
        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`; // cyan-400
        
        // 跃迁状态下线条变粗
        ctx.lineWidth = hovered.current ? Math.max(0.5, (1 - star.z / width) * 3) : 0.5;
        ctx.stroke();
      });

    };

    render(performance.now());

    const resize = () => {
      width = canvas.width = canvas.offsetWidth;
      height = canvas.height = canvas.offsetHeight;
      if (reduced) render(performance.now());
    };
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
    };
  }, [visible, reduced]);

  return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full mix-blend-screen pointer-events-none z-0 opacity-60" />;
};

const WarpNode = ({ portal, index }: { portal: Portal, index: number }) => {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.a
      href={portal.url}
      target="_blank"
      rel="noreferrer"
      initial={{ opacity: 0, y: 9 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06, duration: 0.4, ease: 'easeOut' }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="site-panel group relative flex min-h-44 flex-col justify-between gap-6 overflow-hidden p-6 transition-colors hover:border-[var(--line-cyan)] md:min-h-52 md:p-8"
    >
      <WarpDriveCanvas isHovered={isHovered} />
      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <h2 className="site-title text-3xl transition-colors group-hover:text-white md:text-4xl">
            {portal.title}
          </h2>
          <ArrowUpRight aria-hidden className="h-5 w-5 text-[var(--accent-muted)] transition-colors group-hover:text-cyan-200" />
        </div>
        <p className="mt-2 text-sm text-[var(--text-mid)]">{portal.desc}</p>
      </div>
      <span className="relative text-xs text-[var(--accent-muted)] transition-colors group-hover:text-cyan-200">
        {portal.url}
      </span>
    </motion.a>
  );
};


// ==========================================
// 主导出组件：Warp Matrix
// ==========================================
const Warp: React.FC = () => {
  // 鼠标 3D 偏航探测器
  const containerRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotionConfig();
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const rotateX = useSpring(useTransform(mouseY, [-1, 1], [2, -2]), { stiffness: 150, damping: 20 });
  const rotateY = useSpring(useTransform(mouseX,[-1, 1], [-2, 2]), { stiffness: 150, damping: 20 });

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const { left, top, width, height } = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - left) / width * 2 - 1);
    mouseY.set((e.clientY - top) / height * 2 - 1);
  };

  const handleMouseLeave = () => {
    mouseX.set(0);
    mouseY.set(0);
  };

  return (
    <div className="site-page relative flex min-h-screen flex-col items-center overflow-hidden px-5 pb-24 pt-24 md:px-12 md:pt-32">
      <div className="relative z-10 mb-6 flex w-full max-w-5xl items-end justify-between border-b border-[var(--line-soft)] pb-5">
        <h1 className="site-title">WARP_GATES</h1>
      </div>

      {/* 3D 跃迁矩阵容器 */}
      <motion.div 
        ref={containerRef}
        onMouseMove={reduced ? undefined : handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={reduced ? undefined : { rotateX, rotateY, transformPerspective: 1500 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 w-full max-w-5xl relative z-10 will-change-transform"
      >
        {portals.map((portal, index) => (
          <WarpNode key={portal.title} portal={portal} index={index} />
        ))}
      </motion.div>
    </div>
  );
};

export default Warp;
