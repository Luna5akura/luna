import { useEffect, useRef } from 'react';

const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;

const CustomCursor = () => {
  const headRef = useRef<HTMLDivElement>(null);
  const outlineRef = useRef<HTMLDivElement>(null);
  const trailRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const head = headRef.current;
    const outline = outlineRef.current;
    const trail = trailRef.current;
    if (!head || !outline || !trail) return;

    const mouse = { x: 0, y: 0 };
    const last = { ...mouse };
    const ring = { ...mouse, width: 32, height: 32, radius: 16 };
    let rect: DOMRect | undefined;
    let measure = false;
    let frame = 0;
    let visible = false;

    const render = () => {
      frame = 0;
      if (measure) {
        const target = document.elementFromPoint(mouse.x, mouse.y)?.closest('a, button, input, .cursor-magnetic');
        rect = target?.getBoundingClientRect();
        // Keep the small ring on large links such as full article cards.
        if (rect && (rect.width > 320 || rect.height > 110)) rect = undefined;
        outline.classList.toggle('is-locked', !!rect);
        measure = false;
      }

      const dx = mouse.x - last.x;
      const dy = mouse.y - last.y;
      const speed = Math.hypot(dx, dy);
      last.x = mouse.x;
      last.y = mouse.y;
      const scaleX = 1 + Math.min(speed * 0.04, 1.5);
      const scaleY = 1 - Math.min(speed * 0.015, 0.4);
      head.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0) translate(-50%,-50%) rotate(${Math.atan2(dy, dx)}rad) scale(${scaleX},${scaleY})`;

      // A short wake between the cursor and the easing ring, capped even on fast jumps.
      const offsetX = mouse.x - ring.x;
      const offsetY = mouse.y - ring.y;
      const length = rect ? 0 : Math.min(Math.hypot(offsetX, offsetY), 26);
      trail.style.transform = `translate3d(${mouse.x}px,${mouse.y}px,0) rotate(${Math.atan2(offsetY, offsetX)}rad) scaleX(${length / 26})`;

      const x = rect ? rect.left + rect.width / 2 : mouse.x;
      const y = rect ? rect.top + rect.height / 2 : mouse.y;
      const width = rect ? rect.width + 4 : 32;
      const height = rect ? rect.height + 4 : 32;
      ring.x = lerp(ring.x, x, 0.32);
      ring.y = lerp(ring.y, y, 0.32);
      ring.width = lerp(ring.width, width, 0.28);
      ring.height = lerp(ring.height, height, 0.28);
      ring.radius = lerp(ring.radius, rect ? 2 : 16, 0.28);
      outline.style.transform = `translate3d(${ring.x}px,${ring.y}px,0) translate(-50%,-50%)`;
      outline.style.width = `${ring.width}px`;
      outline.style.height = `${ring.height}px`;
      outline.style.borderRadius = `${ring.radius}px`;

      if (speed || Math.abs(ring.x - x) + Math.abs(ring.y - y)
          + Math.abs(ring.width - width) + Math.abs(ring.height - height) > 0.25) {
        frame = requestAnimationFrame(render);
      }
    };

    const schedule = () => {
      if (visible && !frame) frame = requestAnimationFrame(render);
    };
    const refresh = () => {
      measure = true;
      schedule();
    };
    const move = (event: MouseEvent) => {
      mouse.x = event.clientX;
      mouse.y = event.clientY;
      if (!visible) {
        visible = true;
        Object.assign(last, mouse);
        Object.assign(ring, mouse);
        measure = true;
        document.documentElement.classList.add('custom-cursor-active');
      }
      schedule();
    };
    const hide = () => {
      visible = false;
      cancelAnimationFrame(frame);
      frame = 0;
      document.documentElement.classList.remove('custom-cursor-active');
    };

    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mouseover', refresh);
    window.addEventListener('resize', refresh);
    window.addEventListener('scroll', refresh, { passive: true, capture: true });
    document.addEventListener('mouseleave', hide);
    document.addEventListener('visibilitychange', hide);
    return () => {
      hide();
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mouseover', refresh);
      window.removeEventListener('resize', refresh);
      window.removeEventListener('scroll', refresh, true);
      document.removeEventListener('mouseleave', hide);
      document.removeEventListener('visibilitychange', hide);
    };
  }, []);

  return (
    <div className="cyber-cursor pointer-events-none fixed inset-0 z-[9999]" aria-hidden="true">
      <div ref={trailRef} className="absolute -left-[26px] -top-px h-0.5 w-[26px] origin-right bg-gradient-to-l from-cyan-300/70 to-transparent" />
      <div ref={outlineRef} className="cyber-cursor-outline absolute left-0 top-0 border border-cyan-500/50" />
      <div ref={headRef} className="absolute left-0 top-0 h-1.5 w-1.5 rounded-full bg-cyan-300" />
    </div>
  );
};

export default CustomCursor;
