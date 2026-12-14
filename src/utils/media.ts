export function getOptimizedThumbUrl(src?: string): string | undefined {
  if (!src) return undefined;
  if (src.startsWith('/assets/aistudio/')) {
    const filename = src.slice('/assets/aistudio/'.length);
    return `/assets/thumbs/${filename}.webp`;
  }
  return src;
}
