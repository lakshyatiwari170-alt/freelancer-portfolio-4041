import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { Layers, User } from 'lucide-react';
import { db } from '../lib/firebase';

const MEDIA_CACHE = new Map<string, string>();
const MEDIA_INFLIGHT = new Map<string, Promise<string | null>>();

async function resolveMediaUrl(mediaId: string): Promise<string | null> {
  const cached = MEDIA_CACHE.get(mediaId);
  if (cached) return cached;

  const existingPromise = MEDIA_INFLIGHT.get(mediaId);
  if (existingPromise) return existingPromise;

  const task = getDoc(doc(db, 'media', mediaId))
    .then((snap) => {
      const dataUrl = snap.exists() ? snap.data()?.dataUrl : null;
      if (typeof dataUrl === 'string' && dataUrl.startsWith('data:image/')) {
        MEDIA_CACHE.set(mediaId, dataUrl);
        return dataUrl;
      }
      return null;
    })
    .catch(() => null)
    .finally(() => {
      MEDIA_INFLIGHT.delete(mediaId);
    });

  MEDIA_INFLIGHT.set(mediaId, task);
  return task;
}

interface PortfolioImageProps {
  src?: string;
  alt: string;
  title?: string;
  variant?: 'avatar' | 'cover';
  className?: string;
}

export function PortfolioImage({
  src,
  alt,
  title,
  variant = 'cover',
  className = '',
}: PortfolioImageProps) {
  const isMediaRef = Boolean(src && src.startsWith('fc-media://'));
  const mediaId = isMediaRef && src ? src.slice('fc-media://'.length).trim() : '';

  const [resolvedSrc, setResolvedSrc] = useState<string>(() => {
    if (!src) return '';
    if (isMediaRef) return MEDIA_CACHE.get(mediaId) || '';
    return src;
  });
  const [loadingMedia, setLoadingMedia] = useState<boolean>(
    () => Boolean(isMediaRef && mediaId && !MEDIA_CACHE.has(mediaId))
  );
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);

    if (!src) {
      setResolvedSrc('');
      setLoadingMedia(false);
      return;
    }

    if (!isMediaRef) {
      setResolvedSrc(src);
      setLoadingMedia(false);
      return;
    }

    if (!mediaId) {
      setResolvedSrc('');
      setLoadingMedia(false);
      setHasError(true);
      return;
    }

    const cached = MEDIA_CACHE.get(mediaId);
    if (cached) {
      setResolvedSrc(cached);
      setLoadingMedia(false);
      return;
    }

    let cancelled = false;
    setLoadingMedia(true);

    resolveMediaUrl(mediaId).then((dataUrl) => {
      if (cancelled) return;
      if (dataUrl) {
        setResolvedSrc(dataUrl);
        setHasError(false);
      } else {
        setResolvedSrc('');
        setHasError(true);
      }
      setLoadingMedia(false);
    });

    return () => {
      cancelled = true;
    };
  }, [src, isMediaRef, mediaId]);

  if (loadingMedia) {
    return (
      <div
        className={`animate-pulse bg-gradient-to-br from-[#131826] via-[#0d111d] to-[#1a1f35] ${className}`}
        role="img"
        aria-label={alt}
      />
    );
  }

  if (!resolvedSrc || hasError) {
    return (
      <div
        className={`relative flex flex-col items-center justify-center overflow-hidden bg-gradient-to-br from-[#131826] via-[#0d111d] to-[#1a1f35] text-slate-400 select-none ${className}`}
        role="img"
        aria-label={alt}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-30"
          style={{
            backgroundImage:
              'radial-gradient(circle at 25% 20%, rgba(99, 102, 241, 0.25), transparent 55%)',
          }}
        />
        {variant === 'avatar' ? (
          <User className="h-8 w-8 text-indigo-300/70" strokeWidth={1.5} />
        ) : (
          <div className="relative z-10 flex flex-col items-center gap-2 px-4 text-center">
            <Layers className="h-7 w-7 text-indigo-300/75" strokeWidth={1.5} />
            {title && (
              <span className="max-w-[20ch] truncate text-xs font-medium text-slate-300">
                {title}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
}
