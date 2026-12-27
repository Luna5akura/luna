// Local previews keep transitions between pages even when desktop animations
// are disabled. Article content still follows the system preference.
export const localMotionPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
  && new URLSearchParams(window.location.search).get('motion') !== 'system';

export const supportsTransitions = typeof document.startViewTransition === 'function';

export const canTransition = () => supportsTransitions &&
  (localMotionPreview || !window.matchMedia('(prefers-reduced-motion: reduce)').matches);
