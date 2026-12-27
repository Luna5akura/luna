// src/components/BlogList.tsx
import { memo, useMemo, type MouseEvent } from 'react';
import { Post } from '@/types';
import { Link, useNavigationType, useViewTransitionState } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotionConfig } from 'framer-motion';
import { canTransition } from '@/lib/viewTransition';
import PostTitle from './PostTitle';
import SelectionIndicator from './SelectionIndicator';
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { cn } from "@/lib/utils";

function followPointer(event: MouseEvent<HTMLAnchorElement>) {
  const card = event.currentTarget;
  const box = card.getBoundingClientRect();
  const x = event.clientX - box.left;
  const y = event.clientY - box.top;
  card.style.setProperty('--mouse-x', `${x}px`);
  card.style.setProperty('--mouse-y', `${y}px`);
  card.style.setProperty('--pitch', `${(0.5 - y / box.height) * 3}deg`);
  card.style.setProperty('--yaw', `${(x / box.width - 0.5) * 1.6}deg`);
}

interface BlogListProps {
  posts: Post[];
  currentPage: number;
  direction: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  allowRichMotion: boolean;
}

const pageButton = 'page-button relative rounded-none bg-transparent text-[var(--text-mid)] hover:bg-cyan-950/50 hover:text-cyan-200';

export default memo(function BlogList({
  posts, currentPage, direction, totalPages, onPageChange, allowRichMotion,
}: BlogListProps) {
  const reduced = useReducedMotionConfig();
  const sharingTitle = useViewTransitionState("/posts/*");
  const restoringList = useNavigationType() === "POP" && sharingTitle;
  const visiblePages = useMemo(() => {
    // Reserve three interior numbers so the controls stay put at either end.
    const start = Math.max(2, Math.min(currentPage - 1, totalPages - 3));
    const rangeWithDots: (number | string)[] = [1];
    if (start > 2) rangeWithDots.push('...');
    for (let page = start; page < Math.min(start + 3, totalPages); page++) {
      rangeWithDots.push(page);
    }
    if (start + 3 < totalPages) rangeWithDots.push('...');
    if (totalPages > 1) rangeWithDots.push(totalPages);
    return rangeWithDots;
  }, [currentPage, totalPages]);

  return (
    <div>
      <div className="flex flex-col gap-3">
        {posts.map((post, index) => (
          <motion.div
            key={post.contentKey}
            initial={reduced || restoringList ? false : { opacity: 0, x: direction * 24, y: direction ? 0 : 22 }}
            whileInView={{ opacity: 1, x: 0, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.44, delay: reduced ? 0 : index * 0.055, ease: [0.22, 0.8, 0.28, 1] }}
          >
            <Link
              to={`/posts/${post.contentKey}`}
              state={{ fromArchive: true }}
              viewTransition={canTransition()}
              aria-label={post.title}
              onMouseMove={allowRichMotion ? followPointer : undefined}
              className={cn("group block md:scroll-mt-28", !reduced && "post-link")}
            >
              <div
                className={cn("site-panel relative flex items-center justify-between gap-4 px-4 py-5 transition-colors group-hover:border-[var(--line-cyan)] sm:px-7 sm:py-6", allowRichMotion && "post-surface")}
              >
                {allowRichMotion && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity group-hover:opacity-100"
                    style={{ background: 'radial-gradient(280px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), rgb(34 211 238 / 8%), transparent)' }}
                  />
                )}
                <div className="post-copy relative min-w-0">
                  <div className="mb-2.5 flex flex-wrap items-baseline gap-x-4 gap-y-1 text-[11px] uppercase tracking-wider sm:text-xs">
                    <span data-post-category className="text-[var(--accent-muted)]">{post.category}</span>
                    <time className="text-[var(--text-low)]">{post.date}</time>
                  </div>
                  <h3 className="text-xl font-bold uppercase leading-snug tracking-tight text-[var(--text-high)] transition-colors [overflow-wrap:anywhere] group-hover:text-white sm:text-2xl md:text-[1.7rem]">
                    <PostTitle post={post} />
                  </h3>
                </div>
                <ArrowUpRight aria-hidden className="hidden h-5 w-5 shrink-0 text-[var(--text-low)] transition-all duration-300 group-hover:text-cyan-300 group-focus-visible:text-cyan-300 sm:block" />
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      {totalPages > 1 && (
        <Pagination className="mt-6">
          <PaginationContent className="flex-wrap justify-center gap-1 sm:gap-2">
            <PaginationItem>
              <PaginationPrevious
                disabled={currentPage === 1}
                onClick={() => onPageChange(currentPage - 1)}
                className={pageButton}
              />
            </PaginationItem>
            {visiblePages.map((page, index) => typeof page === 'number' ? (
              <PaginationItem key={page}>
                <PaginationLink
                  aria-label={`Page ${page}`}
                  isActive={currentPage === page}
                  onClick={() => currentPage !== page && onPageChange(page)}
                  className={cn(
                    pageButton,
                    'h-10 w-8 sm:w-10',
                    currentPage === page && 'border-0 text-[var(--accent-cyan)] shadow-none'
                  )}
                >
                  {page}
                  {currentPage === page && (
                    <SelectionIndicator id="archive-page" className="inset-x-0 bottom-0 h-0.5 bg-[var(--accent-cyan)]" />
                  )}
                </PaginationLink>
              </PaginationItem>
            ) : (
              <PaginationItem key={`dots-${index}`} className="hidden sm:block">
                <PaginationEllipsis className="text-[var(--text-low)]" />
              </PaginationItem>
            ))}
            <PaginationItem>
              <PaginationNext
                disabled={currentPage === totalPages}
                onClick={() => onPageChange(currentPage + 1)}
                className={pageButton}
              />
            </PaginationItem>
          </PaginationContent>
        </Pagination>
      )}
    </div>
  );
});
