import prisma from '@/lib/db';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Bell } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminAnnouncementsPage() {
  const announcements = await prisma.announcement.findMany({
    orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Platform Announcements</h1>
          <p className="text-sm text-slate-500">Broadcast important exam alerts and updates to students</p>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Bell className="h-5 w-5 text-blue-600" />
            Active Announcements ({announcements.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {announcements.length === 0 ? (
              <p className="text-center py-8 text-slate-400 text-sm">
                No announcements published.
              </p>
            ) : (
              announcements.map((a) => (
                <div key={a.id} className="p-4 border rounded-lg bg-slate-50 flex items-start justify-between">
                  <div>
                    <h3 className="font-semibold text-slate-900">{a.title}</h3>
                    <p className="text-sm text-slate-600 mt-1">{a.content}</p>
                    <div className="flex items-center gap-3 mt-3 text-xs text-slate-500">
                      <span>Priority: {a.priority}</span>
                      <span>Created: {new Date(a.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <Badge variant={a.isActive ? 'success' : 'secondary'}>
                    {a.isActive ? 'Active' : 'Inactive'}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
