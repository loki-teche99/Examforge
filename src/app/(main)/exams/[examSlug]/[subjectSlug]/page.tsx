import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function SubjectDetailPage({ params }: { params: { examSlug: string, subjectSlug: string } }) {
  const topics = [
    { slug: 'kinematics', name: 'Kinematics', questions: 120 },
    { slug: 'thermodynamics', name: 'Thermodynamics', questions: 85 },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 text-sm text-muted-foreground">
        <Link href="/exams" className="hover:text-primary">Exams</Link> / 
        <Link href={`/exams/${params.examSlug}`} className="hover:text-primary mx-1">{params.examSlug.toUpperCase()}</Link> / 
        <span className="capitalize mx-1 text-foreground">{params.subjectSlug.replace(/-/g, ' ')}</span>
      </div>

      <h1 className="text-4xl font-bold mb-8 capitalize">{params.subjectSlug.replace(/-/g, ' ')}</h1>

      <h2 className="text-2xl font-semibold mb-4">Topics</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {topics.map(topic => (
          <Card key={topic.slug}>
            <CardHeader>
              <CardTitle>{topic.name}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{topic.questions} Questions Available</p>
              <Link href={`/exams/${params.examSlug}/${params.subjectSlug}/${topic.slug}`} className="text-primary font-medium hover:underline">
                View Topic &rarr;
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
