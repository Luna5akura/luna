import { useLayoutEffect, useRef, type ReactNode } from 'react';
import { useViewTransitionState } from 'react-router-dom';
import type { Post } from '@/types';

// Give just the selected title its own layer, with the width of the actual text.
export default function PostTitle({ post, children }: { post: Post; children?: ReactNode }) {
  const moving = useViewTransitionState(encodeURI(`/posts/${post.contentKey}`));
  const title = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const node = title.current;
    if (!moving || !node) return;

    // ScrollRestoration runs first. A return to the hero should not pull the
    // heading down to a card below the viewport.
    const rect = node.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) node.setAttribute('data-shared-title', '');
    return () => node.removeAttribute('data-shared-title');
  }, [moving]);

  return (
    <span ref={title} className="block w-fit max-w-full">
      {children ?? post.title}
    </span>
  );
}
