// src/index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { createHashRouter, RouterProvider } from 'react-router-dom';
import { siteRoutes } from '@/routes/siteRoutes';
import '@/index.css';
import App, { RouteLoadingFallback } from '@/App';

const router = createHashRouter([{
  Component: App,
  hydrateFallbackElement: <RouteLoadingFallback />,
  children: siteRoutes,
}]);

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <RouterProvider router={router} />
  </React.StrictMode>
);
