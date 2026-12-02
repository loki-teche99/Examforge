import prisma from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Upload, Filter } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminQuestionsPage() {
  const [questions, exams, topics] = await Promise.all([
    prisma.question.findMany({
      take: 50,
      orderBy: { createdAt: 'desc' },
      include: {
        exam: { select: { name: true } },
        topic: { select: { name: true } },
        _count: { select: { options: true } },
      },
    }),
    prisma.exam.findMany({ select: { id: true, name: true } }),
    prisma.topic.findMany({ select: { id: true, name: true }, take: 20 }),
  ]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Question Bank</h1>
          <p className="text-sm text-slate-500">Manage and organize all examination questions</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/questions/import">
            <Button variant="outline" className="flex items-center gap-2">
              <Upload className="h-4 w-4" /> Bulk Import
            </Button>
          </Link>
          <Link href="/admin/questions/new">
            <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4" /> Add Question
            </Button>
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-semibold">
              All Questions ({questions.length})
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <Filter className="h-4 w-4" /> Showing latest 50 questions
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-medium text-xs">
                <tr>
                  <th className="px-4 py-3">Question Text</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Exam / Topic</th>
                  <th className="px-4 py-3">Difficulty</th>
                  <th className="px-4 py-3">Marks</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {questions.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      No questions found. Add your first question or run database seeds!
                    </td>
                  </tr>
                ) : (
                  questions.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900 max-w-md truncate">
                        {q.text}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="text-xs">
                          {q.type.replace('_', ' ')}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {q.exam?.name || 'General'}
                        {q.topic ? ` · ${q.topic.name}` : ''}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`text-xs px-2 py-0.5 rounded font-medium ${
                            q.difficulty === 'EASY'
                              ? 'bg-green-100 text-green-700'
                              : q.difficulty === 'MEDIUM'
                              ? 'bg-blue-100 text-blue-700'
                              : q.difficulty === 'HARD'
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {q.difficulty}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        +{q.marks} / -{q.negativeMarks}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={q.status === 'PUBLISHED' ? 'success' : 'secondary'}>
                          {q.status}
                        </Badge>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
