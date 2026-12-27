import type { ComponentType } from 'react';
import type { RouteObject } from 'react-router-dom';
import Home from '@/pages/Home';

export type NavRoute = {
  label: string;
  path: string;
};

// Route modules resolve before the router captures the incoming page.
const page = (load: () => Promise<{ default: ComponentType }>) =>
  async () => ({ Component: (await load()).default });

export const siteRoutes: RouteObject[] = [
  { path: "/", Component: Home },
  { path: "/warp", lazy: page(() => import("@/pages/Warp")) },
  { path: "/wit", lazy: page(() => import("@/pages/Wit")) },
  { path: "/wow", lazy: page(() => import("@/pages/Wow")) },
  { path: "/lifecode", lazy: page(() => import("@/pages/Lifecode")) },
  { path: "/spark", lazy: page(() => import("@/pages/Spark")), handle: { hideChrome: true, hideCursor: true } },
  { path: "/random-font", lazy: page(() => import("@/pages/RandomFont")) },
  { path: "/shogi", lazy: page(() => import("@/pages/ShogiKifu")), handle: { hideCursor: true } },
  {
    path: "/posts/*",
    lazy: page(() => import("@/pages/PostDetails")),
    loader: async ({ params }) => (await import('@/lib/loadPost')).loadPost(params['*']),
    shouldRevalidate: ({ currentParams, nextParams }) => currentParams['*'] !== nextParams['*'],
  },
];

export const navRoutes: NavRoute[] = [
  { label: "World", path: "/" },
  { label: "Warp", path: "/warp" },
  { label: "Wit", path: "/wit" },
  { label: "Wow", path: "/wow" },
  { label: "Shogi", path: "/shogi" },
];
