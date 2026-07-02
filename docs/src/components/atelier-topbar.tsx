'use client';

import { useEffect, useRef, useState, type ReactNode } from 'react';

/*
 * AtelierTopbar — the sticky, shrinking header.
 *
 * The big masthead + titlebar distilled into one compact bar: the Collab.ly Lab
 * wordmark, the current shader name (truncates cleanly), and right-side actions
 * (copy link on detail pages). It is `position: fixed`, so it reserves no space
 * and can never introduce layout shift; it simply slides in once the reader has
 * scrolled past the full-size masthead.
 *
 * Motion (Emil): CSS transitions (not keyframes), transform/opacity only,
 * explicit properties, custom ease-out, <300ms, prefers-reduced-motion honoured
 * in the stylesheet. State is a single boolean toggled at a scroll threshold
 * (rAF-throttled, with hysteresis to avoid flicker at the boundary).
 */

export function AtelierTopbar({
  label,
  meta,
  actions,
  showAt = 200,
}: {
  /** Current shader / page name shown in the middle. */
  label: ReactNode;
  /** Optional right-aligned mono meta (e.g. a reference code). */
  meta?: ReactNode;
  /** Optional right-side actions (e.g. a compact copy-link button). */
  actions?: ReactNode;
  /** Scroll offset (px) at which the bar condenses in. */
  showAt?: number;
}) {
  const [show, setShow] = useState(false);
  const frame = useRef(0);

  useEffect(() => {
    const enter = showAt;
    // small hysteresis band so a scroll hovering at the boundary won't flicker
    const exit = Math.max(0, showAt - 64);

    const evaluate = () => {
      frame.current = 0;
      const y = window.scrollY;
      setShow((prev) => (prev ? y > exit : y > enter));
    };

    const onScroll = () => {
      if (frame.current) return;
      frame.current = requestAnimationFrame(evaluate);
    };

    evaluate();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame.current) cancelAnimationFrame(frame.current);
    };
  }, [showAt]);

  return (
    <div className="atelier-topbar" data-show={show} aria-hidden={!show} inert={!show || undefined}>
      <div className="atelier-topbar__inner">
        <a className="atelier-topbar__mark" href="/">
          <span className="atelier-topbar__dot" />
          Collab.ly Lab
        </a>
        <span className="atelier-topbar__sep" aria-hidden />
        <span className="atelier-topbar__shader">{label}</span>
        {meta && <span className="atelier-topbar__meta">{meta}</span>}
        {actions && <div className="atelier-topbar__actions">{actions}</div>}
      </div>
    </div>
  );
}
