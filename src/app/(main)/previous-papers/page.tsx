import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const metadata = {
  title: 'Previous Papers | ExamForge',
};

export default function PreviousPapersPage() {
  const papers = [
    { exam: 'JEE Main', year: 2023, shift: 'Shift 1' },
    { exam: 'JEE Main', year: 2022, shift: 'Shift 2' },
    { exam: 'NEET', year: 2023, shift: 'Standard' },
    { exam: 'UPSC', year: 2023, shift: 'Prelims' },
  ];

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-4">Previous Year Papers</h1>
      <p className="text-muted-foreground mb-8">Download and practice with official past exam papers.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {papers.map((paper, idx) => (
          <Card key={idx}>
            <CardHeader className="pb-3">
              <div className="text-xs font-semibold text-primary mb-1">{paper.exam}</div>
              <CardTitle>{paper.year} Paper</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm text-muted-foreground mb-4">{paper.shift}</div>
              <Link href={`/previous-papers/${paper.exam.toLowerCase().replace(' ', '-')}/${paper.year}`} className="text-primary hover:underline font-medium text-sm">
                View & Practice &rarr;
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
