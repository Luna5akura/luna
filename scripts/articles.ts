import { readFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import Markdown from 'react-markdown';
import remarkMath from 'remark-math';
import remarkGfm from 'remark-gfm';
import rehypeKatex from 'rehype-katex';
import rehypeSlug from 'rehype-slug';
import type { Plugin } from 'vite';
import remarkWrapSections from '../src/utils/remarkWarpSections';
import { articleImages } from './articleImages';
import { stripFrontmatter } from '../src/lib/posts';

// React Markdown escapes raw HTML and filters URLs. Keep the same renderer
// for on-demand development requests and static production assets.
const renderArticle = (content: string, images: Awaited<ReturnType<typeof articleImages>>) => renderToStaticMarkup(createElement(Markdown, {
  remarkPlugins: [remarkGfm, remarkMath, remarkWrapSections],
  rehypePlugins: [[rehypeKatex, { strict: 'ignore' }], rehypeSlug],
  components: {
    table: ({ children }) => createElement('div', { className: 'table-scroll' }, createElement('table', null, children)),
    img: ({ src = '', alt, title }) => {
      const image = images.get(src);
      if (image === null) return createElement('span', { className: 'text-slate-400' }, alt);
      return createElement('img', { src, alt, title, ...image, loading: 'lazy', decoding: 'async' });
    },
  },
}, content));

export function articles(): Plugin {
  let build = false;
  let root = '';
  const emitted = new Set<string>();
  const manifest = 'virtual:articles';
  return {
    name: 'luna-articles',
    enforce: 'pre',
    configResolved(config) {
      build = config.command === 'build';
      root = config.root;
    },
    buildStart() {
      emitted.clear();
    },
    resolveId(id) {
      if (id === manifest) return '\0' + id;
    },
    async load(id) {
      if (id === '\0' + manifest) {
        // In dev, compile only the requested markdown file. In production,
        // import just the small loader functions, never the article bodies.
        return `export default import.meta.glob('/src/posts/**/*.md', {
          query: '?article', import: 'default', eager: ${build}
        })`;
      }
      if (!id.endsWith('.md?article')) return;
      const path = id.slice(0, -'?article'.length);
      this.addWatchFile(path);
      const content = stripFrontmatter(await readFile(path, 'utf8'));
      const images = await articleImages(content, path, root, build ? (fileName, source) => {
        if (emitted.has(fileName)) return;
        this.emitFile({ type: 'asset', fileName, source });
        emitted.add(fileName);
      } : undefined);
      const heading = content.trimStart().match(/^#[ \t]+(.{1,120})(?:\r?\n|$)/)?.[1]?.trim();
      const summary = heading && !/[$`*<>[\]]/.test(heading) ? heading : undefined;
      const data = JSON.stringify({ length: content.length, summary, html: renderArticle(content, images) });
      if (!build) return `export default ${data}`;

      const asset = this.emitFile({ type: 'asset', name: 'article.gz', source: gzipSync(data) });
      return `import { readArticle } from '/src/lib/posts.ts';
        export default () => readArticle(import.meta.ROLLUP_FILE_URL_${asset})`;
    },
  };
}
