// https://vite.dev/config/
import path from "path"
import { existsSync } from "node:fs"
import { articles } from "./scripts/articles"
import { shogiArtwork } from "./scripts/shogiArtwork"
import react from '@vitejs/plugin-react';
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [
    react(),
    articles(),
    shogiArtwork(),
    {
      name: 'cache-versioned-preview-assets',
      configurePreviewServer(server) {
        const dir = path.resolve(server.config.root, server.config.build.outDir);
        server.middlewares.use((req, res, next) => {
          // Only cache existing content-hashed files, never index.html or a SPA fallback.
          const file = req.url?.split('?')[0];
          if (file && /^\/assets\/[\w.-]+-(?:[\w-]{8}|[a-f0-9]{16})\.\w+$/.test(file)
            && existsSync(path.join(dir, file))) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          }
          next();
        });
      },
    },
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  assetsInclude: ['**/*.md'],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return undefined;

          if (
            id.includes('/react/') ||
            id.includes('/react-dom/') ||
            id.includes('/react-router') ||
            id.includes('/scheduler/')
          ) {
            return 'react-vendor';
          }

          if (id.includes('framer-motion') || id.includes('motion-dom')) {
            return 'motion-vendor';
          }

          if (id.includes('@radix-ui') || id.includes('lucide-react')) {
            return 'ui-vendor';
          }

          // Let Rollup keep route-specific dependencies out of the entry chunk.
          return undefined;
        },
      },
    },
  },
  base: '/',
})
