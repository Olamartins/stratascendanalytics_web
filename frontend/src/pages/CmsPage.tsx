import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { PageHero, Spinner } from '../components/ui';
import { fetchCmsPage } from '../lib/catalog';
import type { PagePost } from '../lib/types';

/** Renders a CMS-managed page by slug (e.g. /page/terms) or a fixed legal page (/terms, /privacy). */
export default function CmsPage({ slug: fixedSlug, fallbackTitle, fallbackHtml }: { slug?: string; fallbackTitle?: string; fallbackHtml?: string }) {
  const params = useParams();
  const slug = fixedSlug ?? params.slug ?? '';
  const [page, setPage] = useState<PagePost | null | undefined>(undefined);

  useEffect(() => {
    setPage(undefined);
    fetchCmsPage(slug, fallbackHtml ?? '<p></p>', fallbackTitle ?? slug).then((p) => setPage(p ?? null));
  }, [slug, fallbackHtml, fallbackTitle]);

  useEffect(() => {
    if (page?.meta_title) document.title = page.meta_title;
  }, [page]);

  return (
    <PageTransition>
      {page === undefined ? (
        <Spinner />
      ) : (
        <>
          <PageHero title={page?.title ?? fallbackTitle ?? slug} sub={page?.excerpt ?? undefined} />
          <Container className="py-14">
            <article className="prose mx-auto max-w-3xl text-ink dark:prose-invert" dangerouslySetInnerHTML={{ __html: page?.content_html || '<p></p>' }} />
          </Container>
        </>
      )}
    </PageTransition>
  );
}
