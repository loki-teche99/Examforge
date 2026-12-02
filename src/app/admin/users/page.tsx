import prisma from '@/lib/db';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Users, Shield, Zap } from 'lucide-react';

export const dynamic = 'force-dynamic';

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      displayName: true,
      role: true,
      level: true,
      xp: true,
      currentStreak: true,
      isActive: true,
      createdAt: true,
      _count: {
        select: {
          testAttempts: true,
        },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: 50,
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">User Management</h1>
        <p className="text-sm text-slate-500">View student registrations, streaks, and account statuses</p>
      </div>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Users className="h-5 w-5 text-blue-600" />
            Registered Users ({users.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-700 uppercase font-medium text-xs">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3">Level & XP</th>
                  <th className="px-4 py-3">Streak</th>
                  <th className="px-4 py-3">Tests Taken</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {u.displayName}
                    </td>
                    <td className="px-4 py-3 text-slate-600 font-mono text-xs">
                      {u.email}
                    </td>
                    <td className="px-4 py-3">
                      <Badge
                        variant={
                          u.role === 'SUPER_ADMIN' || u.role === 'ADMIN'
                            ? 'destructive'
                            : u.role === 'MODERATOR'
                            ? 'warning'
                            : 'secondary'
                        }
                        className="text-xs flex items-center gap-1 w-fit"
                      >
                        <Shield className="h-3 w-3" />
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      <span className="flex items-center gap-1">
                        <Zap className="h-3.5 w-3.5 text-amber-500" />
                        Lvl {u.level} · {u.xp} XP
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      🔥 {u.currentStreak} days
                    </td>
                    <td className="px-4 py-3 text-slate-600 font-medium">
                      {u._count.testAttempts}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={u.isActive ? 'success' : 'secondary'}>
                        {u.isActive ? 'Active' : 'Suspended'}
                      </Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
