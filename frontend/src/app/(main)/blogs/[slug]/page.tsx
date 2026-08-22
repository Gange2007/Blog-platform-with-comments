import type { Metadata } from 'next';
import { BlogDetailContent } from '@/components/blog/BlogDetailContent';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  return {
    title: slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
    description: 'Read this article on BlogSphere',
    openGraph: { type: 'article' },
  };
}

export default async function BlogDetailPage({ params }: PageProps) {
  const { slug } = await params;
  return <BlogDetailContent slug={slug} />;
}
