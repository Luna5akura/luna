// src/hooks/useTransitionNavigate.ts
import { useNavigate } from 'react-router-dom';
import { canTransition } from '@/lib/viewTransition';

export const useTransitionNavigate = () => {
  const navigate = useNavigate();

  return (to: string) => {
    void navigate(to, { viewTransition: canTransition() });
  };
};
