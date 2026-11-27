import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { AppShell } from '@/components/AppShell';
import { productSamples } from '@/data/product-samples';
import { puffPrintingImage } from '@/data/work-card-images';
import styles from './puff-printing.module.css';

const puffSamples = productSamples.filter((sample) => sample.processArticle === 'puff-printing');

export const metadata: Metadata = {
  title: 'Puff Printing – ZATEEF International',
  description: 'See how screen-printed ink rises on fleece, how to prepare artwork for puff printing, and what to check on a garment sample.',
};

export default function PuffPrintingPage() {
  return (
    <AppShell>
      <article className={styles.page}>
        <Link href="/work" className={styles.back}>← Back to Work</Link>
        <header className={styles.hero}>
          <div className={styles.intro}>
            <p className={styles.label}>Screen printing technique</p>
            <h1>Puff printing</h1>
            <p>
              When puff ink is heated during curing, it expands above the surface of the fabric.
              On a fleece hoodie, you can see the rounded edges catch the light and feel the raised print under your hand.
            </p>
          </div>
          <figure className={styles.cover}>
            <Image
              src={puffPrintingImage.image}
              alt={puffPrintingImage.imageAlt}
              fill
              sizes="(max-width: 760px) calc(100vw - 32px), (max-width: 1248px) 53vw, 655px"
              preload
            />
            <figcaption>Raised puff ink on fleece · illustrative close-up</figcaption>
          </figure>
        </header>

        <section className={styles.process} aria-labelledby="puff-process-title">
          <h2 id="puff-process-title">From artwork to raised print</h2>
          <ol className={styles.steps}>
            <li>
              <h3>Give the artwork room</h3>
              <p>Start with bold strokes and open gaps. On a chest logo, check that letter openings stay clear at the actual print size.</p>
            </li>
            <li>
              <h3>Screen print and cure</h3>
              <p>The screen deposits the ink onto the garment. During curing, the puff additive expands to give the printed areas their raised profile.</p>
            </li>
            <li>
              <h3>Check the sample on fleece</h3>
              <p>Look at the print from the side for even height, then check the edges and color. Wash-test the sample on the chosen fabric before approving bulk production.</p>
            </li>
          </ol>
          <p className={styles.source}>
            <a href="https://www.iccink.com/blog/using-puff-ink">Ink expansion and sampling guidance from International Coatings ↗</a>
          </p>
        </section>

        <section className={styles.apparel} aria-labelledby="puff-apparel-title">
          <div className={styles.apparelCopy}>
            <h2 id="puff-apparel-title">Puff printing on streetwear</h2>
            <p>
              Try a bold chest graphic on a pullover hoodie or use a smaller raised emblem on a crewneck.
              For a sample, send the artwork at print size with the garment color and placement marked.
            </p>
            <div className={styles.actions}>
              <Link href="/viewproducts">View products <span aria-hidden="true">↗</span></Link>
              <Link href="/contact">Request a quote <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <div className={styles.samples}>
            {puffSamples.map((sample) => (
              <figure className={styles.sample} key={sample.slug}>
                <div>
                  <Image
                    src={sample.image}
                    alt={sample.alt}
                    fill
                    sizes="(max-width: 760px) 42vw, 235px"
                  />
                </div>
                <figcaption>{sample.title}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </article>
    </AppShell>
  );
}
