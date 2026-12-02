import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import prisma from '@/lib/db';
import Link from 'next/link';
import { BookOpen, Users, FileText, CheckSquare, AlertTriangle, ShieldAlert, Award, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';

export const dynamic = 'force-dynamic';

async function getStats() {
  const [
    totalUsers,
    totalExams,
    totalQuestions,
    totalMockTests,
    activeUsers24h,
    pendingReports,
    todayRegistrations,
    totalAttempts,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.exam.count(),
    prisma.question.count(),
    prisma.mockTest.count(),
    prisma.user.count({
      where: {
        lastActiveDate: {
          gte: new Date(Date.now() - 24 * 60 * 60 * 1000),
        },
      },
    }),
    prisma.questionReport.count({
      where: { status: 'PENDING' },
    }),
    prisma.user.count({
      where: {
        createdAt: {
          gte: new Date(new Date().setHours(0, 0, 0, 0)),
        },
      },
    }),
    prisma.testAttempt.count({
      where: { status: 'COMPLETED' },
    }),
  ]);

  return {
    totalUsers,
    totalExams,
    totalQuestions,
    totalMockTests,
    activeUsers24h,
    pendingReports,
    todayRegistrations,
    totalAttempts,
  };
}

export default async function AdminDashboardPage() {
  const stats = await getStats();

  const cards = [
    { title: 'Total Users', value: stats.totalUsers, icon: Users, desc: `+${stats.todayRegistrations} registered today`, color: 'text-blue-600' },
    { title: 'Total Exams', value: stats.totalExams, icon: BookOpen, desc: 'Published exam categories', color: 'text-emerald-600' },
    { title: 'Question Bank', value: stats.totalQuestions, icon: CheckSquare, desc: 'Questions across all subjects', color: 'text-purple-600' },
    { title: 'Mock Tests', value: stats.totalMockTests, icon: FileText, desc: `${stats.totalAttempts} total submissions`, color: 'text-amber-600' },
    { title: 'Active Today', value: stats.activeUsers24h, icon: Clock, desc: 'Users active in last 24h', color: 'text-indigo-600' },
    { title: 'Pending Reports', value: stats.pendingReports, icon: AlertTriangle, desc: 'Student reported issues', color: 'text-red-600' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Admin Control Center</h1>
          <p className="text-sm text-slate-500">Platform overview, test performance, and administrative controls</p>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/admin/questions/new">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700">Add Question</Button>
          </Link>
          <Link href="/admin/mock-tests/new">
            <Button size="sm" variant="outline">Create Test</Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-medium text-slate-600">{card.title}</CardTitle>
                <Icon className={`h-5 w-5 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-slate-900">{card.value}</div>
                <p className="text-xs text-slate-500 mt-1">{card.desc}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">Quick Management Links</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-3">
            <Link href="/admin/exams" className="p-3 border rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium flex items-center gap-2">
              <BookOpen className="h-4 w-4 text-blue-600" /> Exams Directory
            </Link>
            <Link href="/admin/questions" className="p-3 border rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-purple-600" /> Question Bank
            </Link>
            <Link href="/admin/mock-tests" className="p-3 border rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium flex items-center gap-2">
              <Award className="h-4 w-4 text-emerald-600" /> Mock Tests
            </Link>
            <Link href="/admin/users" className="p-3 border rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4 text-amber-600" /> User Accounts
            </Link>
            <Link href="/admin/reports" className="p-3 border rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-red-600" /> Issue Reports
            </Link>
            <Link href="/admin/audit-logs" className="p-3 border rounded-lg hover:bg-slate-50 transition-colors text-sm font-medium flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 text-slate-600" /> Security Logs
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">System Health & Integrity</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border text-sm">
              <span className="text-slate-600">Database Engine</span>
              <span className="font-semibold text-emerald-600">PostgreSQL (Prisma ORM)</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border text-sm">
              <span className="text-slate-600">Session Security</span>
              <span className="font-semibold text-emerald-600">SHA-256 Hashed DB Sessions</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border text-sm">
              <span className="text-slate-600">Test Evaluation</span>
              <span className="font-semibold text-emerald-600">Strict Server-Side Scoring</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
