import { articleMetadata, WorkArticlePage } from '../_article/WorkArticlePage';
import { sublimationArticle } from './article-data';

export const metadata = articleMetadata(sublimationArticle);

export default function SublimationPage() {
  return <WorkArticlePage content={sublimationArticle} />;
}
