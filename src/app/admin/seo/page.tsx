import prisma from '@/lib/db';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Globe } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminSeoPage() {
  const overrides = await prisma.seoOverride.findMany({
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">SEO & Metadata Management</h1>
        <p className="text-sm text-slate-500">Manage page titles, open graph images, canonical tags, and search index directives</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-600" />
            Active SEO Overrides ({overrides.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-medium text-xs">
                <tr>
                  <th className="px-4 py-3">Path / Route</th>
                  <th className="px-4 py-3">Custom Title</th>
                  <th className="px-4 py-3">Meta Description</th>
                  <th className="px-4 py-3">Robots Directive</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {overrides.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-8 text-slate-400">
                      No custom overrides configured. Default dynamic SEO metadata is active on all pages.
                    </td>
                  </tr>
                ) : (
                  overrides.map((o) => (
                    <tr key={o.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-blue-600 font-semibold">
                        {o.path}
                      </td>
                      <td className="px-4 py-3 text-slate-900 font-medium">
                        {o.title || 'Default'}
                      </td>
                      <td className="px-4 py-3 text-slate-600 max-w-xs truncate">
                        {o.description || 'Default'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline">{o.robots || 'index, follow'}</Badge>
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
