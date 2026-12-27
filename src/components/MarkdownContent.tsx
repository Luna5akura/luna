// src/components/MarkdownContent.tsx
import { memo, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { scrollToArticleAnchor } from '@/lib/articleNavigation';
import { motion, useScroll, useSpring } from 'framer-motion';

interface MarkdownContentProps {
  content: string;
}

export const MarkdownContent = memo(({ content }: MarkdownContentProps) => {
  const location = useLocation();
  const navigate = useNavigate();
  const reduceMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 200, damping: 25, mass: 0.5 });

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    // 外部链接
    const aElements = container.querySelectorAll('a[href^="http"]:not(.external-cyber-link)');
    aElements.forEach(a => {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
      a.classList.add('external-cyber-link');
    });
  }, [content]);

  // 段落揭示（升级为更柔和的数据流效果，包含表格支持）
  useEffect(() => {
    if (!containerRef.current) return;
    if (reduceMotion) return;
    const elements = containerRef.current.querySelectorAll(
      'p, h1, h2, h3, h4, li, blockquote, img, table, pre'
    );
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('sys-reveal-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -40px 0px", threshold: 0 }
    );
    elements.forEach(el => observer.observe(el));
    return () => observer.disconnect();
  }, [content, reduceMotion]);

  // 内部链接处理（保持原有极致优化）
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const handleInternalLinks = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;
      const href = target.getAttribute('href');
      if (href?.startsWith('#') && !href.startsWith('#/')) {
        e.preventDefault();
        let id = href.slice(1);
        try {
          id = decodeURIComponent(id);
        } catch {
          // A literal percent sign can be part of an anchor.
        }
        const element = document.getElementById(id);
        if (element) {
          // GPU 友好高亮
          if (!reduceMotion) element.animate([
            { filter: 'brightness(2.5)', transform: 'translateX(12px)', textShadow: '0 0 20px #22d3ee' },
            { filter: 'brightness(1)', transform: 'translateX(0)', textShadow: '0 0 0 transparent' }
          ], { duration: 1100, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' });

          const params = new URLSearchParams(location.search);
          params.set('scrollTo', id);
          if (params.toString() === location.search.slice(1)) scrollToArticleAnchor(element);
          else navigate(`${location.pathname}?${params.toString()}`, { replace: true, preventScrollReset: true, state: location.state });
        }
      }
    };
    container.addEventListener('click', handleInternalLinks);
    return () => container.removeEventListener('click', handleInternalLinks);
  }, [location, navigate, reduceMotion]);

  // URL 参数滚动
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const scrollToId = params.get('scrollTo');
    if (scrollToId) {
      const element = document.getElementById(scrollToId);
      if (element) scrollToArticleAnchor(element);
    }
  }, [location.search]);

  return (
    <>
      <style>{`
        .markdown-sys-container {
          font-family: 'Segoe UI', 'PingFang SC', 'Noto Sans SC', sans-serif;
          color: #cbd5e1;
          overflow-wrap: anywhere;
          line-height: 1.85;
          font-size: 1.05rem;
        }
        .markdown-sys-container > * + * {
          margin-top: 1.45rem;
        }
        .markdown-sys-container h1,
        .markdown-sys-container h2,
        .markdown-sys-container h3 {
          font-family: var(--font-mono);
          color: var(--text-high);
          font-weight: 700;
          letter-spacing: -0.025em;
          position: relative;
          padding-left: 0.85em;
          line-height: 1.3;
        }
        .markdown-sys-container h1,
        .markdown-sys-container h2 {
          margin-top: 3.4rem;
          margin-bottom: 1.2rem;
        }
        .markdown-sys-container h3,
        .markdown-sys-container h4 {
          margin-top: 2.4rem;
          margin-bottom: 0.9rem;
        }
        .markdown-sys-container > :is(h1,h2,h3):first-child,
        .markdown-sys-container > div:first-child > :first-child { margin-top: 0; }
        .markdown-sys-container :is(h1,h2,h3)::before {
          content: "";
          position: absolute;
          top: 0.48em;
          left: 0;
          width: 0.32em;
          height: 0.32em;
          border: 1px solid var(--accent-cyan);
        }
        .markdown-sys-container h1::before { background: var(--accent-cyan); }
        .markdown-sys-container h3::before { height: 1px; top: 0.65em; border-width: 1px 0 0; }
        .markdown-sys-container p,
        .markdown-sys-container li {
          letter-spacing: 0.01em;
        }
        .markdown-sys-container ul,
        .markdown-sys-container ol {
          padding-left: 1.25rem;
        }
        .markdown-sys-container hr {
          border: none;
          height: 1px;
          background: linear-gradient(90deg, transparent, rgba(34, 211, 238, 0.35), transparent);
          margin: 3rem 0;
        }

        .markdown-sys-container pre {
          background: var(--bg-void);
          border: 1px solid var(--line-soft);
          overflow-x: auto;
        }

        .markdown-sys-container [id] { scroll-margin-top: 5rem; }
        .markdown-sys-container [data-jump] { transition: none; }
        .markdown-sys-container img { max-width: 100%; height: auto; margin-inline: auto; }
        @media screen {
          .markdown-sys-container .math-section {
            content-visibility: auto;
            contain-intrinsic-block-size: auto var(--wide-height);
          }
          .markdown-sys-container .math-section > :first-child { margin-top: 0; }
          .markdown-sys-container .math-section > :last-child { margin-bottom: 0; }
        }
        @media screen and (max-width: 767px) {
          .markdown-sys-container .math-section {
            contain-intrinsic-block-size: auto var(--narrow-height);
          }
        }
        @media screen and (prefers-reduced-motion: no-preference) {
        /* 段落揭示 - 数据流效果 */
        .markdown-sys-container p:not(.sys-reveal-visible),
        .markdown-sys-container h1:not(.sys-reveal-visible),
        .markdown-sys-container h2:not(.sys-reveal-visible),
        .markdown-sys-container h3:not(.sys-reveal-visible),
        .markdown-sys-container h4:not(.sys-reveal-visible),
        .markdown-sys-container li:not(.sys-reveal-visible),
        .markdown-sys-container blockquote:not(.sys-reveal-visible),
        .markdown-sys-container img:not(.sys-reveal-visible),
        .markdown-sys-container table:not(.sys-reveal-visible),
        .markdown-sys-container pre:not(.sys-reveal-visible) {
          opacity: 0;
          transform: translateY(18px);
          transition: none;
        }
        .sys-reveal-visible {
          opacity: 1;
          transform: translateY(0);
          transition: 
            opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1),
            transform 0.9s cubic-bezier(0.16, 1, 0.3, 1);
        }

        }
        @media (max-width: 767px) {
          .markdown-sys-container { font-size: 1rem; }
          .markdown-sys-container h1 { font-size: clamp(1.45rem, 6.4vw, 2rem); }
          .markdown-sys-container h2 { font-size: 1.3rem; }
          .markdown-sys-container h3 { font-size: 1.1rem; }
          .markdown-sys-container :is(h1, h2, h3) { padding-left: 1.25rem; line-height: 1.28; }
        }

        .external-cyber-link {
          color: var(--accent-cyan);
          text-decoration: none;
          border-bottom: 1px dashed rgba(66, 220, 238, 0.4);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .external-cyber-link:hover {
          border-bottom-style: solid;
          background: rgba(66, 220, 238, 0.08);
        }

        /* ==================== 表格赛博终端风格 ==================== */
        .markdown-sys-container :not(.katex-display) > .katex {
          display: inline-block;
          max-width: 100%;
          vertical-align: middle;
          overflow-x: auto;
          overflow-y: hidden;
        }
        .markdown-sys-container .katex-display,
        .markdown-sys-container .table-scroll {
          overflow-x: auto;
          overflow-y: hidden;
          padding-block: 0.25em;
        }
        .markdown-sys-container table {
          overflow-wrap: normal;
          width: 100%;
          border-collapse: collapse;
          background: var(--bg-void) !important;
          border: 1px solid rgba(66, 220, 238, 0.25);
          border-radius: 2px;
          overflow-x: auto;
          margin: 2.5rem 0;
        }

        .markdown-sys-container th,
        .markdown-sys-container td {
          padding: clamp(0.6rem, 2vw, 1rem) clamp(0.75rem, 2vw, 1.25rem);
          border-bottom: 1px solid rgba(66, 220, 238, 0.15);
          text-align: left;
          vertical-align: top;
          font-size: 1.02rem;
          line-height: 1.7;
        }

        .markdown-sys-container th {
          background: rgba(66, 220, 238, 0.08);
          font-family: var(--font-mono);
          font-weight: 600;
          color: var(--text-high);
          text-transform: uppercase;
          letter-spacing: 0.5px;
          font-size: 0.95rem;
        }

        .markdown-sys-container tr:last-child td {
          border-bottom: none;
        }

        .markdown-sys-container tr:hover {
          background: rgba(66, 220, 238, 0.06);
        }

        /* 表格内多行 <br> 增强可读性 */
        .markdown-sys-container td br {
          display: block;
          margin: 0.4em 0;
          content: '';
        }
      `}</style>

      <motion.div
        style={{ scaleX: reduceMotion ? scrollYProgress : scaleX }}
        className="fixed top-0 left-0 w-full h-[2px] bg-[var(--accent-cyan)] origin-left z-[90] pointer-events-none will-change-transform"
      />

      {/* Only HTML rendered by scripts/articles.ts from the local post collection. */}
      <div
        className="markdown-sys-container relative w-full max-w-none"
        ref={containerRef}
        dangerouslySetInnerHTML={{ __html: content }}
      />
    </>
  );
});
MarkdownContent.displayName = 'MarkdownContent';
