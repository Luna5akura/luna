import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import sharp from 'sharp';

interface ArticleImage {
  src: string;
  width: number;
  height: number;
  srcSet?: string;
  sizes?: string;
}

type EmitImage = (fileName: string, source: Buffer) => void;

// Restrict asset emission to local raster images referenced by an article.
export async function articleImages(content: string, path: string, root: string, emit?: EmitImage) {
  const images = new Map<string, ArticleImage | null>();
  const posts = resolve(root, 'src/posts') + sep;
  const sources = new Set(Array.from(content.matchAll(/!\[[^\]]*\]\(([^\s)]+)\)/g), match => match[1]));
  for (const src of sources) {
    if (/^(?:[a-z]+:|\/)/i.test(src)) continue;
    const file = resolve(dirname(path), src);
    if (!file.startsWith(posts) || !existsSync(file)) {
      images.set(src, null);
      continue;
    }
    if (!/\.(?:jpe?g|png|webp)$/i.test(file)) continue;

    const image = sharp(file);
    const { width, height } = await image.metadata();
    if (!emit) {
      images.set(src, { src: '/' + file.slice(root.length + 1).split(sep).join('/'), width, height });
      continue;
    }

    // Small PNG charts keep their thin lines and labels at native resolution.
    // Lossless WebP is often smaller than a resampled version for this artwork.
    const diagram = /\.png$/i.test(file) && width <= 1000 && width * height <= 1_000_000;
    const variants = [];
    const maxWidth = Math.min(width, 1600);
    const sizes = diagram ? [width] : new Set([Math.min(width, 640), maxWidth]);
    for (const size of sizes) {
      const data = diagram
        ? await image.clone().webp({ lossless: true, effort: 3 }).toBuffer()
        : await image.clone().resize(size).webp({ quality: 86 }).toBuffer();
      const hash = createHash('sha256').update(data).digest('hex').slice(0, 16);
      const name = `assets/post-${hash}.webp`;
      emit(name, data);
      variants.push({ url: '/' + name, size });
    }
    images.set(src, {
      width, height, src: variants[0].url,
      srcSet: variants.map(v => `${v.url} ${v.size}w`).join(', '),
      sizes: '(max-width: 1024px) 90vw, 912px',
    });
  }
  return images;
}
