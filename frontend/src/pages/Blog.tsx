import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Container from '../components/Container';
import PageTransition from '../components/PageTransition';
import { EmptyState, PageHero, Spinner } from '../components/ui';
import { fetchPosts } from '../lib/catalog';
import type { PagePost } from '../lib/types';

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.4, ease: [0.2, 0, 0, 1] as const },
};

export default function Blog() {
  const [posts, setPosts] = useState<PagePost[] | null>(null);

  useEffect(() => {
    fetchPosts().then(setPosts);
  }, []);

  return (
    <PageTransition>
      <PageHero title="Insights" sub="Practical notes on analytics, dashboards and data-driven growth — written by our team." />
      <Container className="py-14">
        {!posts ? (
          <Spinner />
        ) : posts.length === 0 ? (
          <EmptyState title="No articles yet" hint="Check back soon." />
        ) : (
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {posts.map((p, i) => (
              <motion.article key={p.id} {...fadeUp} transition={{ ...fadeUp.transition, delay: (i % 3) * 0.07 }} whileHover={{ y: -5 }} className="flex flex-col rounded-mat border border-line bg-surface-raised p-6 shadow-mat-1 transition-shadow hover:shadow-mat-3">
                <p className="text-xs font-medium text-ink-faint">{p.created_at ? new Date(p.created_at).toLocaleDateString() : ''}</p>
                <h2 className="mt-3 font-display text-lg font-bold leading-snug">
                  <Link to={`/blog/${p.slug}`} className="focus-ring rounded hover:text-primary">{p.title}</Link>
                </h2>
                <p className="mt-2 flex-1 text-sm text-ink-muted">{p.excerpt}</p>
                <Link to={`/blog/${p.slug}`} className="focus-ring mt-4 inline-flex items-center gap-1.5 rounded text-sm font-semibold text-primary">
                  Read article <ArrowRight size={14} aria-hidden />
                </Link>
              </motion.article>
            ))}
          </div>
        )}
      </Container>
    </PageTransition>
  );
}
