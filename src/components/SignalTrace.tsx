// Two matching periods let the trace travel continuously without a frame loop.
const cycle = 'c8 0 10 -3 15 -3s8 5 11 5 5 -8 8 -8 4 13 8 13 5 -10 9 -10 6 3 9 3 7 0 12 0';

export default function SignalTrace({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 72 20"
      className={`signal-trace pointer-events-none ${className}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
    >
      <path d={`M0 10 ${cycle} ${cycle}`} />
    </svg>
  );
}
