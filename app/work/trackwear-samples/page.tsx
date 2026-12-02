import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { WorkCta } from '@/components/WorkEditorial';
import { trackwearSamples } from '@/data/work-concept';
import { minimumConfirmation, orderMinimums } from '@/data/order-minimums';
import styles from '../club-warmup-concept/concept.module.css';

export const metadata: Metadata = {
  title: 'Trackwear Sample Showcase | Zateef International',
  description: trackwearSamples.summary,
};

export default function TrackwearSamplesPage() {
  return (
    <AppShell heroTone="dark">
      <article className={styles.page}>
        <Link href="/work">← Back to Work</Link>
        <header>
          <p className={styles.label}>Physical samples</p>
          <h1>{trackwearSamples.title}</h1>
          <p>{trackwearSamples.summary}</p>
        </header>
        <figure>
          <Image src={trackwearSamples.image} alt={trackwearSamples.alt} width={1440} height={960}
            sizes="(max-width: 1000px) calc(100vw - 2rem), 960px" />
          <figcaption>AI-assisted studio visualization based on photos of the original Zateef samples.</figcaption>
        </figure>
        <div className={styles.details}>
          <section>
            <h2>Color-block track jacket</h2>
            <p>A black full-zip jacket with olive shoulder and sleeve panels, white sleeve bands, dark cuffs, and a zip pocket.</p>
          </section>
          <section>
            <h2>Striped track pants</h2>
            <p>Charcoal track pants with a drawstring waistband, side pockets, and contrasting white stripes.</p>
          </section>
          <section>
            <h2>Contrast-panel quarter-zip</h2>
            <p>A charcoal pullover with curved ivory panels, white sleeve stripes, ribbed cuffs and hem, and a front pouch pocket.</p>
          </section>
        </div>
        <section>
          <h2 id="before-you-order">Before you order</h2>
          <div className={styles.details}>
            <section>
              <h3>Start with a paid sample</h3>
              <p>Ask for a quote on one custom sample so you can review fit, finish, and trim before placing a bulk order.</p>
            </section>
            <section>
              <h3>Minimums and mixed sizes</h3>
              <ul>
                {orderMinimums.map(({ category, minimum, note }) => (
                  <li key={category}><strong>{category}.</strong> Typically {minimum}. {note}</li>
                ))}
              </ul>
              <p>{minimumConfirmation}</p>
            </section>
            <section>
              <h3>Ask about volume pricing</h3>
              <p>Share your expected order quantity and delivery date so we can confirm available pricing tiers and current lead times.</p>
            </section>
          </div>
        </section>
        <WorkCta />
      </article>
    </AppShell>
  );
}
