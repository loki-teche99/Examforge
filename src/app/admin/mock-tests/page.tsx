import prisma from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, Clock, Award, Users } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminMockTestsPage() {
  const tests = await prisma.mockTest.findMany({
    include: {
      exam: { select: { name: true } },
      _count: { select: { attempts: true, sections: true } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Mock Tests</h1>
          <p className="text-sm text-slate-500">Create, configure, and publish full-length tests</p>
        </div>
        <Link href="/admin/mock-tests/new">
          <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4" /> Create Test
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">
            All Tests ({tests.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-medium text-xs">
                <tr>
                  <th className="px-4 py-3">Test Name</th>
                  <th className="px-4 py-3">Exam</th>
                  <th className="px-4 py-3">Duration</th>
                  <th className="px-4 py-3">Questions & Marks</th>
                  <th className="px-4 py-3">Attempts</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tests.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      No mock tests created yet.
                    </td>
                  </tr>
                ) : (
                  tests.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {t.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {t.exam?.name || 'General'}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 text-slate-400" />
                          {t.duration} mins
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="flex items-center gap-1">
                          <Award className="h-3.5 w-3.5 text-slate-400" />
                          {t.totalQuestions} Qs · {t.totalMarks} Marks
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <span className="flex items-center gap-1">
                          <Users className="h-3.5 w-3.5 text-slate-400" />
                          {t._count.attempts}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={t.isPublished ? 'success' : 'secondary'}>
                          {t.isPublished ? 'Published' : 'Draft'}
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
