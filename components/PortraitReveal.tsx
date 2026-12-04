'use client';

import Image from 'next/image';
import { useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const steps = Array.from({ length: 10 }, (_, index) => index);

export function PortraitReveal() {
  const sectionRef = useRef<HTMLElement | null>(null);

  useLayoutEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const section = sectionRef.current;
    if (!section || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const shutters = section.querySelectorAll<HTMLElement>('.portrait-reveal__shutter');
    const context = gsap.context(() => {
      gsap.set(shutters, { scaleY: 1, transformOrigin: 'center bottom' });
      gsap.to(shutters, {
        scaleY: 0,
        duration: 0.7,
        stagger: 0.07,
        ease: 'power3.inOut',
        scrollTrigger: {
          trigger: section,
          start: 'top 78%',
          once: true,
        },
        onStart: () => shutters.forEach((shutter) => { shutter.style.willChange = 'transform, opacity'; }),
        onComplete: () => shutters.forEach((shutter) => { shutter.style.willChange = 'auto'; }),
      });
    }, section);

    return () => context.revert();
  }, []);

  return (
    <section ref={sectionRef} className="portrait-reveal" aria-labelledby="sample-manager-heading">
      <div className="portrait-reveal__image-wrap">
        <Image
          className="portrait-reveal__image"
          src="/media/about/sample-development-manager.webp"
          alt="Zateef International’s Sample Development and Quality Manager"
          fill
          priority
          sizes="(max-width: 700px) 90vw, (max-width: 1100px) 39vw, 440px"
        />
        <div className="portrait-reveal__shutters" aria-hidden="true">
          {steps.map((step) => <span className="portrait-reveal__shutter" key={step} />)}
        </div>
      </div>
      <div className="portrait-reveal__profile">
        <p className="portrait-reveal__eyebrow">Meet the team</p>
        <h2 id="sample-manager-heading">Sample Development &amp; Quality Manager</h2>
        <p className="portrait-reveal__intro">
          With <strong>16 years of experience</strong> in pattern making and sample development, he leads the work
          from your brief to a garment you can review before approving bulk production.
        </p>
        <dl className="portrait-reveal__responsibilities">
          <div>
            <dt>Pattern &amp; sample development</dt>
            <dd>He develops patterns from your design and oversees the construction of your sample.</dd>
          </div>
          <div>
            <dt>Sample inspection</dt>
            <dd>He checks fit, measurements, stitching, and finish against your brief before the sample is sent for approval.</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
