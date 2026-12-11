import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, Spinner } from '../components/ui';
import { fetchPost } from '../lib/catalog';
import type { PagePost } from '../lib/types';

export default function PostDetail() {
  const { slug = '' } = useParams();
  const [post, setPost] = useState<PagePost | null | undefined>(undefined);

  useEffect(() => {
    setPost(undefined);
    fetchPost(slug).then((p) => setPost(p ?? null));
  }, [slug]);

  return (
    <PageTransition>
      <Container className="py-14">
        <Link to="/blog" className="focus-ring inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-ink-muted hover:text-primary">
          <ArrowLeft size={15} aria-hidden /> All articles
        </Link>
        {post === undefined ? (
          <Spinner />
        ) : post === null ? (
          <div className="mt-8"><EmptyState title="Article not found" /></div>
        ) : (
          <article className="mx-auto mt-8 max-w-3xl">
            <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">{post.title}</h1>
            {post.created_at && <p className="mt-3 text-sm text-ink-faint">{new Date(post.created_at).toLocaleDateString()}</p>}
            <div className="prose mt-8 max-w-none text-ink dark:prose-invert" dangerouslySetInnerHTML={{ __html: post.content_html || '<p></p>' }} />
          </article>
        )}
      </Container>
    </PageTransition>
  );
}
