import Image from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { CONTACT_WHATSAPP_LINK } from '@/lib/contactLinks';
import { workArticles, type WorkArticle } from '@/data/work-articles';
import styles from './WorkEditorial.module.css';

type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4';

function ArticleImage({
  article,
  featured = false,
}: {
  article: WorkArticle;
  featured?: boolean;
}) {
  return (
    <div className={`${styles.media} ${featured ? styles.featuredMedia : ''}`}>
      {article.image ? (
        <Image
          className={styles.mediaImage}
          src={article.image}
          alt={article.imageAlt ?? article.title}
          fill
          sizes={featured
            ? '(max-width: 700px) calc(100vw - 48px), (max-width: 1288px) calc(100vw - 48px), 1192px'
            : '(max-width: 620px) calc(100vw - 48px), (max-width: 1000px) calc((100vw - 76px) / 2), (max-width: 1288px) calc((100vw - 104px) / 3), 379px'}
        />
      ) : (
        <div
          className={styles.placeholder}
          aria-hidden="true"
          style={{
            background: `radial-gradient(120% 90% at 50% 0, ${article.placeholderColors[0]}, ${article.placeholderColors[1]})`,
          }}
        >
          Factory photo
        </div>
      )}
    </div>
  );
}

export function WorkIntro({ heading = 'h1' }: { heading?: 'h1' | 'h2' }) {
  const Heading = heading;

  return (
    <div className={styles.intro}>
      <Heading>
        Stories from our factory floor, showing how every order is made.
      </Heading>
    </div>
  );
}

function ReadArticlePill() {
  return (
    <span className={styles.button}>
      Read article <span aria-hidden="true">↗</span>
    </span>
  );
}

export function FeaturedArticle({
  article,
  heading = 'h2',
}: {
  article: WorkArticle;
  heading?: 'h2' | 'h3';
}) {
  const Heading = heading;

  return (
    <a
      className={styles.featured}
      href="#"
      aria-label={`Read article: ${article.title}`}
    >
      {/* TODO: Point to the article when article detail pages are available. */}
      <ArticleImage article={article} featured />
      <div className={styles.featuredOverlay}>
        <div>
          <Heading>{article.title}</Heading>
          <p>{article.summary}</p>
        </div>
        <ReadArticlePill />
      </div>
    </a>
  );
}

export function ArticleCard({
  article,
  index,
  heading = 'h3',
}: {
  article: WorkArticle;
  index: number;
  heading?: 'h3' | 'h4';
}) {
  const Heading = heading;

  return (
    <a
      className={styles.articleCard}
      href="#"
      aria-label={`Read article: ${article.title}`}
      style={{ '--i': index } as CSSProperties}
    >
      {/* TODO: Point to the article when article detail pages are available. */}
      <ArticleImage article={article} />
      <Heading>{article.title}</Heading>
      <p>{article.summary}</p>
      <span className={styles.more}>
        <span className={styles.moreLabel}>Read article</span>
        <span className={styles.moreArrow} aria-hidden="true">↗</span>
      </span>
    </a>
  );
}

export function ArticleGrid({
  articles,
  heading = 'h3',
}: {
  articles: WorkArticle[];
  heading?: 'h3' | 'h4';
}) {
  return (
    <div className={styles.articleGrid}>
      {articles.map((article, index) => (
        <ArticleCard
          key={article.slug}
          article={article}
          index={index}
          heading={heading}
        />
      ))}
    </div>
  );
}

export function WorkCta() {
  return (
    <section className={styles.cta} aria-labelledby="work-cta-heading">
      <h2 id="work-cta-heading">Have a design in mind?</h2>
      <p>Send us your sketch or tech pack. We&apos;ll reply within 24 hours.</p>
      <div className={styles.buttons}>
        <Link className={`${styles.button} ${styles.solidButton}`} href="/contact">
          Request a quote <span aria-hidden="true">↗</span>
        </Link>
        <a
          className={`${styles.button} ${styles.outlineButton}`}
          href={CONTACT_WHATSAPP_LINK}
          target="_blank"
          rel="noopener noreferrer"
        >
          Chat on WhatsApp <span aria-hidden="true">↗</span>
        </a>
      </div>
    </section>
  );
}

export function WorkEditorial({ home = false }: { home?: boolean }) {
  const headingLevel = home
    ? { intro: 'h2' as const, featured: 'h3' as const, article: 'h4' as const }
    : { intro: 'h1' as const, featured: 'h2' as const, article: 'h3' as const };

  return (
    <>
      {home && (
        <div className={styles.homeHeading}>
          <p>(02) — WORK</p>
          <Link href="/work">
            View all work <span aria-hidden="true">↗</span>
          </Link>
        </div>
      )}
      <WorkIntro heading={headingLevel.intro} />
      <FeaturedArticle article={workArticles[0]} heading={headingLevel.featured} />
      <ArticleGrid articles={workArticles.slice(1)} heading={headingLevel.article} />
      {!home && <WorkCta />}
    </>
  );
}

export function HomeWorkSection() {
  return (
    <section className={styles.homeSection} aria-label="Work">
      <div className={styles.container}>
        <WorkEditorial home />
      </div>
    </section>
  );
}
