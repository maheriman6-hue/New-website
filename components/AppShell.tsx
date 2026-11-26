'use client';

import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import {
  CONTACT_EMAIL,
  CONTACT_MAILTO_LINK,
  CONTACT_WHATSAPP_LINK,
  WHATSAPP_DISPLAY_NUMBER,
} from '@/lib/contactLinks';

const navItems = [
  { label: 'Work', href: '/work' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'View Products', href: '/viewproducts' },
];

export function AppShell({
  children,
  heroTone = 'dark',
  overlayHeader = false,
}: {
  children: React.ReactNode;
  heroTone?: 'dark' | 'light';
  overlayHeader?: boolean;
}) {
  const pathname = usePathname();
  const footerRef = useRef<HTMLElement | null>(null);
  const [footerVisible, setFooterVisible] = useState(false);
  const [pressedLink, setPressedLink] = useState<string | null>(null);

  useEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setFooterVisible(true);
        observer.disconnect();
      }
    }, { threshold: 0.15 });

    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#f2eee6]">
      <header className={[
        'site-header sticky top-0 z-30 flex items-start justify-between px-4 pt-4 sm:px-6 lg:px-7',
        overlayHeader ? 'site-header--overlay' : '',
        pathname === '/contact' ? 'contact-header' : '',
      ].join(' ')}>
        <Link href="/" className="brand-pill" aria-label="Zateef International home">
          <Image
            src="/images/zateef-z-logo.png"
            alt=""
            width={26}
            height={32}
            priority
          />
        </Link>

        <nav
          aria-label="Main navigation"
          className={[
            'app-nav-pill mt-0 flex items-center rounded-full border px-3 py-2 shadow-soft backdrop-blur-[2px]',
            heroTone === 'light' && pathname !== '/contact'
              ? 'border-black/10 bg-[rgba(255,255,255,0.22)]'
              : 'border-white/10 bg-[rgba(22,22,22,0.40)]',
          ].join(' ')}
        >
          {navItems.map((item) => {
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);

            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? (pathname === item.href ? 'page' : 'location') : undefined}
                data-pressed={pressedLink === item.href ? '' : undefined}
                onPointerDown={(event) => {
                  if (event.pointerType === 'touch' && event.isPrimary) setPressedLink(item.href);
                }}
                onPointerUp={() => setPressedLink(null)}
                onPointerCancel={() => setPressedLink(null)}
                className={[
                  'app-nav-link relative whitespace-nowrap px-3 py-1 text-[15px] font-medium',
                  active ? 'text-[#f6f2ea]' : 'text-[#f6f2ea]/90',
                ].join(' ')}
              >
                <span className="app-nav-link__label relative z-10">{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </header>

      <main>{children}</main>

      <footer
        ref={footerRef}
        className={[
          'footer-motion relative z-20 border-t border-[#e8261a] bg-[#0a0a0a] px-4 pb-8 pt-5 sm:px-6 lg:px-7',
          pathname === '/contact' ? 'contact-footer' : '',
          footerVisible ? 'is-in-view' : '',
        ].join(' ')}
      >
        <div className="footer-motion__rule" />

        <div className="grid grid-cols-2 items-start gap-x-4 gap-y-7 pt-6 sm:grid-cols-3 sm:gap-x-8 lg:gap-8">
          <div className="min-w-0">
            <div className="mb-6 space-y-3 text-[15px]">
              <Link href="/work" className="block text-[#f5f1ea]">Work</Link>
              <Link href="/about" className="block text-[#f5f1ea]">About</Link>
              <Link href="/contact" className="block text-[#f5f1ea]">Contact</Link>
            </div>

            <div className="space-y-2 text-[12px] uppercase tracking-[0.08em] text-[#f5f1ea]/75">
              <div className="font-mono">Based in</div>
              <div className="font-mono">Sialkot</div>
              <div className="font-mono">Pakistan</div>
            </div>
          </div>

          <div className="col-start-1 row-start-2 flex min-w-0 flex-col gap-2.5 text-[15px] leading-relaxed text-[#f5f1ea] sm:col-start-auto sm:row-start-auto sm:text-[17px]">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#f5f1ea]/75">Social</div>
            <div><a href="https://www.instagram.com/zateef_international?mdxt=MW12c3MONDIKNmVjMg==" target='_blank' rel="noopener noreferrer">Instagram</a></div>
            <div>LinkedIn</div>
          </div>

          <div className="col-start-2 row-start-1 flex min-w-0 flex-col gap-2.5 text-[15px] leading-relaxed text-[#f5f1ea] sm:col-start-auto sm:row-start-auto sm:text-[17px]">
            <div className="font-mono text-[11px] uppercase tracking-[0.18em] text-[#f5f1ea]/75">Contact</div>
            <a className="break-words" href={CONTACT_MAILTO_LINK}>{CONTACT_EMAIL}</a>
            <div><a href={CONTACT_WHATSAPP_LINK} target="_blank" rel="noopener noreferrer">{WHATSAPP_DISPLAY_NUMBER}</a></div>
          </div>
        </div>

        <div className="footer-motion__wordmark mt-8 text-center text-[clamp(5rem,17vw,24rem)] font-display tracking-wide font-black uppercase leading-[0.8] tracking-[-0.08em] text-[#f2eee6]">
          ZATEEF
          <div className="text-[clamp(1.5rem,4vw,2.5rem)] font-mono tracking-[0.18em] text-[#f2eee6]/75">
            INTERNATIONAL
          </div>
        </div>
      </footer>
    </div>
  );
}
