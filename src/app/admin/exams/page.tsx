import prisma from '@/lib/db';
import Link from 'next/link';
import { Plus, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export const dynamic = 'force-dynamic';

export default async function AdminExamsPage() {
  const exams = await prisma.exam.findMany({
    include: {
      category: { select: { name: true } },
      _count: {
        select: { subjects: true, mockTests: true },
      },
    },
    orderBy: [{ order: 'asc' }, { createdAt: 'desc' }],
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Exams</h1>
          <p className="text-sm text-slate-500">Manage competitive examinations and syllabus structures</p>
        </div>
        <Link href="/admin/exams/new">
          <Button className="bg-blue-600 hover:bg-blue-700">
            <Plus className="mr-2 h-4 w-4" />
            Create Exam
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">
            All Configured Exams ({exams.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-medium text-xs">
                <tr>
                  <th className="px-4 py-3">Exam Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Subjects</th>
                  <th className="px-4 py-3">Mock Tests</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {exams.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      No exams created yet.
                    </td>
                  </tr>
                ) : (
                  exams.map((exam) => (
                    <tr key={exam.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900 flex items-center gap-2">
                        <GraduationCap className="h-4 w-4 text-blue-600" />
                        {exam.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {exam.category?.name || 'General'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-medium">
                        {exam._count.subjects}
                      </td>
                      <td className="px-4 py-3 text-slate-600 font-medium">
                        {exam._count.mockTests}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={exam.isFeatured ? 'warning' : 'outline'}>
                          {exam.isFeatured ? 'Featured' : 'Standard'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={exam.isPublished ? 'success' : 'secondary'}>
                          {exam.isPublished ? 'Published' : 'Draft'}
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
