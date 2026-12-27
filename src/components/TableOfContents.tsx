// src/components/TableOfContents.tsx
import React, { useEffect, useState, useRef, useCallback } from "react";
import { Network, ChevronRight } from "lucide-react";
import { motion, useSpring } from "framer-motion";
import { cn } from "@/lib/utils";
import { scrollToArticleAnchor } from "@/lib/articleNavigation";

const HEADING_SELECTOR = ".markdown-sys-container h1, .markdown-sys-container h2, .markdown-sys-container h3, .markdown-sys-container h4, .markdown-sys-container h5, .markdown-sys-container h6";

// ==========================================
// 【数据结构定义】
// ==========================================
interface TocNode {
  id: string;
  text: string;
  level: number;
  children: TocNode[];
}

interface TableOfContentsProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  isMobile: boolean;
}

const TableOfContents: React.FC<TableOfContentsProps> = ({ 
  isOpen, 
  setIsOpen,
  isMobile 
}) => {
  const [toc, setToc] = useState<TocNode[]>([]);
  const initialized = useRef(false);
  
  const panelRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef(new Map<string, HTMLLIElement>());
  const cursorY = useSpring(0, { stiffness: 300, damping: 30, mass: 0.8 });

  useEffect(() => {
    if (!isOpen || initialized.current) return;
    initialized.current = true;
    const headers = Array.from(document.querySelectorAll(HEADING_SELECTOR));

    const nodes: TocNode[] = [];
    const stack: TocNode[] = [];

    headers.forEach((header) => {
      if (!header.id) return;

      const level = parseInt(header.tagName[1]);
      const node: TocNode = { id: header.id, text: header.textContent || "Untitled", level, children: [] };

      while (stack.length > 0 && stack[stack.length - 1].level >= level) {
        stack.pop();
      }

      if (stack.length === 0) {
        nodes.push(node);
      } else {
        stack[stack.length - 1].children.push(node);
      }
      stack.push(node);
    });

    setToc(nodes);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !toc.length) return;
    const headers = Array.from(document.querySelectorAll<HTMLElement>(HEADING_SELECTOR)).filter(el => el.id);
    const container = containerRef.current;
    if (!container || !headers.length) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let active: HTMLLIElement | undefined;
    let frame = 0;

    // Headings are in document order. Find the last one above the reading line.
    const sync = () => {
      frame = 0;
      let low = 0;
      let high = headers.length;
      while (low < high) {
        const mid = (low + high) >>> 1;
        if (headers[mid].getBoundingClientRect().top <= 110) low = mid + 1;
        else high = mid;
      }
      const item = itemRefs.current.get(headers[Math.max(0, low - 1)].id);
      if (!item || item === active) return;
      const top = item.getBoundingClientRect().top - container.getBoundingClientRect().top + container.scrollTop;
      if (reduce) cursorY.jump(top + 6);
      else cursorY.set(top + 6);
      container.scrollTo({ top: top - container.clientHeight / 2 + 14, behavior: reduce ? 'auto' : 'smooth' });
      active?.classList.remove('toc-item-active');
      item.classList.add('toc-item-active');
      active = item;
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(sync);
    };
    schedule();
    window.addEventListener('scroll', schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', schedule);
    };
  }, [toc, isOpen, cursorY]);

  const handleScrollTo = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    const article = target.closest('.markdown-sys-container');
    const panel = panelRef.current;
    // Keep the desktop panel open only if it fits beside the article.
    if (isMobile || (article && panel && panel.getBoundingClientRect().left < article.getBoundingClientRect().right)) {
      setIsOpen(false);
    }
    scrollToArticleAnchor(target);
  }, [isMobile, setIsOpen]);

  // 渲染单一节点的递归组件 (已完全剔除状态绑定)
  const TocItemRender = ({ node }: { node: TocNode }) => {
    const pl = node.level === 1 ? 'pl-2' : node.level === 2 ? 'pl-6' : 'pl-10';
    const levelClass = node.level === 1 ? "font-bold tracking-wider uppercase text-[13px]" : "";
    
    return (
      <li 
        ref={el => {
          if (el) {
            itemRefs.current.set(node.id, el);
          } else {
            itemRefs.current.delete(node.id);
          }
        }}
        className="relative py-1.5"
      >
        <button
          type="button"
          onClick={() => handleScrollTo(node.id)}
          title={node.text}
          className={cn(
            "toc-node-container group flex items-center cursor-pointer transition-colors duration-300 w-full relative z-10",
            pl
          )}
        >
          <span className={cn("truncate pr-2 text-left font-mono text-xs", levelClass)}>
            {node.text}
          </span>
        </button>
        
        {node.children.length > 0 && (
          <ul className="relative mt-1">
            {node.children.map(child => <TocItemRender key={child.id} node={child} />)}
          </ul>
        )}
      </li>
    );
  };

  return (
    <>
      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 3px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(8, 145, 178, 0.3); border-radius: 2px; }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(34, 211, 238, 0.8); }

        .toc-node-container { color: var(--text-mid); }
        .toc-node-container:hover { color: var(--accent-cyan-bright); }
        .toc-item-active > .toc-node-container { color: var(--accent-cyan); }
        nav[data-visible="true"] ~ main .toc-trigger {
          bottom: calc(7.5rem + env(safe-area-inset-bottom));
        }
      `}</style>

      {/* 侧边悬浮呼出按钮 */}
      <button
        aria-label="Table of contents"
        aria-expanded={isOpen}
        className={cn(
          "fixed right-0 z-40 flex h-11 w-11 items-center justify-end text-[var(--accent-cyan-bright)] transition-colors hover:text-white min-[1152px]:right-8",
          isMobile ? "toc-trigger bottom-[max(1.25rem,env(safe-area-inset-bottom))]" : "top-28",
          isOpen && "invisible"
        )}
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="flex h-10 w-8 items-center justify-center border border-r-0 border-[var(--line-cyan)] bg-[var(--surface-1)] min-[1152px]:w-10 min-[1152px]:border-r">
          <Network aria-hidden className="h-4 w-4" />
        </span>
      </button>

      <div
        ref={panelRef}
        aria-hidden={!isOpen}
        className={cn(
          "fixed z-[60] site-panel backdrop-blur-xl flex flex-col transition-all duration-500 will-change-transform transform-gpu",
          isMobile 
             ? "inset-x-0 bottom-0 border-b-0 h-[65vh]"
             : "top-28 right-8 rounded-sm w-72 max-h-[calc(100dvh-9rem)]"
        )}
        style={{
          transitionTimingFunction: 'cubic-bezier(0.16, 1, 0.3, 1)',
          transform: isOpen 
            ? "translateY(0) translateX(0)" 
            : isMobile ? "translateY(100%)" : "translateX(120%)",
          opacity: isOpen ? 1 : 0,
          pointerEvents: isOpen ? 'auto' : 'none',
        }}
      >
        <div className="p-4 border-b border-cyan-900/30 flex justify-between items-center bg-cyan-950/10">
          <span className="text-xs font-bold uppercase tracking-widest text-[var(--accent-cyan)]">
            Contents
          </span>
          <button 
            aria-label="Close table of contents"
            tabIndex={isOpen ? 0 : -1}
            onClick={() => setIsOpen(false)} 
            className="h-6 w-6 flex items-center justify-center rounded hover:bg-cyan-900/30 text-[var(--accent-muted)] hover:text-cyan-300 transition-colors"
          >
             <ChevronRight className={cn("h-4 w-4 transition-transform", isMobile ? "rotate-90" : "")} />
          </button>
        </div>

        <div className="relative flex min-h-0 flex-1 flex-col overflow-hidden p-2">
           <div 
             ref={containerRef}
             className="overflow-y-auto custom-scrollbar font-mono pr-2 relative"
           >
             {isOpen && toc.length > 0 && (
               <motion.div
                 className="absolute left-0 top-0 z-20 h-5 w-0.5 bg-cyan-400 pointer-events-none"
                 style={{ y: cursorY }}
               />
             )}
             <ul className="space-y-1 relative pb-2">
               {isOpen && toc.map(node => <TocItemRender key={node.id} node={node} />)}
             </ul>
             
             {isOpen && toc.length === 0 && (
               <p className="py-6 text-center text-xs text-[var(--text-low)]">No headings</p>
             )}
           </div>
        </div>
      </div>

      {isMobile && isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[55] transition-opacity duration-300"
          onClick={() => setIsOpen(false)}
        />
      )}
    </>
  );
};

export default TableOfContents;
