import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function StudyPage() {
  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <h1 className="text-3xl font-bold mb-4">Study Resources</h1>
      <p className="text-muted-foreground mb-8">Access notes, formulas, and conceptual videos across various subjects.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {['Physics', 'Chemistry', 'Mathematics', 'Biology'].map(subject => (
          <Card key={subject}>
            <CardHeader className="pb-3">
              <CardTitle>{subject}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 text-sm">
                <Link href={`/study/${subject.toLowerCase()}/formulas`} className="block text-primary hover:underline">Formula Sheets</Link>
                <Link href={`/study/${subject.toLowerCase()}/notes`} className="block text-primary hover:underline">Revision Notes</Link>
                <Link href={`/study/${subject.toLowerCase()}/videos`} className="block text-primary hover:underline">Video Lectures</Link>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
