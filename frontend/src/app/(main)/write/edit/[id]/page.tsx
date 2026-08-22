'use client';

import { useParams, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { WritePageContent } from '@/components/blog/WritePageContent';

export default function EditBlogPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  useEffect(() => {
    if (id) {
      router.replace(`/write?edit=${encodeURIComponent(id)}`);
    }
  }, [id, router]);

  return <WritePageContent />;
}
