import Image from 'next/image';
import Link from 'next/link';
import type { ReactNode } from 'react';
import type { ArticlePhoto } from './types';
import styles from './article.module.css';

type TextPair = readonly [string, string];

export function ArticleIntro({
  back,
  title,
  lead,
  info,
  children,
}: {
  back: string;
  title: string;
  lead: string;
  info?: readonly TextPair[];
  children: ReactNode;
}) {
  return (
    <>
      <div className={styles.top}>
        <Link className={styles.back} href="/work"><span aria-hidden="true">←</span>{back}</Link>
      </div>
      <h1>{title}</h1>
      <p className={styles.lead}>{lead}</p>
      {info && <dl className={styles.meta}>
        {info.map(([label, value]) => (
          <div key={label}>
            <dt className={styles.mono}>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>}
      {children}
    </>
  );
}

export function ArticleMedia({
  photo,
  colors,
  label,
  cover = false,
  delay,
}: {
  photo?: ArticlePhoto;
  colors?: readonly [string, string];
  label: string;
  cover?: boolean;
  delay?: number;
}) {
  const [start, end] = photo?.colors ?? colors ?? ['#17171a', '#101012'];

  return (
    <div className={cover ? `${styles.media} ${styles.cover}` : styles.media} data-work-article-delay={delay}>
      {photo?.src ? (
        <Image src={photo.src} alt={photo.alt} sizes={photo.sizes} fill />
      ) : (
        <div
          className={styles.ph}
          style={{ background: `radial-gradient(120% 90% at 50% 0, ${start}, ${end})` }}
        >
          {label}
        </div>
      )}
    </div>
  );
}

export function ArticleSteps({ steps }: { steps: readonly TextPair[] }) {
  return (
    <ol className={styles.steps}>
      {steps.map(([title, body], index) => (
        <li key={title} className={styles.step} data-work-article-delay={(index + 1) * 70}>
          <b aria-hidden="true">{String(index + 1).padStart(2, '0')}</b>
          <div>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function ArticleFaq({ questions }: { questions: readonly TextPair[] }) {
  return questions.map(([question, answer], index) => (
    <details key={question} data-work-article-delay={(index + 1) * 70}>
      <summary>{question}</summary>
      <p>{answer}</p>
    </details>
  ));
}
