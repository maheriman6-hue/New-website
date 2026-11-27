import type { WorkArticleRoute } from '@/data/work-articles';

export type TextPair = readonly [string, string];

export type ArticlePhoto = {
  src?: string;
  alt: string;
  sizes: string;
  colors: readonly [string, string];
};

export type Placement = {
  title: string;
  description: string;
  position: 'chest' | 'sleeve' | 'cap' | 'back';
};

type ArticleSection = {
  title: string;
  paragraphs?: readonly (string | readonly [string, string, string])[];
  glance?: readonly TextPair[];
  caption?: string;
  steps?: readonly TextPair[];
  checks?: readonly string[];
  questions?: readonly TextPair[];
  placements?: readonly Placement[];
  swatches?: readonly string[];
};

export type ProcessStoryKind = Exclude<WorkArticleRoute, 'sublimation' | 'embroidery' | 'puff-printing'>;

export type ArticleContent = {
  story?: ProcessStoryKind;
  title: string;
  lead: string;
  info?: readonly TextPair[];
  sections: Readonly<Record<string, ArticleSection>>;
  photos: {
    cover: ArticlePhoto;
    detail?: ArticlePhoto;
    process?: readonly ArticlePhoto[];
  };
  quote?: string;
  related: readonly [WorkArticleRoute, WorkArticleRoute];
  stitchRule?: boolean;
};

export const coverSizes = '(max-width: 1240px) calc(100vw - 48px), 1192px';
export const detailSizes = '(max-width: 960px) calc(100vw - 48px), (max-width: 1114px) calc(100vw - 374px), 740px';
export const processSizes = '(max-width: 600px) calc(100vw - 48px), (max-width: 960px) calc((100vw - 64px) / 2), (max-width: 1114px) calc((100vw - 390px) / 2), 362px';
