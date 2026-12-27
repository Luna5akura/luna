import { useCallback, useEffect, useRef, useState, type PointerEvent } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion, useInView, useReducedMotionConfig } from 'framer-motion';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { cn } from '@/lib/utils';
import { canTransition } from '@/lib/viewTransition';
import { navRoutes } from '@/routes/siteRoutes';
import SelectionIndicator from './SelectionIndicator';

const localTime = () => new Date().toTimeString().slice(0, 8);

function LocalClock() {
  const ref = useRef<HTMLTimeElement>(null);
  const visible = useInView(ref, { initial: true });
  const [time, setTime] = useState(localTime);
  const reduced = useReducedMotionConfig();

  useEffect(() => {
    if (!visible) return;
    setTime(localTime());
    const timer = window.setInterval(() => setTime(localTime()), 1000);
    return () => window.clearInterval(timer);
  }, [visible]);

  return (
    <div className="flex items-center gap-3 text-xs tabular-nums tracking-widest text-[var(--accent-muted)]">
      {!reduced && <span aria-hidden className="clock-radar" style={{ animationPlayState: visible ? 'running' : 'paused' }} />}
      <time ref={ref}>{time}</time>
    </div>
  );
}

function followNavPointer(event: PointerEvent<HTMLAnchorElement>) {
  if (event.pointerType !== 'mouse') return;
  const link = event.currentTarget;
  const box = link.getBoundingClientRect();
  link.style.setProperty('--nav-x', `${(event.clientX - box.left - box.width / 2) * 0.16}px`);
  link.style.setProperty('--nav-y', `${(event.clientY - box.top - box.height / 2) * 0.12}px`);
}

function NavItems({ position }: { position: 'header' | 'dock' | 'mobile' }) {
  const { pathname } = useLocation();
  const reduced = useReducedMotionConfig();
  const [preview, setPreview] = useState<string | null>(null);
  const current = pathname.startsWith('/posts/') ? '/' : pathname;
  const target = reduced ? current : preview ?? current;

  return (
    <div
      className="grid grid-cols-5 md:flex md:items-center md:gap-1"
      onPointerLeave={() => setPreview(null)}
      onBlur={() => setPreview(null)}
    >
      {navRoutes.map(({ label, path }) => (
        <NavLink
          key={path}
          to={path}
          viewTransition={pathname !== path && canTransition()}
          aria-label={label}
          onPointerEnter={event => {
            if (!reduced && event.pointerType === 'mouse') setPreview(path);
          }}
          onPointerMove={reduced ? undefined : followNavPointer}
          onFocus={event => {
            if (!reduced && event.currentTarget.matches(':focus-visible')) setPreview(path);
          }}
          className={cn(
            'nav-item relative flex min-h-11 items-center justify-center px-1 text-[0.64rem] font-bold uppercase tracking-wider transition-colors hover:text-cyan-100 md:px-3 md:text-xs md:tracking-[0.15em] lg:px-5',
            current === path ? 'text-[var(--accent-cyan)]' : 'text-[var(--text-mid)]'
          )}
        >
          <span className="nav-caption">{label}</span>
          {path === target && (
            <SelectionIndicator
              id={`nav-${position}`}
              className="nav-marker inset-x-2 bottom-0 h-0.5 bg-[var(--accent-cyan)] md:inset-x-4"
            />
          )}
        </NavLink>
      ))}
    </div>
  );
}

