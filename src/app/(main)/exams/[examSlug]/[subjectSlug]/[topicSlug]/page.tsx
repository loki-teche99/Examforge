import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function TopicDetailPage({ params }: { params: { examSlug: string, subjectSlug: string, topicSlug: string } }) {
  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6 text-sm text-muted-foreground">
        <Link href={`/exams/${params.examSlug}`} className="hover:text-primary">{params.examSlug.toUpperCase()}</Link> / 
        <Link href={`/exams/${params.examSlug}/${params.subjectSlug}`} className="hover:text-primary mx-1 capitalize">{params.subjectSlug.replace(/-/g, ' ')}</Link> / 
        <span className="capitalize mx-1 text-foreground">{params.topicSlug.replace(/-/g, ' ')}</span>
      </div>

      <div className="bg-card border rounded-2xl p-8 mb-8 shadow-sm">
        <h1 className="text-3xl font-bold mb-4 capitalize">{params.topicSlug.replace(/-/g, ' ')}</h1>
        <p className="text-muted-foreground mb-6">Master this topic with our comprehensive study material and practice questions.</p>
        
        <div className="flex gap-4">
          <Button asChild>
            <Link href={`/practice/${params.topicSlug}`}>Practice Questions</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href={`/study/${params.subjectSlug}/notes#${params.topicSlug}`}>View Notes</Link>
          </Button>
        </div>
      </div>

      <div className="prose dark:prose-invert max-w-none">
        <h2>Concept Overview</h2>
        <p>This section contains detailed theoretical concepts, derivations, and important formulas related to {params.topicSlug.replace(/-/g, ' ')}.</p>
        <h3>Key Formulas</h3>
        <ul>
          <li>Formula 1: Definition and usage</li>
          <li>Formula 2: Definition and usage</li>
        </ul>
      </div>
    </div>
  );
}
