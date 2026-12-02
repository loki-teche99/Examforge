import prisma from '@/lib/db';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRightLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminRedirectsPage() {
  const redirects = await prisma.redirect.findMany({
    orderBy: { createdAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">URL Redirects</h1>
        <p className="text-sm text-slate-500">Manage 301/308 permanent redirects to prevent broken links</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-blue-600" />
            Configured Redirects ({redirects.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-medium text-xs">
                <tr>
                  <th className="px-4 py-3">From Path</th>
                  <th className="px-4 py-3">To Destination</th>
                  <th className="px-4 py-3">Type</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {redirects.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-slate-400">
                      No custom redirects configured.
                    </td>
                  </tr>
                ) : (
                  redirects.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-red-600 font-medium">
                        {r.fromPath}
                      </td>
                      <td className="px-4 py-3 font-mono text-xs text-green-600 font-medium">
                        {r.toPath}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{r.isPermanent ? '301 Permanent' : '307 Temporary'}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={r.isActive ? 'success' : 'secondary'}>
                          {r.isActive ? 'Active' : 'Disabled'}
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
