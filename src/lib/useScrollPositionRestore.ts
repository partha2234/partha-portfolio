import { useEffect, useRef } from 'react';

const SCROLL_POSITION_KEY = 'parthasarathy:portfolio-scroll-position';

type StoredScrollPosition = {
  x: number;
  y: number;
  href: string;
};

export function useScrollPositionRestore(enabled: boolean) {
  const restorePendingRef = useRef(true);
  const scrollFrameRef = useRef<number>(0);

  useEffect(() => {
    const save = () => {
      const position: StoredScrollPosition = {
        x: window.scrollX,
        y: window.scrollY,
        href: window.location.pathname + window.location.search,
      };
      try {
        window.sessionStorage.setItem(SCROLL_POSITION_KEY, JSON.stringify(position));
      } catch {
        // Scroll restoration is optional if storage is unavailable.
      }
    };

    const onScroll = () => {
      if (scrollFrameRef.current) cancelAnimationFrame(scrollFrameRef.current);
      scrollFrameRef.current = requestAnimationFrame(() => {
        scrollFrameRef.current = 0;
        save();
      });
    };

    const restore = () => {
      if (!enabled || !restorePendingRef.current) return;
      restorePendingRef.current = false;
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
      if (navigation?.type !== 'reload') return;
      try {
        const raw = window.sessionStorage.getItem(SCROLL_POSITION_KEY);
        if (!raw) return;
        const position = JSON.parse(raw) as StoredScrollPosition;
        if (position.href !== window.location.pathname + window.location.search) return;
        if (!Number.isFinite(position.x) || !Number.isFinite(position.y)) return;

        window.requestAnimationFrame(() => {
          window.requestAnimationFrame(() => {
            window.scrollTo({ left: position.x, top: position.y, behavior: 'instant' as ScrollBehavior });
          });
        });
      } catch {
        // Ignore invalid or unavailable saved positions.
      }
    };

    const onPageHide = () => save();
    const onPageshow = () => restore();

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pagehide', onPageHide);
    window.addEventListener('pageshow', onPageshow);
    restore();

    return () => {
      if (scrollFrameRef.current) cancelAnimationFrame(scrollFrameRef.current);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pagehide', onPageHide);
      window.removeEventListener('pageshow', onPageshow);
    };
  }, [enabled]);
}
