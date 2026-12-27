import { motion, useReducedMotionConfig } from 'framer-motion';

// Give each group its own indicator so the highlight never flies between panels.
export default function SelectionIndicator({ id, className }: { id: string; className: string }) {
  const reduced = useReducedMotionConfig();
  return (
    <motion.span
      aria-hidden
      layoutId={reduced ? undefined : id}
      className={`pointer-events-none absolute ${className}`}
      transition={{ type: 'spring', stiffness: 390, damping: 32, mass: 0.85 }}
    />
  );
}
