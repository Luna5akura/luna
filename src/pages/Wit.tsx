import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotionConfig, useMotionValue, useInView, useSpring } from 'framer-motion';
import { MapPin, TerminalSquare } from 'lucide-react';

// ==========================================
// 【顶级炫技点 1：纯手工 3D 软件渲染引擎 (Icosahedron Engine)】
// 抛弃 3D 引擎，手搓黄金分割比例的正二十面体三维坐标、
// 旋转矩阵、透视投影与顶点呼吸形变算法。
// ==========================================
const NeuralWireframe: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const visible = useInView(canvasRef);
  const reduced = useReducedMotionConfig();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !visible) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width = 400;
    const height = canvas.height = 400;

    // 数学之美：黄金分割率推导正二十面体顶点
    const phi = (1 + Math.sqrt(5)) / 2;
    const vertices = [[-1,  phi, 0], [ 1,  phi, 0], [-1, -phi, 0],[ 1, -phi, 0],
      [0, -1,  phi],[0,  1,  phi], [0, -1, -phi], [0,  1, -phi],[ phi, 0, -1], [ phi, 0,  1],[-phi, 0, -1], [-phi, 0,  1]
    ];

    // O(n^2) 寻找距离为 2 的顶点构建拓扑边
    const edges: [number, number][] =[];
    for (let i = 0; i < vertices.length; i++) {
      for (let j = i + 1; j < vertices.length; j++) {
        const dx = vertices[i][0] - vertices[j][0];
        const dy = vertices[i][1] - vertices[j][1];
        const dz = vertices[i][2] - vertices[j][2];
        if (Math.abs(dx*dx + dy*dy + dz*dz - 4) < 0.01) {
          edges.push([i, j]);
        }
      }
    }

    let angleX = 0;
    let angleY = 0;
    let time = 0;
    let animationId: number;
    let last = 0;

    const render = (now: number) => {
      if (!reduced) animationId = requestAnimationFrame(render);
      if (last && now - last < 1000 / 30 - 0.5) return;
      const step = last ? Math.min(now - last, 64) * 0.06 : 1;
      last = now;
      ctx.clearRect(0, 0, width, height);
      
      time += 0.016 * step;
      angleX += 0.0025 * step;
      angleY += 0.004 * step;

      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);

      // 投影后的 2D 坐标缓存
      const projected = vertices.map(v => {
        // 【形变算法】利用正弦波让几何体产生“生命呼吸感”
        const breathe = 1 + Math.sin(time + v[0]*v[1]) * 0.15;
        const x = v[0] * breathe;
        const y = v[1] * breathe;
        const z = v[2] * breathe;

        // 绕 X 轴旋转矩阵
        const y1 = y * cosX - z * sinX;
        const z1 = y * sinX + z * cosX;
        // 绕 Y 轴旋转矩阵
        const x2 = x * cosY + z1 * sinY;
        const z2 = -x * sinY + z1 * cosY;

        // 透视除法 (Perspective Divide)
        const fov = 300;
        const scale = fov / (fov + z2 * 50);
        
        return {
          x: width / 2 + x2 * 60 * scale,
          y: height / 2 + y1 * 60 * scale,
          z: z2,
          scale
        };
      });

      // 画家算法：根据 Z 轴深度对边进行排序渲染，产生真正的 3D 纵深感
      edges.sort((a, b) => {
        const zA = Math.min(projected[a[0]].z, projected[a[1]].z);
        const zB = Math.min(projected[b[0]].z, projected[b[1]].z);
        return zB - zA; 
      });

      edges.forEach(([i, j]) => {
        const p1 = projected[i];
        const p2 = projected[j];
        
        // Z 轴深度衰减：距离越远，线条越细且越透明
        const avgZ = (p1.z + p2.z) / 2;
        const alpha = Math.max(0.1, (1.5 - avgZ / 2) * 0.5);
        
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.strokeStyle = `rgba(34, 211, 238, ${alpha})`; // cyan-400
        ctx.lineWidth = Math.max(0.5, p1.scale * 1.5);
        ctx.stroke();

        // 为靠近屏幕的节点添加高亮光晕
        if (avgZ < 0) {
           ctx.beginPath();
           ctx.arc(p1.x, p1.y, 2, 0, Math.PI * 2);
           ctx.fillStyle = `rgba(239, 68, 68, ${alpha * 2})`; // red-500
           ctx.fill();
        }
      });

    };

    render(performance.now());
    return () => cancelAnimationFrame(animationId);
  }, [visible, reduced]);

  return <canvas ref={canvasRef} className="w-full h-full mix-blend-screen pointer-events-none drop-shadow-[0_0_15px_rgba(34,211,238,0.3)]" />;
};

