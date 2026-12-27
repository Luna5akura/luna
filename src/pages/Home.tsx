// src/pages/Home.tsx
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useInView, useScroll, useTransform, useMotionValue, useSpring, useMotionTemplate, MotionValue } from 'framer-motion';
import { RotatingQuotes } from '@/components/RotatingQuotes';
import { HomeNavigation } from '@/components/Navbar';
import SignalTrace from '@/components/SignalTrace';
import SearchModal from '@/components/SearchModal';
import { posts } from '@/data/posts.generated';
import { CyberHero } from '@/components/CyberHero';
import { useGlobalShortcut } from '@/hooks/useGlobalShortcut';
import { useMotionPreference } from '@/hooks/useMotionPreference';
import { ChevronDown, Search } from 'lucide-react';

// Start loading the below-the-fold controls independently of the hero.
const PostArchive = React.lazy(() => import('@/components/PostArchive'));

const useCyberParallax = (enabled: boolean) => {
  const mouseX = useMotionValue(window.innerWidth / 2);
  const mouseY = useMotionValue(window.innerHeight / 2);

  useEffect(() => {
    if (!enabled) return;

    const handleOrientation = (e: DeviceOrientationEvent) => {
      if (e.gamma != null && e.beta != null) {
        mouseX.set((e.gamma + 90) * (window.innerWidth / 180));
        mouseY.set((e.beta + 90) * (window.innerHeight / 180));
      }
    };
    window.addEventListener('deviceorientation', handleOrientation);
    return () => window.removeEventListener('deviceorientation', handleOrientation);
  }, [enabled, mouseX, mouseY]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!enabled) return;
    mouseX.set(e.clientX);
    mouseY.set(e.clientY);
  }, [enabled, mouseX, mouseY]);

  const rotateX = useSpring(useTransform(mouseY,[0, typeof window !== 'undefined' ? window.innerHeight : 1000], enabled ? [5, -5] : [0, 0]), { stiffness: 200, damping: 30 });
  const rotateY = useSpring(useTransform(mouseX,[0, typeof window !== 'undefined' ? window.innerWidth : 1000], enabled ? [-5, 5] : [0, 0]), { stiffness: 200, damping: 30 });

  return { handleMouseMove, rotateX, rotateY, mouseX, mouseY };
};

const TitleLetter = React.memo(({
  char, index, mouseX, mouseY, titleY, time, enabled
}: {
  char: string; index: number; mouseX: MotionValue<number>; mouseY: MotionValue<number>; titleY: MotionValue<number>; time: MotionValue<number>; enabled: boolean;
}) => {
  const ref = useRef<HTMLSpanElement | null>(null);
  const z = useTransform(time, (t) => enabled ? Math.sin(t * 0.83 + index * 0.45) * 24 : 0);
  const y = useTransform(z, (v) => -v * 0.6);
  const light = useMotionValue(0);
  const baseCenter = useRef({ x: 0, y: 0 });

  useEffect(() => {
    if (!enabled) return;
    const updateBaseCenter = () => {
      if (!ref.current) return;
      const rect = ref.current.getBoundingClientRect();
      baseCenter.current.x = rect.left + window.scrollX + rect.width / 2;
      baseCenter.current.y = rect.top + window.scrollY + rect.height / 2 - titleY.get();
    };
    const frame = requestAnimationFrame(updateBaseCenter);
    window.addEventListener('resize', updateBaseCenter);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', updateBaseCenter);
    };
  }, [enabled, titleY]);

  const updateLight = useCallback(() => {
    if (baseCenter.current.x === 0 && baseCenter.current.y === 0) return;
    const mx = mouseX.get();
    const my = mouseY.get();
    const ty = titleY.get();
    const cx = baseCenter.current.x - window.scrollX;
    const cy = baseCenter.current.y - window.scrollY + ty;
    const dx = mx - cx;
    const dy = my - cy;
    const dist = Math.sqrt(dx * dx + dy * dy);
    light.set(Math.max(0, 1 - dist / 260));
  }, [mouseX, mouseY, titleY, light]);

  useEffect(() => {
    if (!enabled) {
      light.set(0);
      return;
    }
    const unsubs = [mouseX, mouseY, titleY].map((mv) => mv.on('change', updateLight));
    return () => {
      unsubs.forEach(unsub => unsub());
    };
  }, [enabled, light, mouseX, mouseY, titleY, updateLight]);

  const color = useTransform(light, (v) => {
    const r = Math.round(226 * (1 - v) + 44 * v);
    const g = Math.round(242 * (1 - v) + 208 * v);
    const b = Math.round(252 * (1 - v) + 235 * v);
    const alpha = 0.92 + v * 0.08;
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  });

  const shadow = useTransform(light, (v) => {
    if (v <= 0.02) return 'none';
    const blur = 8 + v * 22;
    const alpha = 0.1 + v * 0.36;
    let base = `0 0 ${blur}px rgba(6,182,212,${alpha}), 0 0 ${blur / 3}px rgba(255,255,255,${alpha * 0.6})`;
    if (v > 0.8) {
      const shift = (v - 0.8) * 12;
      base += `, -${shift}px 0px 4px rgba(58,120,255,0.55), ${shift}px 0px 4px rgba(66,220,238,0.65)`;
    }
    return base;
  });

  const brightness = useTransform(light, (v) => 1 + v * 0.2);

  return (
    <motion.span
      ref={ref}
      aria-hidden
      className="inline-block font-mono font-black uppercase tracking-normal leading-none select-none"
      style={{
        display: 'inline-block',
        transform: useMotionTemplate`translateZ(${z}px) translateY(calc(${y} * min(1px, 0.15vw)))`,
        color,
        textShadow: shadow,
        filter: useMotionTemplate`brightness(${brightness})`,
        transformOrigin: 'center center',
        paddingRight: char === ' ' ? '0.28em' : undefined,
      }}
    >
      {char === ' ' ? '\u00A0' : char}
    </motion.span>
  );
});

