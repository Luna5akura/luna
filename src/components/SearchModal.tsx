// src/components/SearchModal.tsx
import React, { useEffect, useRef, useState, useMemo, useDeferredValue } from 'react';
import { useNavigate } from 'react-router-dom';
import { createPortal } from 'react-dom';
import { usePostSearch } from '@/hooks/usePostSearch';
import { Terminal, CornerDownLeft, X } from "lucide-react";
import { Post } from '@/types';
import { cn } from "@/lib/utils";
import { motion, useReducedMotionConfig } from 'framer-motion';
import { canTransition } from '@/lib/viewTransition';
import PostTitle from './PostTitle';
import SelectionIndicator from './SelectionIndicator';

interface SearchModalProps {
  onClose: () => void;
  posts: Post[];
}

interface SearchResult {
  post: Post;
  excerpt: string;
  score: number;
}

const MAX_SEARCH_RESULTS = 15;

const insertTopResult = (results: SearchResult[], result: SearchResult) => {
  const insertIndex = results.findIndex((current) => result.score > current.score);

  if (insertIndex === -1) {
    if (results.length < MAX_SEARCH_RESULTS) results.push(result);
    return;
  }

  results.splice(insertIndex, 0, result);
  if (results.length > MAX_SEARCH_RESULTS) results.length = MAX_SEARCH_RESULTS;
};

