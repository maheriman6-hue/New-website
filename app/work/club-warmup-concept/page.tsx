import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { WorkCta } from '@/components/WorkEditorial';
import { warmupConcept } from '@/data/work-concept';
import styles from './concept.module.css';

export const metadata: Metadata = {
  title: 'Club Warm-Up Capsule Concept | Zateef International',
  description: warmupConcept.summary,
};

export default function ClubWarmupConceptPage() {
  return (
    <AppShell heroTone="dark">
      <article className={styles.page}>
        <Link href="/work">← Back to Work</Link>
        <header>
          <p className={styles.label}>Concept case study · Fictional brief</p>
          <h1>{warmupConcept.title}</h1>
          <p>A local sports club needs three pieces its members can wear to warm up, travel, and represent the team off the pitch.</p>
        </header>
        <figure>
          <Image src={warmupConcept.image} alt={warmupConcept.alt} width={1440} height={960}
            sizes="(max-width: 1000px) calc(100vw - 2rem), 960px" />
          <figcaption>AI-generated concept imagery for the proposed collection.</figcaption>
        </figure>
        <div className={styles.details}>
          <section>
            <h2>The brief</h2>
            <p>Build a coordinated hoodie, tee, and jogger set around navy and ivory, with one small club crest repeated across the pieces.</p>
          </section>
          <section>
            <h2>Proposed fabrics and finish</h2>
            <p>Brushed fleece for the navy hoodie and joggers, cotton jersey for the ivory tee, and a compact embroidered crest. Test the embroidery separately on fleece and jersey to check how each fabric sits around the stitches.</p>
          </section>
          <section>
            <h2>What the sample would confirm</h2>
            <p>Check fit and movement, compare crest placement on all three garments, and wash the sample to check for shrinkage or puckering before approving the bulk specification.</p>
          </section>
        </div>
        <figure>
          <Image src="/media/work/club-warmup-embroidery.webp"
            alt="Concept close-up of cream embroidery on navy fleece" width={1440} height={960}
            sizes="(max-width: 1000px) calc(100vw - 2rem), 960px" />
          <figcaption>AI-generated detail study for the proposed embroidery.</figcaption>
        </figure>
        <WorkCta />
      </article>
    </AppShell>
  );
}