const Home: React.FC = () => {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  const selectedCategory = params.get('category');

  const { allowRichMotion, prefersReducedMotion } = useMotionPreference();
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const heroRef = useRef<HTMLElement>(null);
  const heroVisible = useInView(heroRef, { initial: true });
  const animateHero = !prefersReducedMotion && heroVisible && !isSearchVisible;

  // A single clock keeps all letters in phase and resumes where they paused.
  const titleTime = useMotionValue(0);
  useEffect(() => {
    if (!animateHero) return;
    let frame: number;
    const start = performance.now() - titleTime.get() * 1000;
    const tick = (now: number) => {
      titleTime.set((now - start) / 1000);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [animateHero, titleTime]);

  const { handleMouseMove, rotateX, rotateY, mouseX, mouseY } = useCyberParallax(animateHero && allowRichMotion);

  const allCategories = useMemo(() =>
    Array.from(new Set(posts.map((post) => post.category))),[]);

  const filteredPosts = useMemo(() => {
    return selectedCategory && selectedCategory !== 'All'
      ? posts.filter((post) => post.category === selectedCategory)
      : posts;
  }, [selectedCategory]);

  const contentRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: contentRef,
    offset: ['start end', 'end start'],
    layoutEffect: false,
  });

  const titleY = useTransform(scrollYProgress, [0, 1],[0, -250]);
  const titleZ = useTransform(scrollYProgress, [0, 1],[0, -100]);
  const titleOpacity = useTransform(scrollYProgress,[0, 0.5], [1, 0]);

  const titleText = 'LUNA WORLD';
  const titleWords = useMemo(() => {
    let offset = 0;
    return titleText.split(' ').map((word) => {
      const start = offset;
      offset += word.length + 1;
      return { word, start };
    });
  }, [titleText]);
  const openSearch = useCallback(() => {
    setIsSearchVisible(true);
  }, []);

  useGlobalShortcut('/', openSearch);
  useGlobalShortcut('Escape', () => setIsSearchVisible(false));

  return (
    <div
      className="min-h-screen w-full relative bg-[var(--bg-void)] text-[var(--text-high)] overflow-x-clip selection:bg-cyan-500/30 selection:text-cyan-200 cursor-none"
      onMouseMove={handleMouseMove}
    >
      <CyberHero allowRichMotion={animateHero} />

      <section ref={heroRef} className="relative min-h-[max(100svh,36rem)] md:min-h-[max(100svh,42rem)] w-full flex flex-col items-center justify-center z-20 px-5 pb-24 pt-16 perspective-[1400px] overflow-hidden sm:px-6 md:pb-36 md:pt-28">
        <motion.div
          style={prefersReducedMotion ? undefined : { y: titleY, z: titleZ, opacity: titleOpacity, rotateX, rotateY, transformStyle: "preserve-3d" }}
          className="text-center will-change-transform transform-gpu relative w-full max-w-6xl"
        >
          <div className="relative inline-block max-w-full" style={{ transform: "translateZ(60px)" }}>
            {animateHero && (
              <SignalTrace className="absolute inset-x-0 bottom-full mx-auto mb-6 h-4 text-cyan-300/75 sm:mb-8 sm:h-6" />
            )}
            <h1
              aria-label={titleText}
              className="font-mono font-black uppercase tracking-normal leading-[0.9] text-[clamp(2.25rem,15vw,11.5rem)] text-[var(--text-high)] sm:text-[clamp(2.5rem,15.5vw,11.5rem)]"
            >
              <span className="flex flex-wrap items-center justify-center gap-x-[0.25em] gap-y-2 md:gap-y-0" style={{ transformStyle: 'preserve-3d' }}>
                {titleWords.map(({ word, start }) => (
                  <span key={word} className="inline-flex items-center justify-center" style={{ transformStyle: 'preserve-3d' }}>
                    {Array.from(word).map((ch, i) => (
                      <TitleLetter key={`${word}-${i}`} char={ch} index={start + i} mouseX={mouseX} mouseY={mouseY} titleY={titleY} time={titleTime} enabled={animateHero} />
                    ))}
                  </span>
                ))}
              </span>
            </h1>
          </div>

          <div className="mt-9 flex justify-center sm:mt-12" style={{ transform: "translateZ(40px)" }}>
            <RotatingQuotes allowRichMotion={animateHero} />
          </div>
        </motion.div>

        <button
          type="button"
          data-animated={animateHero || undefined}
          aria-label="Scroll to archive"
          className="archive-link group absolute bottom-20 flex flex-col items-center gap-1 p-2 font-mono text-[11px] tracking-[0.2em] text-[var(--accent-muted)] transition-colors hover:text-cyan-200 md:bottom-24"
          onClick={() => {
            contentRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? 'instant' : 'smooth' });
            contentRef.current?.focus({ preventScroll: true });
          }}
        >
          <span>ARCHIVE</span>
          <ChevronDown aria-hidden className="h-4 w-4 transition-transform group-hover:translate-y-1" />
        </button>
      </section>

      <HomeNavigation />

      <div ref={contentRef} tabIndex={-1} className="site-page focus-visible:!outline-none relative z-20 min-h-[calc(100svh-10rem)] w-full border-t border-[var(--line-soft)] px-5 pb-16 pt-10 outline-none sm:px-6 md:px-10 md:pt-5 lg:px-12">
        <div className="pointer-events-none absolute inset-x-0 -top-16 h-16 bg-gradient-to-t from-[var(--bg-void)] to-transparent" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="archive-toolbar mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line-soft)] pb-5 md:sticky md:top-0 md:z-10 md:pt-5">
            <div className="flex items-baseline gap-3 md:gap-2 lg:gap-5">
              <h2 className="site-title text-[clamp(1.1rem,4vw,2rem)] md:text-[clamp(1rem,2.35vw,2rem)]">TRANSMISSIONS</h2>
              <span className="text-xs tabular-nums text-[var(--text-low)]" aria-label={`${filteredPosts.length} posts`}>
                {filteredPosts.length}
              </span>
            </div>
            <button
              type="button"
              onClick={openSearch}
              aria-label="Open search"
              className="site-control flex h-10 min-w-10 items-center justify-center gap-2 px-3"
            >
              <Search aria-hidden className="h-4 w-4" />
              <span className="hidden min-[370px]:inline">Search</span>
            </button>
          </div>

          <React.Suspense fallback={<div className="min-h-[40rem]" aria-busy="true" />}>
            <PostArchive category={selectedCategory} categories={allCategories} posts={filteredPosts} allowRichMotion={allowRichMotion} />
          </React.Suspense>
        </div>

        {isSearchVisible && (
          <SearchModal onClose={() => setIsSearchVisible(false)} posts={posts} />
        )}
      </div>
    </div>
  );
};

export default Home;
