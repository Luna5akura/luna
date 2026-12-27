import { useReducedMotionConfig } from 'framer-motion';
import { useMediaQuery } from './useMediaQuery';

export const useMotionPreference = () => {
  const prefersReducedMotion = useReducedMotionConfig() ?? false;
  const isDesktop = useMediaQuery('(min-width: 1024px)');

  return {
    prefersReducedMotion,
    isDesktop,
    allowRichMotion: isDesktop && !prefersReducedMotion,
  };
};
