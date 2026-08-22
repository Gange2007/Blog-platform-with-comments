import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookOpen, Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 text-center">
      <div className="mb-6">
        <BookOpen className="h-16 w-16 mx-auto text-muted-foreground opacity-30" />
      </div>
      <h1 className="text-8xl font-black text-primary mb-2">404</h1>
      <h2 className="text-2xl font-bold mb-3">Page not found</h2>
      <p className="text-muted-foreground mb-8 max-w-md">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <div className="flex items-center gap-3">
        <Button asChild>
          <Link href="/">
            <Home className="mr-2 h-4 w-4" />
            Go Home
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href="/blogs">
            <Search className="mr-2 h-4 w-4" />
            Browse Blogs
          </Link>
        </Button>
      </div>
    </div>
  );
}
