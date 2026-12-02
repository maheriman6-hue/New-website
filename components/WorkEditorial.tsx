import Image, { getImageProps } from 'next/image';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { CONTACT_WHATSAPP_LINK } from '@/lib/contactLinks';
import { workArticleHref, workArticles, type WorkArticle } from '@/data/work-articles';
import { workCardImages } from '@/data/work-card-images';
import { trackwearSamples, warmupConcept } from '@/data/work-concept';
import styles from './WorkEditorial.module.css';

type HeadingLevel = 'h1' | 'h2' | 'h3' | 'h4';

const featuredSizes = '(max-width: 1240px) calc(100vw - 48px), 1192px';
const gridSizes = '(max-width: 620px) calc(100vw - 48px), (max-width: 1000px) calc((100vw - 76px) / 2), (max-width: 1240px) calc((100vw - 104px) / 3), 379px';
const homeCardSizes = '(max-width: 440px) 92px, (max-width: 900px) 210px, (max-width: 1300px) 20vw, 245px';
const articles = workArticles.map((article) => ({ ...article, ...workCardImages[article.route] }));

function FeaturedPicture({ desktop, mobile, alt, eager }: { desktop: string; mobile: string; alt: string; eager: boolean }) {
  const { props: { srcSet: portrait } } = getImageProps({
    src: mobile, alt, width: 1600, height: 2000, sizes: 'calc(100vw - 48px)',
  });
  const { props: { alt: imageAlt, ...landscape } } = getImageProps({
    src: desktop, alt, width: 2100, height: 1000, sizes: featuredSizes,
    className: styles.mediaImage, loading: eager ? 'eager' : 'lazy', fetchPriority: eager ? 'high' : undefined,
  });

  return (
    <picture>
      <source media="(max-width: 700px)" srcSet={portrait} sizes="calc(100vw - 48px)" />
      <img {...landscape} alt={imageAlt} />
    </picture>
  );
}

function ArticleImage({
  article,
  featured = false,
  home = false,
}: {
  article: WorkArticle;
  featured?: boolean;
  home?: boolean;
}) {
  return (
    <div className={`${styles.media} ${featured ? styles.featuredMedia : ''}`}>
      {featured && article.image && article.mobileImage ? (
        <FeaturedPicture desktop={article.image} mobile={article.mobileImage} alt={article.imageAlt ?? article.title} eager={!home} />
      ) : article.image ? (
        <Image
          className={styles.mediaImage}
          src={article.image}
          alt={article.imageAlt ?? article.title}
          fill
          sizes={featured ? featuredSizes : home ? homeCardSizes : gridSizes}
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
  home = false,
}: {
  article: WorkArticle;
  heading?: 'h2' | 'h3';
  home?: boolean;
}) {
  const Heading = heading;

  return (
    <Link
      className={styles.featured}
      href={workArticleHref(article.route)}
      aria-label={`Read article: ${article.title}`}
    >
      <ArticleImage article={article} featured home={home} />
      <div className={styles.featuredOverlay}>
        <div>
          <Heading>{article.title}</Heading>
          <p>{article.summary}</p>
        </div>
        <ReadArticlePill />
      </div>
    </Link>
  );
}

export function ArticleCard({
  article,
  index,
  heading = 'h3',
  home = false,
}: {
  article: WorkArticle;
  index: number;
  heading?: 'h3' | 'h4';
  home?: boolean;
}) {
  const Heading = heading;

  return (
    <Link
      className={styles.articleCard}
      href={workArticleHref(article.route)}
      aria-label={`Read article: ${article.title}`}
      style={{ '--i': index } as CSSProperties}
    >
      <ArticleImage article={article} home={home} />
      <Heading>{article.title}</Heading>
      <p>{article.summary}</p>
      <span className={styles.more}>
        <span className={styles.moreLabel}>Read article</span>
        <span className={styles.moreArrow} aria-hidden="true">↗</span>
      </span>
    </Link>
  );
}

export function ArticleGrid({
  articles,
  heading = 'h3',
  home = false,
}: {
  articles: WorkArticle[];
  heading?: 'h3' | 'h4';
  home?: boolean;
}) {
  return (
    <div className={home ? styles.homeCards : styles.articleGrid}>
      {articles.map((article, index) => (
        <ArticleCard
          key={article.slug}
          article={article}
          index={index}
          heading={heading}
          home={home}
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
      {home && (
        <Link href={trackwearSamples.href} className={styles.homeSample}>
          <Image src={trackwearSamples.image} alt={trackwearSamples.alt} width={1440} height={960}
            sizes="(max-width: 620px) calc(100vw - 48px), 35vw" />
          <div>
            <h3>{trackwearSamples.title}</h3>
            <p>{trackwearSamples.summary}</p>
            <span>View samples <span aria-hidden="true">↗</span></span>
          </div>
        </Link>
      )}
      <FeaturedArticle article={articles[0]} heading={headingLevel.featured} home={home} />
      <ArticleGrid articles={home ? articles.slice(1, 5) : articles.slice(1)} heading={headingLevel.article} home={home} />
      {!home && (
        <>
          <section className={styles.conceptSection} aria-labelledby="work-concept-heading">
            <h2 id="work-concept-heading">Samples and concepts</h2>
            <div className={styles.articleGrid}>
              {[trackwearSamples, warmupConcept].map((feature) => (
              <Link href={feature.href} className={styles.articleCard} key={feature.href}>
                <div className={styles.media}>
                  <Image className={styles.mediaImage} src={feature.image} alt={feature.alt}
                    fill sizes={gridSizes} />
                </div>
                <h3>{feature.title}</h3>
                <p>{feature.summary}</p>
                <span className={styles.more}>View feature <span aria-hidden="true">↗</span></span>
              </Link>
              ))}
            </div>
          </section>
          <WorkCta />
        </>
      )}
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
