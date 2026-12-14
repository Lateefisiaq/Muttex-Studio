export function getOptimizedThumbUrl(src?: string): string | undefined {
  if (!src) return undefined;
  if (src.startsWith('/assets/aistudio/')) {
    const filename = src.slice('/assets/aistudio/'.length);
    return `/assets/thumbs/${filename}.webp`;
  }
  return src;
}

export function getImageCandidateUrls(src?: string): string[] {
  if (!src) return [];
  if (src.startsWith('/assets/aistudio/')) {
    const filename = src.slice('/assets/aistudio/'.length);
    const thumb = `/assets/thumbs/${filename}.webp`;
    return [thumb, `${thumb}?r=1`, src, `${src}?r=1`];
  }
  return [src, `${src}${src.includes('?') ? '&' : '?'}r=1`];
}
