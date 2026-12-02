'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const frames = [
  {
    src: '/media/articles/sublimation-transfer.png',
    alt: 'Teal sublimation print beside white fabric on a worktable',
    shape: 'wide',
    tilt: '-3deg',
    position: '50% 52%',
  },
  {
    src: '/media/articles/embroidery-thread.png',
    alt: 'Red and cream embroidery thread held against a color swatch card',
    shape: 'portrait',
    tilt: '2.5deg',
    position: '46% 50%',
  },
  {
    src: '/media/articles/embroidery-finishing-sialkot.png',
    alt: 'A worker removing the backing from a navy embroidered garment',
    shape: 'wide',
    tilt: '-2deg',
    position: '53% 52%',
  },
  {
    src: '/media/articles/packing-dispatch-sialkot.png',
    alt: 'Folded garments and open boxes at a packing station',
    shape: 'portrait',
    tilt: '3deg',
    position: '52% 48%',
  },
];

export function FramesStrip() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  function scrollFrames(direction: -1 | 1) {
    const viewport = viewportRef.current;
    if (!viewport) return;

    viewport.scrollBy({
      left: direction * viewport.clientWidth * 0.8,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
    });
  }

  useLayoutEffect(() => {
    const section = sectionRef.current;
    if (!section) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      section.querySelectorAll<HTMLElement>('.frames-strip__drift').forEach((image, index) => {
        gsap.fromTo(
          image,
          { y: index % 2 === 0 ? 24 : -24 },
          {
            y: index % 2 === 0 ? -24 : 24,
            ease: 'none',
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 0.7,
              onEnter: () => { image.style.willChange = 'transform'; },
              onEnterBack: () => { image.style.willChange = 'transform'; },
              onLeave: () => { image.style.willChange = 'auto'; },
              onLeaveBack: () => { image.style.willChange = 'auto'; },
            },
          },
        );
      });
    }, section);

    return () => media.revert();
  }, []);

  return (
    <section ref={sectionRef} className="frames-strip" aria-labelledby="frames-strip-heading">
      <div className="frames-strip__header">
        <span className="frames-strip__eyebrow">(04) — FRAMES</span>
        <h2 id="frames-strip-heading" className="frames-strip__heading">
          In-betweens <span>&amp; outtakes</span>
        </h2>
      </div>
      <div className="frames-strip__gallery">
        <nav className="frames-strip__controls" aria-label="Browse frames">
          <button type="button" aria-label="Show previous frames" aria-controls="frames-strip-gallery" onClick={() => scrollFrames(-1)}>
            <span aria-hidden="true">←</span>
          </button>
          <button type="button" aria-label="Show next frames" aria-controls="frames-strip-gallery" onClick={() => scrollFrames(1)}>
            <span aria-hidden="true">→</span>
          </button>
        </nav>
        <div className="frames-strip__viewport" id="frames-strip-gallery" ref={viewportRef}>
          <div className="frames-strip__track">
            {frames.map((frame, index) => (
              <figure
                className={`frames-strip__frame frames-strip__frame--${frame.shape}`}
                key={frame.src}
                style={{ '--frame-tilt': frame.tilt } as React.CSSProperties}
              >
                <div className="frames-strip__drift">
                  <Image
                    className="frames-strip__image"
                    src={frame.src}
                    alt={frame.alt}
                    fill
                    sizes={frame.shape === 'wide'
                      ? '(max-width: 700px) 74vw, (max-width: 758px) 288px, (min-width: 2022px) 768px, 38vw'
                      : '(max-width: 700px) 48vw, (max-width: 838px) 176px, (min-width: 1981px) 416px, 21vw'}
                    style={{ objectPosition: frame.position }}
                  />
                </div>
                <figcaption className="frames-strip__index">FRAME / {String(index + 1).padStart(2, '0')}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
