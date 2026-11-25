import { notFound } from 'next/navigation';
import { articleMetadata, WorkArticlePage } from '../_article/WorkArticlePage';
import { processArticles } from '../_article/process-articles';

type ProcessPageProps = { params: Promise<{ process: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return Array.from(processArticles.keys(), (process) => ({ process }));
}

async function getArticle({ params }: ProcessPageProps) {
  const article = processArticles.get((await params).process);
  if (!article) notFound();
  return article;
}

export async function generateMetadata(props: ProcessPageProps) {
  return articleMetadata(await getArticle(props));
}

export default async function ProcessPage(props: ProcessPageProps) {
  return <WorkArticlePage content={await getArticle(props)} />;
}
