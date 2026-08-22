'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Category } from '@/types';
import { categoryApi } from '@/lib/api';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { motion } from 'framer-motion';
import { Tag } from 'lucide-react';

export function CategorySection() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    categoryApi.getCategories()
      .then(({ data }) => setCategories(data.data || []))
      .catch(() => {})
      .finally(() => setIsLoading(false));
  }, []);

  if (!isLoading && categories.length === 0) return null;

  return (
    <section className="py-16 bg-muted/30">
      <div className="container mx-auto px-4">
        <div className="text-center mb-10">
          <div className="flex items-center justify-center gap-2 text-primary font-semibold text-sm mb-1">
            <Tag className="h-4 w-4" />
            Browse Topics
          </div>
          <h2 className="text-2xl md:text-3xl font-bold">Find what you love</h2>
        </div>

        {isLoading ? (
          <div className="flex flex-wrap gap-3 justify-center">
            {Array.from({ length: 8 }).map((_, i) => (
              <Skeleton key={i} className="h-10 w-28 rounded-full" />
            ))}
          </div>
        ) : (
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((cat, i) => (
              <motion.div
                key={cat._id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href={`/blogs?category=${cat._id}`}
                  className="inline-flex items-center gap-2 px-5 py-2 rounded-full border text-sm font-medium transition-all hover:shadow-md hover:scale-105"
                  style={{
                    borderColor: cat.color,
                    color: cat.color,
                    backgroundColor: `${cat.color}15`,
                  }}
                >
                  {cat.name}
                </Link>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
