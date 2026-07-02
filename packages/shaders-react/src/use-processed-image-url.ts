import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { suspend } from './suspend.js';
import { transparentPixel } from './transparent-pixel.js';

type ProcessImage = (imageUrl: string) => Promise<Blob>;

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
      ? suspend((): Promise<Blob> => processImage(imageUrl), [imageUrl, suspendKey])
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

    processImage(imageUrl).then((blob) => {
      const nextUrl = URL.createObjectURL(blob);
      if (current) {
        replaceProcessedImageUrl(nextUrl);
      } else {
        URL.revokeObjectURL(nextUrl);
      }
    });

    return () => {
      current = false;
    };
  }, [clearProcessedImageUrl, imageUrl, processImage, replaceProcessedImageUrl, suspendWhenProcessingImage]);

  return processedImageUrl;
}