function MobileDock({ pinned }: { pinned: boolean }) {
  const reduced = useReducedMotionConfig();
  const [revealed, setRevealed] = useState(true);
  const visible = pinned || revealed;
  const hideTimer = useRef<number>();
  const dock = useRef<HTMLElement>(null);

  const reveal = useCallback(() => {
    if (pinned) return;
    setRevealed(true);
    window.clearTimeout(hideTimer.current);
    if (dock.current?.querySelector(':focus-visible')) return;
    hideTimer.current = window.setTimeout(() => setRevealed(false), 1800);
  }, [pinned]);

  useEffect(() => {
    if (pinned) return;
    reveal();
    window.addEventListener('scroll', reveal, { passive: true });
    return () => {
      window.clearTimeout(hideTimer.current);
      window.removeEventListener('scroll', reveal);
    };
  }, [pinned, reveal]);

  return (
    <motion.nav
      ref={dock}
      aria-label="Mobile navigation"
      data-pinned-nav={pinned ? 'bottom' : undefined}
      data-route-nav={visible || undefined}
      data-visible={visible}
      layoutRoot
      initial={reduced ? false : { y: 16, opacity: 0 }}
      animate={{ y: visible ? 0 : 20, opacity: visible ? 1 : 0 }}
      transition={{ duration: reduced ? 0 : 0.26, ease: 'easeOut' }}
      onPointerDown={reveal}
      onFocusCapture={reveal}
      onBlurCapture={reveal}
      className={cn(
        'site-panel fixed inset-x-3 bottom-[var(--mobile-nav-gap)] z-50 p-1 backdrop-blur-xl',
        !visible && 'pointer-events-none'
      )}
    >
      <NavItems position="mobile" />
    </motion.nav>
  );
}

// The sticky area is centered on the archive toolbar. Its bottom edge keeps
// the dock at the foot of the screen until the archive scrolls into view.
export function HomeNavigation() {
  const desktop = useMediaQuery('(min-width: 768px)');
  if (!desktop) return null;
  return (
    <div className="archive-dock pointer-events-none sticky bottom-0 z-50 flex items-center justify-center">
      <motion.nav
        layoutRoot
        aria-label="Main navigation"
        data-route-nav
        className="site-nav site-panel pointer-events-auto w-max p-1.5 backdrop-blur-xl"
      >
        <NavItems position="dock" />
      </motion.nav>
    </div>
  );
}

function DesktopNav({ pinned, inHeader, shogi }: { pinned: boolean; inHeader: boolean; shogi: boolean }) {
  const ref = useRef<HTMLElement>(null);
  const visible = useInView(ref, { initial: true });
  return (
    <motion.nav
      ref={ref}
      layoutRoot={pinned || !inHeader}
      aria-label="Main navigation"
      data-pinned-nav={pinned ? 'top' : undefined}
      data-route-nav={pinned || visible || undefined}
      className={cn(
        'site-nav left-1/2 z-50 w-max -translate-x-1/2 p-1.5',
        pinned || !inHeader ? 'site-panel fixed backdrop-blur-xl' : 'absolute',
        !inHeader ? 'bottom-8' : shogi ? 'top-3' : 'top-5'
      )}
    >
      <NavItems position={inHeader ? 'header' : 'dock'} />
    </motion.nav>
  );
}

export default function Navbar() {
  const { pathname } = useLocation();
  const desktop = useMediaQuery('(min-width: 768px)');
  const shogi = pathname === '/shogi';
  const inHeader = pathname !== '/' && pathname !== '/lifecode';
  const pinned = navRoutes.some(({ path }) => path === pathname);
  const showBrand = desktop || (!shogi && pinned);

  return (
    <>
      {showBrand && (
        <header data-route-header className={cn(
          'absolute inset-x-5 z-40 items-center justify-between md:inset-x-10',
          shogi ? 'top-3 hidden h-14 lg:flex' : 'top-6 flex md:top-9'
        )}>
          <NavLink to="/" viewTransition={pathname !== '/' && canTransition()} className="text-sm font-black tracking-tight text-[var(--text-high)] transition-colors hover:text-cyan-200 md:text-lg">
            LUNA<span className="text-[var(--accent-cyan)]">_</span>PROTOCOL
          </NavLink>
          <LocalClock />
        </header>
      )}
      {desktop && pathname !== '/' && <DesktopNav pinned={pinned} inHeader={inHeader} shogi={shogi} />}
      {!desktop && <MobileDock pinned={pinned} />}
    </>
  );
}
