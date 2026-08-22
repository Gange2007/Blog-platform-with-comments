'use client';

import { Suspense } from 'react';
import { WritePageContent } from '@/components/blog/WritePageContent';

export default function WritePage() {
  return (
    <Suspense fallback={null}>
      <WritePageContent />
    </Suspense>
  );
}
