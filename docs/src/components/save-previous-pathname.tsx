'use client';

import { usePathname } from 'next/navigation';
import { useLayoutEffect } from 'react';

function getSessionStorage(): Storage | null {
  try {
    return globalThis.sessionStorage ?? null;
  } catch {
    return null;
  }
}

function getSessionStorageItem(key: string): string | null {
  const storage = getSessionStorage();
  if (!storage) return null;

  try {
    return storage.getItem(key);
  } catch {
    return null;
  }
}

function setSessionStorageItem(key: string, value: string): void {
  const storage = getSessionStorage();
  if (!storage) return;

  try {
    storage.setItem(key, value);
  } catch {
    return;
  }
}

export function SavePreviousPathname() {
  const pathname = usePathname();

  useLayoutEffect(() => {
    // Set the previous path as the value of the current path.
    const prevPath = getSessionStorageItem('currentPath');

    if (prevPath && prevPath !== pathname) {
      setSessionStorageItem('prevPath', prevPath);
    }

    // Set the current path value by looking at the browser's location object.
    setSessionStorageItem('currentPath', pathname);
  }, [pathname]);

  return null;
}

// Get previous recorded pathname
// Use it after render as it won't be up to date yet at render time
export function getPreviousPathname() {
  return getSessionStorageItem('prevPath');
}
