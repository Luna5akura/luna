// src/pages/PostDetails.tsx
import { useRef, useState } from 'react';
import { Link, useLoaderData, useLocation, useNavigate } from 'react-router-dom';
import TableOfContents from '@/components/TableOfContents';
import { MarkdownContent } from '@/components/MarkdownContent';
import 'katex/dist/katex.min.css';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { useInView } from 'framer-motion';
import { CornerUpLeft } from 'lucide-react';
import { canTransition } from '@/lib/viewTransition';
import type { loadPost } from '@/lib/loadPost';

function MissingArticle() {
  return (
    <div className="site-page flex min-h-screen flex-col items-center justify-center gap-6 px-6">
      <h1 className="site-title text-3xl">Post not found</h1>
      <Link to="/" viewTransition={canTransition()} className="site-control px-5 py-3">
        Back to World
      </Link>
    </div>
  );
}

function PostDetails() {
  const data = useLoaderData<typeof loadPost>();
  const navigate = useNavigate();
  const location = useLocation();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const titleVisible = useInView(titleRef, { initial: true });
  const [isTocOpen, setIsTocOpen] = useState(false);
  const isMobile = useMediaQuery('(max-width: 1023px)');

  if (!data) return <MissingArticle />;

  const { post, article } = data;
  const minutes = Math.max(1, Math.ceil(article.length / 400));
  const summary = post.excerpt || article.summary;

  return (
    <div className="site-page relative min-h-screen w-full text-slate-300">
      <div className="relative z-10 mx-auto max-w-5xl px-5 pb-24 pt-12 sm:px-6 md:pt-28">
        <header className="mb-8 md:mb-10">
          <div className="mb-5 flex flex-wrap items-center gap-x-5 gap-y-3 font-mono text-xs uppercase tracking-wider">
            <Link
              to="/"
              viewTransition={canTransition()}
              aria-label="Back to World"
              onClick={event => {
                if (location.state?.fromArchive && event.button === 0 && !event.ctrlKey &&
                    !event.metaKey && !event.altKey && !event.shiftKey) {
                  event.preventDefault();
                  void navigate(-1);
                }
              }}
              className="inline-flex items-center gap-2 py-1 text-[var(--text-mid)] transition-colors hover:text-cyan-200"
            >
              <CornerUpLeft aria-hidden className="h-4 w-4" />
              World
            </Link>
            <span data-post-category className="text-[var(--accent-cyan)]">{post.category}</span>
          </div>

          <h1
            ref={titleRef}
            data-shared-title={titleVisible || undefined}
            className="site-title w-fit max-w-4xl text-balance text-[clamp(1.7rem,5vw,3.5rem)] leading-[1.14]"
          >
            {post.title}
          </h1>
          {summary && summary !== post.title && (
            <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--text-mid)] [overflow-wrap:anywhere] md:text-base">
              {summary}
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs tracking-wide text-[var(--text-low)]">
            <time>{post.date}</time>
            <span>{minutes} min read</span>
            {post.author && post.author !== 'Anonymous' && <span>{post.author}</span>}
          </div>
        </header>

        <article className="site-panel relative overflow-hidden px-4 py-6 sm:px-6 md:px-8 md:py-10">
          <div className="
              prose prose-invert prose-lg max-w-none
              prose-headings:font-bold prose-headings:tracking-tight prose-headings:uppercase
              prose-h1:text-cyan-50 prose-h2:text-cyan-100 prose-h3:text-cyan-200
              prose-p:text-slate-300 prose-p:leading-[1.8] prose-p:font-sans
              prose-a:text-cyan-400 prose-a:no-underline hover:prose-a:text-cyan-300
              prose-pre:bg-[#020617] prose-pre:border prose-pre:border-cyan-900/30 prose-pre:rounded-sm
              prose-blockquote:border-l-4 prose-blockquote:border-cyan-500 prose-blockquote:bg-cyan-950/20 prose-blockquote:py-1 prose-blockquote:px-4 prose-blockquote:text-slate-400 prose-blockquote:font-mono prose-blockquote:not-italic
              prose-img:rounded-sm prose-img:border prose-img:border-white/10
              prose-code:text-cyan-200 prose-code:bg-cyan-950/40 prose-code:px-1.5 prose-code:py-0.5 prose-code:rounded-sm prose-code:font-mono prose-code:before:content-none prose-code:after:content-none
              marker:text-cyan-500
          ">
              <MarkdownContent content={article.html} />
          </div>
        </article>
      </div>

      <TableOfContents
        key={post.contentKey}
        isOpen={isTocOpen}
        setIsOpen={setIsTocOpen}
        isMobile={isMobile}
      />
    </div>
  );
};

export default PostDetails;
