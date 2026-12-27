// src/App.tsx
import { Outlet, ScrollRestoration, useLocation, useMatches, useNavigation } from "react-router-dom";
import { localMotionPreview, supportsTransitions } from '@/lib/viewTransition';
import { useMediaQuery } from '@/hooks/useMediaQuery';
import { MotionConfig, useReducedMotionConfig } from 'framer-motion';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { FontToggleProvider } from "@/context/FontToggleContext";
import CustomCursor from "@/components/CustomCursor";

const DynamicCursor = () => {
  const finePointer = useMediaQuery('(pointer: fine)');
  const reduce = useReducedMotionConfig();
  if (!finePointer || reduce) return null;
  return <CustomCursor />;
};

export const RouteLoadingFallback = () => (
  <div className="flex min-h-screen w-full items-center justify-center px-6 py-16">
    <div className="font-mono text-xs uppercase tracking-widest text-[var(--accent-muted)]">
      Loading sector...
    </div>
  </div>
);

function App() {
  const location = useLocation();
  const route = useMatches().at(-1)?.handle as { hideChrome?: boolean; hideCursor?: boolean } | undefined;
  const navigation = useNavigation();
  const systemReduce = useMediaQuery('(prefers-reduced-motion: reduce)');
  const previewMotion = localMotionPreview && ['/', '/warp', '/wit', '/wow'].includes(location.pathname);
  const routeMotion = localMotionPreview || !systemReduce;
  const loading = navigation.state === 'loading' && navigation.location.pathname !== location.pathname;

  return (
    <MotionConfig reducedMotion={systemReduce && !previewMotion ? 'always' : 'never'}>
      <FontToggleProvider>
        <ScrollRestoration />
        <div
          data-motion-preview={previewMotion || undefined}
          data-route-motion={routeMotion || undefined}
          className="flex flex-col w-full min-h-screen overflow-x-clip bg-[var(--bg-void)]"
        >
          {!route?.hideChrome && <Navbar />}

          <main
            key={location.pathname}
            aria-busy={loading}
            className="flex-grow flex flex-col relative w-full"
            data-route-fade={routeMotion && !supportsTransitions || undefined}
          >
            <Outlet />
          </main>

          {loading && <div className="route-loading pointer-events-none fixed inset-x-0 top-0 z-[300]" role="status" aria-label="Loading page" />}
          {!route?.hideChrome && <Footer />}
        </div>

        {!route?.hideCursor && <DynamicCursor />}
      </FontToggleProvider>
    </MotionConfig>
  );
}

export default App;
