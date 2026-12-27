// src/components/RotatingQuotes.tsx
import React, { useState, useEffect, useRef } from 'react';

const QUOTES = [
  "Love is murderous utopia.",
  "Live fast, die young.",
  "You only live once.",
  "Think more, speak less.",
  "Make it exist, refine it later.",
];

const CYBER_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%^&*<>[]{}!~?";

function TerminalQuote({ text, animate }: { text: string; animate: boolean }) {
  const current = useRef<HTMLSpanElement>(null);
  const pending = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const typed = current.current;
    const tail = pending.current;
    if (!typed || !tail) return;
    if (!animate) {
      typed.textContent = text;
      tail.textContent = '';
      return;
    }

    // Keep the line centered as the terminal reveals each character.
    let frame: number;
    const start = performance.now();
    const tick = (now: number) => {
      const count = Math.max(0, Math.min(text.length, Math.floor((now - start) / 48)));
      typed.textContent = text.slice(0, count);
      tail.textContent = text.slice(count, count + 3).replace(/\S/g, () =>
        CYBER_CHARS[Math.floor(Math.random() * CYBER_CHARS.length)]
      );
      if (count < text.length) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text, animate]);

  return (
    <p className="relative font-mono text-[clamp(0.6875rem,3.2vw,1rem)] uppercase tracking-[0.08em] leading-relaxed text-[var(--accent-cyan-bright)] sm:tracking-[0.12em] md:text-xl">
      <span className="sr-only">{text}</span>
      <span aria-hidden="true" className="invisible whitespace-pre">{' > '}{text}{'  '}</span>
      <span aria-hidden="true" className="absolute inset-0 whitespace-pre text-left [text-shadow:0_0_4px_var(--bg-void),0_0_8px_var(--bg-void)]">
        <span className="text-[var(--accent-cyan)]">{' > '}</span>
        <span ref={current} />
        <span ref={pending} className="text-[var(--accent-muted)]" />
        <span className={`ml-1 inline-block h-[0.95em] w-[0.48em] translate-y-[0.12em] bg-cyan-400 ${animate ? 'animate-pulse' : ''}`} />
      </span>
    </p>
  );
}

export const RotatingQuotes: React.FC<{ allowRichMotion?: boolean }> = ({ allowRichMotion = true }) => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (!allowRichMotion) return;
    const interval = window.setInterval(() => {
      const step = 1 + Math.floor(Math.random() * (QUOTES.length - 1));
      setIndex(prev => (prev + step) % QUOTES.length);
    }, 6000);
    return () => window.clearInterval(interval);
  }, [allowRichMotion]);

  return <TerminalQuote text={QUOTES[index]} animate={allowRichMotion} />;
};
