import type { Metadata } from 'next';
import { HeroSection } from '@/components/home/HeroSection';
import { FeaturedBlogs } from '@/components/home/FeaturedBlogs';
import { CategorySection } from '@/components/home/CategorySection';

export const metadata: Metadata = {
  title: 'BlogSphere — Modern Blog Platform',
  description: 'Discover insightful articles, tutorials, and stories from talented writers around the world.',
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <FeaturedBlogs />
      <CategorySection />
    </>
  );
}
