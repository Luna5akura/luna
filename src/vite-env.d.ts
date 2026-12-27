/// <reference types="vite/client" />

declare module 'virtual:articles' {
  const articles: Record<string, () => Promise<import('./lib/posts').Article>>;
  export default articles;
}
