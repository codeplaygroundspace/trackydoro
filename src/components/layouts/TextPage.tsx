import { ReactNode } from 'react';

import { AppLayout } from './AppLayout';
import { PageContainer } from './PageContainer';

interface TextPageProps {
  title: string;
  /** A short line under the title, such as when the page was last updated. */
  meta?: string;
  children: ReactNode;
}

/**
 * Reading pages (about, privacy, terms) in the same style as analytics: a
 * plain background, a compact title and the text on one glass panel.
 * Headings, paragraphs, lists and links inside are styled by .page-prose.
 */
export function TextPage({ title, meta, children }: TextPageProps) {
  return (
    <AppLayout background="plain">
      <PageContainer width="prose">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-foreground">{title}</h1>
          {meta && <p className="mt-1 text-sm text-muted-foreground">{meta}</p>}
        </header>
        <article className="page-prose rounded-xl border border-border/20 bg-card/50 p-6 shadow-sm backdrop-blur-sm md:p-8">
          {children}
        </article>
      </PageContainer>
    </AppLayout>
  );
}
