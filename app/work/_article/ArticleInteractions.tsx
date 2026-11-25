'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './article.module.css';

type SectionLink = { id: string; title: string };

export function ArticleSideMenu({ label, sections }: { label: string; sections: SectionLink[] }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver((entries) => {
      const section = entries.find((entry) => entry.isIntersecting);
      if (section) setActive(section.target.id);
    }, { rootMargin: '-25% 0px -65% 0px' });

    for (const { id } of sections) {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [sections]);

  return (
    <aside>
      <nav aria-label={label}>
        <span className={styles.mono}>{label}</span>
        {sections.map(({ id, title }) => (
          <a key={id} href={`#${id}`} aria-current={active === id ? 'location' : undefined}>
            {title}
          </a>
        ))}
      </nav>
    </aside>
  );
}

export function ArticleReveal({ rootId }: { rootId: string }) {
  useEffect(() => {
    const root = document.getElementById(rootId);
    if (!root || !('IntersectionObserver' in window)) return;

    const elements = Array.from(root.querySelectorAll<HTMLElement>('[data-work-article-delay]'));
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const element = entry.target as HTMLElement;
        element.style.setProperty('--d', `${element.dataset.workArticleDelay}ms`);
        element.dataset.workArticleReveal = 'visible';
        observer.unobserve(element);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    for (const element of elements) {
      if (element.getBoundingClientRect().top >= window.innerHeight) {
        element.dataset.workArticleReveal = 'pending';
      }
      observer.observe(element);
    }
    return () => {
      observer.disconnect();
      for (const element of elements) delete element.dataset.workArticleReveal;
    };
  }, [rootId]);

  return null;
}

export function ReadingProgress() {
  const bar = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = bar.current;
    if (!element) return;

    const update = () => {
      const root = document.documentElement;
      const scrollable = root.scrollHeight - root.clientHeight;
      const progress = scrollable > 0 ? Math.max(0, Math.min(1, root.scrollTop / scrollable)) : 0;
      element.style.transform = `scaleX(${progress})`;
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    const observer = new ResizeObserver(update);
    observer.observe(document.body);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      observer.disconnect();
    };
  }, []);

  return <div ref={bar} className={styles.progress} aria-hidden="true" />;
}