const ClassifiedText = ({ text }: { text: string }) => {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const reduced = useReducedMotionConfig();
  const maskedText = text.replace(/[a-zA-Z0-9]/g, '█');
  
  // 使用 MotionValue 与 requestAnimationFrame 实现绝对性能的解密动画
  const displayText = useMotionValue(maskedText);

  useEffect(() => {
    let frame: number;
    let iteration = 0;
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$";
    const textChars = Array.from(text);
    
    const animate = () => {
      displayText.set(textChars.map((char, index) => {
        if (char === ' ') return ' ';
        if (!isUnlocked) return '█';
        if (index < iteration) return char;
        return index < iteration + 3 ? chars[Math.floor(Math.random() * chars.length)] : '█';
      }).join(""));

      if (isUnlocked && iteration < textChars.length) {
        iteration += 1;
        frame = requestAnimationFrame(animate);
      }
    };

    if (isUnlocked && reduced) {
      displayText.set(text);
    } else if (isUnlocked) {
      frame = requestAnimationFrame(animate);
    } else {
      displayText.set(maskedText);
    }

    return () => cancelAnimationFrame(frame);
  },[isUnlocked, text, maskedText, displayText, reduced]);

  return (
    <motion.span
      tabIndex={0}
      aria-label={text}
      onFocus={() => setIsUnlocked(true)}
      onBlur={() => setIsUnlocked(false)}
      onMouseEnter={() => setIsUnlocked(true)}
      onMouseLeave={() => setIsUnlocked(false)}
      className="cursor-crosshair transition-colors duration-300"
      style={{ color: isUnlocked ? '#cbd5e1' : '#1e293b' }} // 解锁后变为 slate-300，未解锁为极暗的 slate-800
    >
      <motion.span>{displayText}</motion.span>
    </motion.span>
  );
};

// ==========================================
// 主组件：Subject Dossier
// ==========================================
const Wit: React.FC = () => {
  const reduced = useReducedMotionConfig();
  const rotateX = useSpring(0, { damping: 20, stiffness: 100 });
  const rotateY = useSpring(0, { damping: 20, stiffness: 100 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    rotateX.set(-y / rect.height * 18);
    rotateY.set(x / rect.width * 20);
  };

  const handleMouseLeave = () => {
    rotateX.set(0);
    rotateY.set(0);
  };

  return (
    <div className="site-page relative flex min-h-screen flex-col items-center justify-center overflow-hidden px-5 pb-24 pt-24 text-center md:px-12 md:pt-28">
      
      <motion.div
        onMouseMove={reduced ? undefined : handleMouseMove}
        onMouseLeave={handleMouseLeave}
        initial={{ scale: 0.985, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="site-panel relative z-10 flex w-full max-w-5xl flex-col md:flex-row"
      >
        <div className="w-full md:w-5/12 border-b md:border-b-0 md:border-r border-[var(--line-soft)] p-5 sm:p-8 flex flex-col items-center justify-center relative overflow-hidden">
           
           <motion.div
             className="relative mb-4 h-48 w-48"
             style={reduced ? undefined : { rotateX, rotateY, transformPerspective: 680 }}
           >
             <NeuralWireframe />
           </motion.div>

           <div className="w-full text-left">
             <h1 className="site-title mb-3 text-2xl lg:text-3xl">SUBJECT: LUNA</h1>
             <div className="text-[10px] font-mono text-[var(--accent-muted)] tracking-[0.2em] mb-4 flex flex-col gap-1">
               <span>CLASS: S-TIER_ANOMALY</span>
               <span className="flex items-center gap-1"><MapPin className="w-3 h-3"/> TOKYO, JAPAN // 2026</span>
             </div>
           </div>
        </div>

        {/* 右侧：高度机密解密档案 */}
        <div className="w-full md:w-7/12 p-5 sm:p-8 lg:p-12 text-left flex flex-col justify-between">
           
           <div className="flex flex-wrap justify-between gap-2 items-center mb-8 text-[10px] font-mono text-[var(--text-mid)] uppercase tracking-widest border-b border-cyan-900/20 pb-2">
             <span className="flex items-center gap-2"><TerminalSquare className="w-3 h-3 text-cyan-500"/> DOSSIER_LOG_2026</span>
           </div>

           <div className="font-mono text-sm leading-8 text-slate-300">
             <p className="mb-6 flex items-start">
               <span className="text-cyan-500 font-bold mr-2">&gt;</span>
               <ClassifiedText text="Subject identified as core architect of LUNA_PROTOCOL." />
             </p>
             <p className="mb-6 flex items-start">
               <span className="text-cyan-500 font-bold mr-2">&gt;</span>
               <ClassifiedText text="Current whereabouts unknown. Last traced to the AP-NORTHEAST-1 subnet." />
             </p>
             <p className="mb-6 flex items-start">
               <span className="text-cyan-500 font-bold mr-2">&gt;</span>
               <span className="font-bold text-[var(--text-high)]">Love is murderous utopia.</span>
             </p>
             <p className="mb-6 flex items-start">
               <span className="text-cyan-500 font-bold mr-2">&gt;</span>
               <ClassifiedText text="End of transmission. Memory wipe initiated." />
             </p>
           </div>

           <p className="text-xs text-[var(--text-low)]">Hover or tap to reveal</p>
        </div>

      </motion.div>
    </div>
  );
};

export default Wit;
