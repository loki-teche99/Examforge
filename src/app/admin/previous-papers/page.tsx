import prisma from '@/lib/db';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Plus, FileText } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminPreviousPapersPage() {
  const papers = await prisma.previousPaper.findMany({
    include: {
      exam: { select: { name: true } },
    },
    orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Previous Papers</h1>
          <p className="text-sm text-slate-500">Manage authentic, legally available past papers</p>
        </div>
        <Link href="/admin/previous-papers/new">
          <Button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700">
            <Plus className="h-4 w-4" /> Add Paper
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold">
            All Papers ({papers.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-medium text-xs">
                <tr>
                  <th className="px-4 py-3">Title</th>
                  <th className="px-4 py-3">Exam</th>
                  <th className="px-4 py-3">Year / Session</th>
                  <th className="px-4 py-3">License</th>
                  <th className="px-4 py-3">Online Practice</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {papers.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-8 text-slate-400">
                      No previous papers added yet.
                    </td>
                  </tr>
                ) : (
                  papers.map((p) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900 flex items-center gap-2">
                        <FileText className="h-4 w-4 text-blue-600" />
                        {p.title}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {p.exam?.name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {p.year} {p.session ? `(${p.session})` : ''}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        <Badge variant="outline" className="text-xs">
                          {p.contentLicense}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={p.isOnlinePractice ? 'success' : 'secondary'}>
                          {p.isOnlinePractice ? 'Available' : 'PDF Only'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={p.isPublished ? 'success' : 'secondary'}>
                          {p.isPublished ? 'Published' : 'Draft'}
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
