let cancelJump: (() => void) | undefined;

export function scrollToArticleAnchor(target: HTMLElement) {
  cancelJump?.();
  const article = target.closest('.markdown-sys-container');
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const distance = Math.abs(target.getBoundingClientRect().top);
  if (!article?.querySelector('.math-section') || distance < window.innerHeight) {
    target.scrollIntoView({ behavior: reduce ? 'instant' : 'smooth' });
    return;
  }

  // Jump across distant sections without laying out each intermediate formula.
  // Nearby equations and fonts can still change height as the viewport settles.
  target.classList.add('sys-reveal-visible');
  target.dataset.jump = '';
  const align = () => target.scrollIntoView({ behavior: 'instant' });
  let frame = 0;
  const observer = new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(align);
  });
  const events = new AbortController();
  const stop = () => {
    events.abort();
    observer.disconnect();
    cancelAnimationFrame(frame);
    window.clearTimeout(timer);
    delete target.dataset.jump;
    cancelJump = undefined;
  };
  const timer = window.setTimeout(stop, 1500);
  for (const event of ['wheel', 'touchstart', 'pointerdown', 'keydown']) {
    window.addEventListener(event, stop, { passive: true, signal: events.signal });
  }
  cancelJump = stop;
  observer.observe(article);
  align();
}
