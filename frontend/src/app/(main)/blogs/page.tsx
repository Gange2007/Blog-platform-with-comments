'use client';

import { Suspense } from 'react';
import { BlogsContent } from '@/components/blog/BlogsContent';

export default function BlogsPage() {
  return (
    <Suspense fallback={null}>
      <BlogsContent />
    </Suspense>
  );
}
