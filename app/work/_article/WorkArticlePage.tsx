import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import { AppShell } from '@/components/AppShell';
import { workArticleHref, workArticles } from '@/data/work-articles';
import { WHATSAPP_NUMBER } from '@/lib/contactLinks';
import { ArticleFaq, ArticleIntro, ArticleMedia, ArticleSteps } from './ArticleComponents';
import { ArticleReveal, ArticleSideMenu, ReadingProgress } from './ArticleInteractions';
import { ProcessStory } from './ProcessStory';
import { processArticles } from './process-articles';
import { sublimationArticle } from '../sublimation/article-data';
import type { ArticleContent, Placement } from './types';
import styles from './article.module.css';

const rootId = 'work-process-article';
const photoLabel = 'Factory photo';
const whatsappMessage = "Hi, I'd like to request a quote for clothing manufacturing.";
const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;
const relatedSizes = '(max-width: 700px) calc(100vw - 74px), (max-width: 960px) calc((100vw - 120px) / 2), 334px';

export function articleMetadata({ title, lead }: ArticleContent): Metadata {
  return { title: `${title} – ZATEEF International`, description: lead };
}

const markers = {
  chest: [60, 30, 6],
  sleeve: [17, 28, 5],
  cap: [50, 46, 6],
  back: [50, 48, 13],
} as const;

function PlacementCards({ placements }: { placements: readonly Placement[] }) {
  return (
    <div className={styles.places}>
      {placements.map(({ title, description, position }, index) => {
        const [cx, cy, r] = markers[position];
        return (
          <div className={styles.place} key={title} data-work-article-delay={index * 70}>
            <svg viewBox="0 0 100 90" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" aria-hidden="true">
              {position === 'cap' ? (
                <path d="M18 62a32 32 0 0 1 64 0ZM18 62h72" />
              ) : (
                <path d="M30 8 10 20l8 16 10-6v52h44V30l10 6 8-16L70 8Q50 20 30 8Z" />
              )}
              <circle cx={cx} cy={cy} r={r} fill="#e0282e" stroke="none" />
            </svg>
            <b>{title}</b>
            <p>{description}</p>
          </div>
        );
      })}
    </div>
  );
}

export function WorkArticlePage({ content }: { content: ArticleContent }) {
  const { sections, photos, story } = content;
  const entries = Object.entries(sections);
  const sectionLinks = entries.map(([id, { title }]) => ({ id, title }));

  return (
    <AppShell>
      <div key={content.title} className={styles.page} id={rootId}>
        <ReadingProgress />
        <ArticleReveal rootId={rootId} />
        <div className={styles.wrap}>
          <ArticleIntro title={content.title} back="Back to Work" lead={content.lead} info={content.info}>
            {!story && <ArticleMedia photo={photos.cover} label={photoLabel} cover />}
          </ArticleIntro>

          <div className={story ? `${styles.body} ${styles.storyBody}` : styles.body}>
            <ArticleSideMenu label="In this article" sections={sectionLinks} />
            <article>
              {story ? <ProcessStory kind={story} content={content} /> : entries.map(([id, section]) => (
                <SectionContent key={id} id={id} section={section} content={content} />
              ))}

              <div className={styles.rel}>
                {content.related.map((route, index) => {
                  const related = workArticles.find((item) => item.route === route)!;
                  const relatedContent = route === 'sublimation' ? sublimationArticle : processArticles.get(route);
                  return (
                    <Link key={route} href={workArticleHref(route)} className={styles.nx} data-work-article-delay={index * 70}>
                      <ArticleMedia
                        label={photoLabel}
                        photo={relatedContent && { ...relatedContent.photos.cover, sizes: relatedSizes }}
                      />
                      <span className={styles.mono}>{index === 0 ? 'Next article' : 'Also read'}</span>
                      <h4>{related.title}</h4>
                    </Link>
                  );
                })}
              </div>
            </article>
          </div>

          <section className={styles.cta} data-work-article-delay={0}>
            <h2>Have a design in mind?</h2>
            <p>Send us your sketch or tech pack. We&apos;ll reply within 24 hours.</p>
            <div className={styles.btns}>
              <Link href="/contact" className={`${styles.btn} ${styles.solid}`}>
                Request a quote <span aria-hidden="true">↗</span>
              </Link>
              <a href={whatsappUrl} className={styles.btn} target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp <span aria-hidden="true">↗</span>
              </a>
            </div>
          </section>
        </div>
      </div>
    </AppShell>
  );
}

function SectionContent({ id, section, content }: {
  id: string;
  section: ArticleContent['sections'][string];
  content: ArticleContent;
}) {
  const { photos } = content;
  return (
    <>
      <section id={id}>
        <h2 data-work-article-delay={0}>{section.title}</h2>
        {section.paragraphs?.map((paragraph, index) => (
          <p key={index} data-work-article-delay={(index + 1) * 70}>
            {typeof paragraph === 'string' ? paragraph : <>{paragraph[0]}<strong>{paragraph[1]}</strong>{paragraph[2]}</>}
          </p>
        ))}
        {id === 'overview' && content.stitchRule && <div className={styles.stitch} aria-hidden="true" />}
        {section.glance && (
          <div className={styles.glance} data-work-article-delay={210}>
            <span className={styles.mono}>At a glance</span>
            <dl>
              {section.glance.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
            </dl>
          </div>
        )}
        {section.caption && photos.detail && (
          <figure data-work-article-delay={210}>
            <ArticleMedia photo={photos.detail} label={photoLabel} />
            <figcaption>{section.caption}</figcaption>
          </figure>
        )}
        {section.steps && <ArticleSteps steps={section.steps} />}
        {id === 'process' && photos.process?.length && (
          <div className={styles.pair}>
            {photos.process.map((photo, index) => <ArticleMedia key={photo.alt} photo={photo} label={photoLabel} delay={index * 70} />)}
          </div>
        )}
        {section.placements && <PlacementCards placements={section.placements} />}
        {section.swatches && (
          <div className={styles.swatches} role="img" aria-label="Example thread colors">
            {section.swatches.map((color, index) => (
              <span key={color} className={styles.swatch} style={{ '--thread-color': color } as CSSProperties} data-work-article-delay={index * 70} />
            ))}
          </div>
        )}
        {section.checks && (
          <ul className={styles.check}>
            {section.checks.map((item, index) => <li key={item} data-work-article-delay={index * 70}>{item}</li>)}
          </ul>
        )}
        {section.questions && <ArticleFaq questions={section.questions} />}
      </section>
      {id === 'process' && content.quote && <blockquote data-work-article-delay={0}>{content.quote}</blockquote>}
    </>
  );
}
