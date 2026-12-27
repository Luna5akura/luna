import { stripFrontmatter } from './posts';

// The worker is a separate entry, so Vite bundles the entire text collection
// into one request without including the article renderer or the main app.
const files = import.meta.glob<string>('../posts/**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

const index = Object.entries(files).map(([path, raw]) => {
  const content = stripFrontmatter(raw);
  return {
    key: path.slice('../posts/'.length, -3),
    content,
    normalized: content.toLowerCase(),
  };
});

export interface ContentMatch {
  position: number;
  excerpt: string;
}

interface SearchRequest {
  term: string;
  titles: Set<string>;
}

self.onmessage = ({ data: { term, titles } }: MessageEvent<SearchRequest>) => {
  const matches: Record<string, ContentMatch> = {};
  for (const { key, content, normalized } of index) {
    const position = normalized.indexOf(term);
    if (titles.has(key)) {
      const preview = content.slice(0, 400).replace(/\s+/g, ' ').trim().replace(/^#+\s*/, '');
      matches[key] = { position, excerpt: preview.length > 150 ? preview.slice(0, 150) + '…' : preview };
      continue;
    }
    if (position < 0) continue;
    const start = Math.max(0, position - 30);
    const end = Math.min(content.length, position + term.length + 50);
    matches[key] = {
      position,
      excerpt: (start ? '...' : '') + content.slice(start, end) + (end < content.length ? '...' : ''),
    };
  }
  self.postMessage({ term, matches });
};
