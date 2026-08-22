import Link from 'next/link';
import { BookOpen } from 'lucide-react';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-background via-muted/20 to-background p-4">
      <Link href="/" className="flex items-center gap-2 font-bold text-xl mb-8">
        <BookOpen className="h-6 w-6 text-primary" />
        <span className="bg-gradient-to-r from-primary to-violet-500 bg-clip-text text-transparent">
          BlogSphere
        </span>
      </Link>
      {children}
    </div>
  );
}
