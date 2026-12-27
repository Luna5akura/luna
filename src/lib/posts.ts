export const stripFrontmatter = (raw: string) =>
  raw.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '');

export interface Article {
  length: number;
  summary?: string;
  html: string;
}

export async function readArticle(url: string): Promise<Article> {
  const response = await fetch(url);
  if (!response.ok || !response.body) throw new Error('Unable to load article');
  // Some static hosts send .gz files with Content-Encoding already set.
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes[0] !== 0x1f || bytes[1] !== 0x8b) return JSON.parse(new TextDecoder().decode(bytes));
  if ('DecompressionStream' in globalThis) {
    const data = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    return new Response(data).json() as Promise<Article>;
  }
  const { gunzipSync, strFromU8 } = await import('fflate');
  return JSON.parse(strFromU8(gunzipSync(bytes)));
}
