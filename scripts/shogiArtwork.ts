import path from 'node:path';
import sharp from 'sharp';
import type { Plugin } from 'vite';

// Leave the original PNGs available in dev and emit hashed WebP URLs for
// the board and piece textures in production.
export function shogiArtwork(): Plugin {
  const query = '?shogi-webp';
  let root: string;
  let build: boolean;
  return {
    name: 'shogi-artwork',
    enforce: 'pre',
    configResolved(config) {
      root = path.join(config.publicDir, 'shogi');
      build = config.command === 'build';
    },
    async load(id) {
      if (!id.endsWith(query)) return;
      const file = id.slice(0, -query.length);
      const key = path.relative(root, file).split(path.sep).join('/');
      if (!/^(board|pieces\/portella)\/[\w-]+\.png$/.test(key)) return;
      if (!build) return `export default ${JSON.stringify('/shogi/' + key)}`;
      this.addWatchFile(file);
      const options = key.startsWith('pieces/') ? { lossless: true } : { quality: 94 };
      const source = await sharp(file).webp(options).toBuffer();
      const asset = this.emitFile({ type: 'asset', name: path.basename(key, '.png') + '.webp', source });
      return `export default import.meta.ROLLUP_FILE_URL_${asset}`;
    },
  };
}
