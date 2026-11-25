import type { ReactNode } from 'react';
import { ArticleFaq, ArticleMedia } from './ArticleComponents';
import type { ArticleContent, ArticlePhoto, ProcessStoryKind } from './types';
import styles from './process-story.module.css';

function Stage({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id}>
      <h2 data-work-article-delay={0}>{title}</h2>
      {children}
    </section>
  );
}

function Lead({ content }: { content: ArticleContent }) {
  const paragraphs = content.sections.overview.paragraphs ?? [];
  return paragraphs.map((paragraph, index) => (
    <p key={index} data-work-article-delay={70}>
      {typeof paragraph === 'string' ? paragraph : paragraph.join('')}
    </p>
  ));
}

function Checks({ content }: { content: ArticleContent }) {
  return (
    <ul className={styles.checks}>
      {content.sections.quality.checks?.map((check, index) => (
        <li key={check} data-work-article-delay={index * 70}>{check}</li>
      ))}
    </ul>
  );
}

function Steps({ content, className }: { content: ArticleContent; className: string }) {
  return (
    <ol className={className}>
      {content.sections.process.steps?.map(([name, body], index) => (
        <li key={name} data-work-article-delay={index * 70}>
          <span className={styles.marker} aria-hidden="true">{String(index + 1).padStart(2, '0')}</span>
          <h3>{name}</h3>
          <p>{body}</p>
        </li>
      ))}
    </ol>
  );
}

function StoryPhoto({ photo, caption }: { photo: ArticlePhoto; caption: string }) {
  return (
    <figure className={styles.storyPhoto}>
      <ArticleMedia photo={photo} label="Factory photo" delay={70} />
      <figcaption data-work-article-delay={140}>{caption}</figcaption>
    </figure>
  );
}

function Cutting({ content }: { content: ArticleContent }) {
  const { overview, process, quality } = content.sections;
  return (
    <>
      <Stage id="overview" title={overview.title}>
        <figure className={styles.pattern} data-work-article-delay={70}>
          <div className={styles.cuttingMat} aria-hidden="true">
            <div className={styles.frontPanel}><span>Front</span></div>
            <div className={styles.sleevePanel}><span>Sleeve</span></div>
            <div className={styles.grain}>↑ <span>Grain direction</span></div>
          </div>
          <figcaption>Illustrative pattern layout. Grain arrows guide placement, and notches help the pieces meet at the sewing machine.</figcaption>
        </figure>
        <Lead content={content} />
      </Stage>
      <Stage id="process" title={process.title}>
        <Steps content={content} className={styles.cuttingSteps} />
        <StoryPhoto photo={content.photos.cover} caption="Cut panels are kept together by size before they move to the sewing floor." />
      </Stage>
      <Stage id="quality" title={quality.title}>
        <Checks content={content} />
      </Stage>
    </>
  );
}

function Stitching({ content }: { content: ArticleContent }) {
  const { overview, process, quality } = content.sections;
  return (
    <>
      <Stage id="overview" title={overview.title}>
        <div className={styles.machineSpread}>
          <ArticleMedia photo={{ ...content.photos.cover, sizes: '(max-width: 620px) calc(100vw - 48px), 400px' }} label="Factory photo" delay={70} />
          <div className={styles.machineNotes}><Lead content={content} /></div>
        </div>
      </Stage>
      <Stage id="process" title={process.title}>
        <Steps content={content} className={styles.seamSteps} />
      </Stage>
      <Stage id="quality" title={quality.title}>
        <Checks content={content} />
      </Stage>
    </>
  );
}

