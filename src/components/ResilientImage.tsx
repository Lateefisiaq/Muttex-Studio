import { useEffect, useMemo, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { RefreshCw } from 'lucide-react';
import { getImageCandidateUrls } from '../utils/media';

interface ResilientImageProps
  extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'onError' | 'referrerPolicy'> {
  src?: string;
  fallback?: ReactNode;
  showRetryOnFailure?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className,
  fallback,
  showRetryOnFailure = true,
  ...rest
}: ResilientImageProps) {
  const candidates = useMemo(() => getImageCandidateUrls(src), [src]);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    setAttempt(0);
  }, [src]);

  const currentSrc = candidates[attempt];

  if (!currentSrc) {
    if (fallback) {
      return <>{fallback}</>;
    }
    if (!showRetryOnFailure) {
      return null;
    }
    return (
      <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-[#F3EFE6] text-[#57554E] p-4 text-center">
        <span className="text-xs font-medium">{alt || 'Preview unavailable'}</span>
        <span
          role="button"
          tabIndex={0}
          onClick={(e) => {
            e.stopPropagation();
            setAttempt(0);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              setAttempt(0);
            }
          }}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#D4CFC3] bg-white hover:border-[#D96214] hover:text-[#D96214] text-xs font-medium text-[#1C1B18] transition-colors cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Reload Image</span>
        </span>
      </div>
    );
  }

  return (
    <img
      {...rest}
      src={currentSrc}
      alt={alt}
      decoding={rest.decoding ?? 'async'}
      onError={() => {
        setAttempt((prev) => prev + 1);
      }}
      className={className}
    />
  );
}
