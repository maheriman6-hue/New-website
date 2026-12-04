import Image from 'next/image';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { HomeHeroSlider } from '@/components/HomeHeroSlider';
import { IntroStatement } from '@/components/IntroStatement';
import { SelectedWork } from '@/components/SelectedWork';
import { ReelBlock } from '@/components/ReelBlock';
import { FramesStrip } from '@/components/FramesStrip';
import { RedCTA } from '@/components/RedCTA';
import { Cursor } from '@/components/Cursor';

export default function Home() {
  return (
    <AppShell heroTone="dark" overlayHeader>
      <div className="selection:bg-[#e8261a] selection:text-[#0a0a0a]">
        <HomeHeroSlider />
        <section className="home-sample-lead" aria-labelledby="home-sample-lead-heading">
          <div className="home-sample-lead__card">
            <div className="home-sample-lead__portrait">
              <Image
                src="/media/about/sample-development-manager.webp"
                alt="Zateef International’s Sample Development and Quality Manager"
                fill
                sizes="(max-width: 700px) 84px, 128px"
              />
            </div>
            <h2 id="home-sample-lead-heading">
              <span>16 years</span> in pattern making and sampling
            </h2>
            <p>Our Sample Development &amp; Quality Manager oversees your sample and checks fit, stitching, and finish before it goes to you for approval.</p>
            <Link className="home-sample-lead__link" href="/about">
              Meet your sample lead <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>
        <IntroStatement />
        <SelectedWork />
        <ReelBlock />
        <FramesStrip />
        <RedCTA />
        <Cursor />
      </div>
    </AppShell>
  );
}