function Quality({ content }: { content: ArticleContent }) {
  const { overview, process, quality } = content.sections;
  return (
    <>
      <Stage id="overview" title={overview.title}>
        <Lead content={content} />
        <div className={styles.references} data-work-article-delay={140}>
          <div><h3>Approved sample</h3><p>Compare the look, fit and finish of the piece in hand.</p></div>
          <div><h3>Measurement spec</h3><p>Check stated dimensions and tolerances for that size.</p></div>
        </div>
        <StoryPhoto photo={content.photos.cover} caption="The approved sample gives the inspector a reference for seam placement and finish." />
      </Stage>
      <Stage id="process" title={process.title}>
        <Steps content={content} className={styles.inspectionSequence} />
      </Stage>
      <Stage id="quality" title={quality.title}>
        <p data-work-article-delay={70}>Open a checkpoint to see what an inspector looks for.</p>
        <div className={styles.inspectionSheet}>
          {([
            ['Print and embroidery', 'Compare position and appearance with the approved sample. Look for fuzzy print edges, gaps in the embroidery or a design that sits off center.'],
            ['Measurements', 'Lay the garment flat and measure at the points specified in the tech pack. Compare each reading with the tolerance for that size.'],
            ['Seams and finish', 'Look along the seam for skipped stitches, puckering or loose threads. Inspect the inside as well as the side the customer sees.'],
            ['Labels and trims', 'Check that the brand and size labels match the garment and that fastenings and other trims follow the approved style.'],
          ] as const).map(([title, description], index) => (
            <details key={title} data-work-article-delay={index * 70}>
              <summary>{title}</summary>
              <p>{description}</p>
            </details>
          ))}
        </div>
      </Stage>
    </>
  );
}

function Fabric({ content }: { content: ArticleContent }) {
  const { overview, process, quality } = content.sections;
  const swatchSizes = '(max-width: 620px) calc(100vw - 48px), (max-width: 960px) calc((100vw - 64px) / 2), 362px';
  return (
    <>
      <Stage id="overview" title={overview.title}>
        <Lead content={content} />
        <figure data-work-article-delay={140}>
          <dl className={styles.swatchBook}>
            <div>
              <div className={styles.swatchPhoto}>
                <ArticleMedia photo={{ ...content.photos.cover, sizes: swatchSizes }} label="Jersey swatch" />
              </div>
              <dt>Jersey</dt>
              <dd>A single-knit structure often used for tees. Check drape, opacity and how well it recovers after stretching.</dd>
            </div>
            <div>
              {content.photos.detail && (
                <div className={styles.swatchPhoto}>
                  <ArticleMedia photo={{ ...content.photos.detail, sizes: swatchSizes }} label="Fleece swatch" />
                </div>
              )}
              <dt>Brushed fleece</dt>
              <dd>A raised inner surface often used for sweats. Check the feel against skin, bulk at seams and the face for decoration.</dd>
            </div>
          </dl>
          <figcaption>Jersey shows fine knit columns. The inside of brushed fleece has a raised surface. Fiber content and weight vary within each fabric type.</figcaption>
        </figure>
      </Stage>
      <Stage id="process" title={process.title}>
        <Steps content={content} className={styles.sampleNotes} />
      </Stage>
      <Stage id="quality" title={quality.title}>
        <Checks content={content} />
      </Stage>
    </>
  );
}

function Packing({ content }: { content: ArticleContent }) {
  const { overview, process, quality } = content.sections;
  return (
    <>
      <Stage id="overview" title={overview.title}>
        <StoryPhoto photo={content.photos.cover} caption="Folded garments are sorted before they are boxed and checked against the order breakdown." />
        <Lead content={content} />
      </Stage>
      <Stage id="process" title={process.title}>
        <Steps content={content} className={styles.dispatchStages} />
      </Stage>
      <Stage id="quality" title={quality.title}>
        <div className={styles.packingSlip} data-work-article-delay={70}>
          <h3>Carton handoff</h3>
          <dl>
            <div><dt>Identify</dt><dd>Styles, colors and sizes</dd></div>
            <div><dt>Match</dt><dd>Approved branding and tags</dd></div>
            <div><dt>Count</dt><dd>Pieces against the order breakdown</dd></div>
            <div><dt>Release</dt><dd>Closed cartons with legible labels</dd></div>
          </dl>
        </div>
      </Stage>
    </>
  );
}

const stories = {
  cutting: Cutting,
  stitching: Stitching,
  'quality-checks': Quality,
  'fabric-selection': Fabric,
  packing: Packing,
};

export function ProcessStory({ kind, content }: { kind: ProcessStoryKind; content: ArticleContent }) {
  const Story = stories[kind];
  return (
    <div className={styles.story}>
      <Story content={content} />
      {content.sections.faq.questions && (
        <Stage id="faq" title="Questions">
          <ArticleFaq questions={content.sections.faq.questions} />
        </Stage>
      )}
    </div>
  );
}