const SearchModal: React.FC<SearchModalProps> = ({ onClose, posts }) => {
  const reduced = useReducedMotionConfig();
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const inputRef = useRef<HTMLInputElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const resultRefs = useRef<Array<HTMLDivElement | null>>([]);
  
  const [focusedKey, setFocusedKey] = useState<string>();
  const [isExiting, setIsExiting] = useState(false); 

  const deferredTerm = useDeferredValue(searchTerm);

  const term = deferredTerm.trim().toLowerCase();
  const titles = useMemo(() => {
    const hits = new Map<string, number>();
    if (term) {
      for (const post of posts) {
        const index = post.title.toLowerCase().indexOf(term);
        if (index >= 0) hits.set(post.contentKey, index);
      }
    }
    return hits;
  }, [posts, term]);
  const { matches, loading, failed } = usePostSearch(term, titles);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const overflow = document.body.style.overflow;
    inputRef.current?.focus({ preventScroll: true });
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, []);

  const searchResults = useMemo(() => {
    const results: SearchResult[] = [];
    if (!term) return results;
    for (const post of posts) {
      const titleIndex = titles.get(post.contentKey) ?? -1;
      const match = matches?.[post.contentKey];
      if (titleIndex < 0 && !match) continue;
      // Keep matches deep inside long posts searchable, below title hits.
      const score = (titleIndex >= 0 ? 1000 - titleIndex : 0)
        + (match && match.position >= 0 ? Math.max(1, 100 - match.position * 0.01) : 0);
      insertTopResult(results, {
        post,
        excerpt: titleIndex >= 0 ? post.excerpt || match?.excerpt || `${post.category} · ${post.date}` : match?.excerpt ?? '',
        score,
      });
    }
    return results;
  }, [term, matches, posts, titles]);

  const focusedIndex = searchResults.findIndex(({ post }) => post.contentKey === focusedKey);

  const openResult = (post: Post) => {
    // Keep the dialog visible until its selected title has been captured.
    void navigate(`/posts/${post.contentKey}`, { viewTransition: canTransition() });
  };

  const handleClose = () => {
    setIsExiting(true);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFocusedKey(undefined);
    setSearchTerm(e.target.value);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Tab') {
      e.preventDefault();
      const destination = e.target === inputRef.current ? closeRef : inputRef;
      destination.current?.focus();
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      handleClose();
      return;
    }

    if (e.target === inputRef.current && searchResults.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (focusedIndex + 1) % searchResults.length;
        setFocusedKey(searchResults[next].post.contentKey);
        resultRefs.current[next]?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'nearest' });
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = focusedIndex <= 0 ? searchResults.length - 1 : focusedIndex - 1;
        setFocusedKey(searchResults[prev].post.contentKey);
        resultRefs.current[prev]?.scrollIntoView({ behavior: reduced ? 'instant' : 'smooth', block: 'nearest' });
      }
      if (e.key === 'Enter' && searchResults[focusedIndex]) {
        e.preventDefault();
        openResult(searchResults[focusedIndex].post);
      }
    }
  };

  // ==========================================
  // 【极致优化点 3：正则引擎原子级缓存 (Regex Engine Atomic Cache)】
  // 原代码在每次渲染单独的摘要匹配片段时，都会 new RegExp() 一次。
  // 在渲染多条数据时，这意味着几十次高频正侧实例构建。我们将其提纯为单例驱动！
  // ==========================================
  const highlightRegex = useMemo(() => {
     if (!deferredTerm.trim()) return null;
     const escaped = deferredTerm.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
     return new RegExp(`(${escaped})`, 'gi');
  }, [deferredTerm]);

  const highlight = (text: string) => {
    if (!highlightRegex || !text) return <>{text}</>;
    
    // 复用全局正则
    const parts = text.split(highlightRegex);
    return (
      <>
        {parts.map((part, i) => 
          part.toLowerCase() === term ? (
            <span key={i} className="text-[var(--accent-cyan)] font-bold">
              {part}
            </span>
          ) : (
            <span key={i}>{part}</span>
          )
        )}
      </>
    );
  };

  const transitions = {
    initial: { opacity: 0, y: -6 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -6 },
  };

  return createPortal(
    <div
      role="dialog" aria-modal="true" aria-label="Search posts"
      onKeyDown={handleKeyDown}
      className="fixed inset-0 bg-[rgb(3_7_14_/_82%)] backdrop-blur-md flex items-start justify-center pt-[10dvh] sm:pt-[15dvh] z-[200]"
      onClick={handleClose}
    >
      <style>{`
        .search-input:focus-visible { outline: none; }
        .terminal-scrollbar::-webkit-scrollbar { width: 4px; }
        .terminal-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .terminal-scrollbar::-webkit-scrollbar-thumb { background: rgba(34,211,238,0.2); }
        .terminal-scrollbar::-webkit-scrollbar-thumb:hover { background: rgba(34,211,238,0.8); }
      `}</style>

      <motion.div 
        initial="initial"
        animate={isExiting ? "exit" : "animate"}
        variants={transitions}
        transition={{ duration: reduced ? 0 : 0.16 }}
        onAnimationComplete={() => { if (isExiting) onClose(); }}
        className="site-panel relative mx-4 flex max-h-[80dvh] w-full max-w-3xl flex-col sm:max-h-[70dvh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-4 py-4 sm:px-6 sm:py-5 border-b border-cyan-900/30 bg-cyan-950/10 relative z-40">
          <Terminal className="w-5 h-5 shrink-0 text-cyan-400" />
          <input
            ref={inputRef}
            type="text"
            spellCheck={false}
            aria-label="Search posts"
            placeholder="Search posts…"
            className="search-input min-w-0 flex-1 border-0 border-b border-transparent bg-transparent px-1 text-base sm:text-xl font-mono text-cyan-50 placeholder:text-[var(--text-low)] focus:border-cyan-400 focus:ring-0 tracking-wider caret-cyan-400"
            value={searchTerm}
            onChange={handleInputChange}
            role="combobox" aria-controls="search-results" aria-expanded={searchResults.length > 0}
            aria-activedescendant={focusedIndex >= 0 ? `result-${focusedIndex}` : undefined}
          />
          <button ref={closeRef} type="button" aria-label="Close search" onClick={handleClose} className="flex items-center gap-2 text-[10px] font-mono text-cyan-500 hover:text-cyan-200">
            <X className="h-6 w-6 sm:hidden" />
            <span className="hidden sm:block border border-cyan-900/50 px-1.5 py-0.5 rounded">ESC</span>
          </button>
        </div>

        {(loading || failed) && (
          <div className="border-b border-cyan-900/20 bg-cyan-950/10 px-6 py-2 text-[10px] font-mono uppercase tracking-[0.24em] text-[var(--accent-muted)]">
            {failed ? 'Full-text search unavailable. Showing title matches.' : 'Scanning full text…'}
          </div>
        )}
        
        <motion.div layoutScroll className="overflow-y-auto empty:hidden p-2 terminal-scrollbar bg-transparent relative z-40">
          {searchResults.length > 0 ? (
            <div className="space-y-1" id="search-results" role="listbox" aria-label="Matching posts">
              {searchResults.map((result, index) => (
                <div
                  key={result.post.contentKey}
                  id={`result-${index}`} role="option" aria-selected={focusedIndex === index}
                  ref={(el) => (resultRefs.current[index] = el)}
                  className="relative isolate flex flex-col p-3 sm:p-4 cursor-pointer"
                  onClick={() => openResult(result.post)}
                  onMouseEnter={() => setFocusedKey(result.post.contentKey)}
                >
                  {focusedIndex === index && (
                    <SelectionIndicator
                      id="search-result"
                      className="inset-0 -z-10 border-l-2 border-cyan-400 bg-cyan-950/40"
                    />
                  )}
                  <div className="mb-1.5 flex items-center justify-between gap-3">
                    <span className="min-w-0 text-base font-bold tracking-tight text-[var(--text-high)] [overflow-wrap:anywhere] sm:text-lg">
                      <PostTitle post={result.post}>{highlight(result.post.title)}</PostTitle>
                    </span>
                    <CornerDownLeft aria-hidden className={cn("h-4 w-4 shrink-0 text-cyan-400", focusedIndex !== index && "invisible")} />
                  </div>
                  <div className="line-clamp-2 text-sm leading-relaxed text-[var(--text-mid)] [overflow-wrap:anywhere]">
                    {highlight(result.excerpt)}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            term && !loading && !failed && (
              <p className="py-10 text-center text-sm text-[var(--text-mid)]">No matching posts</p>
            )
          )}
        </motion.div>

        <div className="flex justify-between gap-4 border-t border-[var(--line-soft)] px-5 py-3 text-xs text-[var(--text-low)] sm:px-6">
          <span role="status">
            {term ? `${searchResults.length} ${searchResults.length === 1 ? 'result' : 'results'}` : 'Search titles and full text'}
          </span>
          <span className="hidden sm:block">↑ ↓ Select &nbsp; ↵ Open</span>
        </div>
      </motion.div>
    </div>,
    document.body
  );
};

export default SearchModal;
