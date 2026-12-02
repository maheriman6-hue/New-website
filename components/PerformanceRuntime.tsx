'use client';

import { usePathname } from 'next/navigation';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import Lenis from 'lenis';
import { workArticleHref, workArticles } from '@/data/work-articles';
import { initializePerformanceMode, markLitePerformanceMode } from '@/lib/perf';

const articlePaths = new Set(workArticles.map(({ route }) => workArticleHref(route)));

export function PerformanceRuntime() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin');
  const scroller = useRef<Lenis | null>(null);

  useLayoutEffect(() => {
    if (isAdminRoute) return;

    initializePerformanceMode();

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const lenis = new Lenis({ autoRaf: false, smoothWheel: !motion.matches });
    const updateMotionPreference = () => {
      lenis.options.smoothWheel = !motion.matches;
    };
    motion.addEventListener('change', updateMotionPreference);
    scroller.current = lenis;
    let probeStart = 0;
    let probeFrames = 0;
    let probeComplete = false;

    const beginFrameProbe = () => {
      if (probeComplete || probeStart !== 0) return;
      probeStart = performance.now();
      probeFrames = 0;
    };

    const onHeroTransition = () => beginFrameProbe();
    const onQuoteModalOpen = () => lenis.stop();
    const onQuoteModalClose = () => lenis.start();
    const onTick = (time: number) => {
      lenis.raf(time * 1000);
      if (probeStart === 0 || probeComplete || document.visibilityState !== 'visible') return;

      probeFrames += 1;
      const elapsed = performance.now() - probeStart;
      if (elapsed < 1000) return;

      const averageFps = (probeFrames * 1000) / elapsed;
      document.documentElement.dataset.perfProbeFps = averageFps.toFixed(1);
      probeComplete = true;
      if (averageFps < 45) markLitePerformanceMode();
    };

    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add(onTick);
    document.addEventListener('hero:transition-start', onHeroTransition);
    document.addEventListener('quote-modal:open', onQuoteModalOpen);
    document.addEventListener('quote-modal:close', onQuoteModalClose);

    return () => {
      motion.removeEventListener('change', updateMotionPreference);
      document.removeEventListener('hero:transition-start', onHeroTransition);
      document.removeEventListener('quote-modal:open', onQuoteModalOpen);
      document.removeEventListener('quote-modal:close', onQuoteModalClose);
      gsap.ticker.remove(onTick);
      lenis.destroy();
      scroller.current = null;
    };
  }, [isAdminRoute]);

  useLayoutEffect(() => {
    if (!articlePaths.has(pathname) || window.location.hash) return;

    // Clear any momentum from the previous page before the article paints.
    const lenis = scroller.current;
    const wasRunning = lenis && !lenis.isStopped;
    if (wasRunning) lenis.stop();
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    if (wasRunning) lenis.start();
  }, [pathname]);

  return null;
}
