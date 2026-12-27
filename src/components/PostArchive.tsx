import { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { useLocation, useNavigate, useNavigationType } from 'react-router-dom';
import type { Post } from '@/types';
import { useReducedMotionConfig } from 'framer-motion';
import BlogList from './BlogList';
import Sidebar from './Sidebar';

const PAGE_SIZE = 5;

interface PageProps {
  posts: Post[];
  allowRichMotion: boolean;
}

function PagedPosts({ posts, allowRichMotion }: PageProps) {
  const { search, state } = useLocation();
  const navigate = useNavigate();
  const returning = useNavigationType() === 'POP';
  const reduced = useReducedMotionConfig();
  const listRef = useRef<HTMLDivElement>(null);
  const totalPages = Math.ceil(posts.length / PAGE_SIZE);
  const page = Math.max(1, Math.min(state?.archivePage ?? 1, totalPages));
  const direction = returning ? 0 : state?.direction ?? 0;
  const pagePosts = useMemo(() => posts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE), [page, posts]);
  const handlePageChange = useCallback((next: number) => {
    // Replace this entry so Back from an article restores the same five cards.
    void navigate({ pathname: '/', search }, {
      replace: true,
      preventScrollReset: true,
      state: { archivePage: next, direction: Math.sign(next - page) },
    });
  }, [navigate, page, search]);

  // A category change remounts this list. Keep its first card below the sticky toolbar.
  useEffect(() => {
    if (returning) return;
    const list = listRef.current;
    if (list && list.getBoundingClientRect().top < parseFloat(getComputedStyle(list).scrollMarginTop)) {
      list.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
    }
  }, [page, reduced, returning]);

  return (
    <div ref={listRef} className="w-full min-w-0 flex-1 scroll-mt-6 md:scroll-mt-28">
      {posts.length > 0 ? (
        <BlogList
          posts={pagePosts}
          currentPage={page}
          direction={direction}
          totalPages={totalPages}
          onPageChange={handlePageChange}
          allowRichMotion={allowRichMotion}
        />
      ) : (
        <p className="py-16 text-center text-sm text-[var(--text-mid)]">No posts in this category</p>
      )}
    </div>
  );
}

interface ArchiveProps extends PageProps {
  categories: string[];
  category: string | null;
}

export default memo(function PostArchive({ category, categories, posts, allowRichMotion }: ArchiveProps) {
  return (
    <div className="flex flex-col items-start gap-6 lg:flex-row lg:gap-10 xl:gap-12">
      <div className="w-full shrink-0 lg:sticky lg:top-28 lg:w-64 xl:w-72">
        <Sidebar categories={categories} selectedCategory={category} />
      </div>
      <PagedPosts key={category} posts={posts} allowRichMotion={allowRichMotion} />
    </div>
  );
});
