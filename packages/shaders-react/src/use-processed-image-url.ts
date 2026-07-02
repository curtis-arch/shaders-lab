import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { evictSuspendKey, suspend } from './suspend.js';
import { transparentPixel } from './transparent-pixel.js';

type ProcessImage = (imageUrl: string) => Promise<Blob>;
type ProcessedImageCacheKey = [string, string];

const MAX_SUSPENDED_PROCESSED_IMAGE_CACHE_ENTRIES = 24;
const suspendedProcessedImageCacheKeys: ProcessedImageCacheKey[] = [];

function retainSuspendedProcessedImageCacheKey(key: ProcessedImageCacheKey): void {
  const existingIndex = suspendedProcessedImageCacheKeys.findIndex(
    ([imageUrl, suspendKey]) => imageUrl === key[0] && suspendKey === key[1]
  );
  if (existingIndex !== -1) {
    suspendedProcessedImageCacheKeys.splice(existingIndex, 1);
  }

  suspendedProcessedImageCacheKeys.push(key);

  while (suspendedProcessedImageCacheKeys.length > MAX_SUSPENDED_PROCESSED_IMAGE_CACHE_ENTRIES) {
    const evictedKey = suspendedProcessedImageCacheKeys.shift();
    if (evictedKey) {
      evictSuspendKey(evictedKey);
    }
  }
}

export function useProcessedImageUrl(
  imageUrl: string,
  suspendWhenProcessingImage: boolean,
  suspendKey: string,
  processImage: ProcessImage
): string {
  const [processedImageUrl, setProcessedImageUrl] = useState<string>(transparentPixel);
  const objectUrlRef = useRef<string | null>(null);

  const replaceProcessedImageUrl = useCallback((nextUrl: string) => {
    const previousUrl = objectUrlRef.current;
    objectUrlRef.current = nextUrl;
    setProcessedImageUrl(nextUrl);

    if (previousUrl) {
      URL.revokeObjectURL(previousUrl);
    }
  }, []);

  const revokeProcessedImageUrl = useCallback(() => {
    const previousUrl = objectUrlRef.current;
    objectUrlRef.current = null;

    if (previousUrl) {
      URL.revokeObjectURL(previousUrl);
    }
  }, []);

  const clearProcessedImageUrl = useCallback(() => {
    revokeProcessedImageUrl();
    setProcessedImageUrl(transparentPixel);
  }, [revokeProcessedImageUrl]);

  const suspendedBlob =
    suspendWhenProcessingImage && typeof window !== 'undefined' && imageUrl
      ? (() => {
          const cacheKey: ProcessedImageCacheKey = [imageUrl, suspendKey];
          retainSuspendedProcessedImageCacheKey(cacheKey);
          return suspend((): Promise<Blob | null> => processImage(imageUrl).catch(() => null), cacheKey);
        })()
      : null;

  useLayoutEffect(() => {
    return () => {
      revokeProcessedImageUrl();
    };
  }, [revokeProcessedImageUrl]);

  useLayoutEffect(() => {
    if (!suspendWhenProcessingImage) {
      return;
    }

    if (!suspendedBlob) {
      clearProcessedImageUrl();
      return;
    }

    replaceProcessedImageUrl(URL.createObjectURL(suspendedBlob));
  }, [clearProcessedImageUrl, replaceProcessedImageUrl, suspendWhenProcessingImage, suspendedBlob]);

  useLayoutEffect(() => {
    if (suspendWhenProcessingImage) {
      return;
    }

    if (!imageUrl) {
      clearProcessedImageUrl();
      return;
    }

    let current = true;
    clearProcessedImageUrl();

    processImage(imageUrl)
      .then((blob) => {
        const nextUrl = URL.createObjectURL(blob);
        if (current) {
          replaceProcessedImageUrl(nextUrl);
        } else {
          URL.revokeObjectURL(nextUrl);
        }
      })
      .catch(() => {
        if (current) {
          clearProcessedImageUrl();
        }
      });

    return () => {
      current = false;
    };
  }, [clearProcessedImageUrl, imageUrl, processImage, replaceProcessedImageUrl, suspendWhenProcessingImage]);

  return processedImageUrl;
}
