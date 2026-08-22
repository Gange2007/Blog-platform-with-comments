'use client';

import Link from 'next/link';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { Blog } from '@/types';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, Heart, MessageCircle, Clock, Bookmark } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface BlogCardProps {
  blog: Blog;
  index?: number;
}

export function BlogCard({ blog, index = 0 }: BlogCardProps) {
  const coverImage = blog.coverImage || '/blog-placeholder.svg';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Card className="group overflow-hidden hover:shadow-lg transition-all duration-300 border border-border/50 h-full flex flex-col">
        <Link href={`/blogs/${blog.slug}`} className="block relative h-48 overflow-hidden bg-muted">
            <Image
              src={coverImage}
              alt={blog.title}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
        </Link>

        <CardContent className="flex flex-col flex-1 p-5 gap-3">
          {/* Category & Read time */}
          <div className="flex items-center justify-between">
            {blog.category && (
              <Link href={`/blogs?category=${blog.category._id}`}>
                <Badge
                  variant="secondary"
                  className="text-xs hover:opacity-80 transition-opacity cursor-pointer"
                  style={{ borderColor: blog.category.color, color: blog.category.color }}
                >
                  {blog.category.name}
                </Badge>
              </Link>
            )}
            {blog.readTime && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Clock className="h-3 w-3" />
                {blog.readTime} min
              </span>
            )}
          </div>

          {/* Title */}
          <Link href={`/blogs/${blog.slug}`} className="group/title">
            <h2 className="font-bold text-base leading-snug line-clamp-2 group-hover/title:text-primary transition-colors">
              {blog.title}
            </h2>
          </Link>

          {/* Excerpt */}
          {blog.excerpt && (
            <p className="text-sm text-muted-foreground line-clamp-2 flex-1">
              {blog.excerpt}
            </p>
          )}

          {/* Tags */}
          {blog.tags?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {blog.tags.slice(0, 3).map((tag) => (
                <Link
                  key={tag}
                  href={`/blogs?tag=${tag}`}
                  className="text-xs text-muted-foreground hover:text-primary transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          )}

          {/* Author & Stats */}
          <div className="flex items-center justify-between pt-3 border-t border-border/50 mt-auto">
            <Link
              href={`/profile/${blog.author?._id}`}
              className="flex items-center gap-2 min-w-0"
            >
              <Avatar className="h-7 w-7 flex-shrink-0">
                <AvatarImage src={blog.author?.profileImage} />
                <AvatarFallback className="text-xs bg-primary text-primary-foreground">
                  {blog.author?.name?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <div className="min-w-0">
                <p className="text-xs font-medium truncate hover:text-primary transition-colors">
                  {blog.author?.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(blog.publishedAt || blog.createdAt), { addSuffix: true })}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-3 text-xs text-muted-foreground flex-shrink-0">
              <span className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                {blog.views}
              </span>
              <span className="flex items-center gap-1">
                <Heart className="h-3 w-3" />
                {blog.likes?.length || 0}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
