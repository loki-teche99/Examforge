import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
      <div className="text-6xl mb-6">🏜️</div>
      <h1 className="text-4xl font-bold tracking-tight mb-2">404 - Not Found</h1>
      <p className="text-muted-foreground mb-8 max-w-md text-lg">
        The page you're looking for doesn't exist or has been moved. Let's get you back on track.
      </p>
      <div className="flex flex-col sm:flex-row gap-4">
        <Button asChild size="lg">
          <Link href="/">Back to Home</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/exams">Browse Exams</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link href="/mock-tests">Mock Tests</Link>
        </Button>
      </div>
    </div>
  );
}
