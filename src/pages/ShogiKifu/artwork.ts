import { PROMOTABLE } from "./constants";
import type { PieceKind, Player } from "./types";

const textures = import.meta.glob<string>('/public/shogi/**/*.png', {
  query: '?shogi-webp',
  import: 'default',
  eager: true,
});

export const textureUrl = (path: string) => textures['/public/shogi/' + path] ?? '/shogi/' + path;

export const getPieceAssetPath = (kind: PieceKind, owner: Player, promoted = false): string => {
  const sideCode = owner === "gote" ? "W" : "B";
  const promotionCode = promoted && PROMOTABLE.includes(kind) ? "1" : "0";
  return textureUrl(`pieces/portella/${sideCode}${kind}${promotionCode}.png`);
};
