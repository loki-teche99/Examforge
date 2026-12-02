'use client';

import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Flame, Zap, Award } from 'lucide-react';

const rankingsData: Record<string, { rank: number; name: string; points: number; accuracy: string; streak: number; exam: string }[]> = {
  DAILY: [
    { rank: 1, name: 'Ananya Sharma', points: 450, accuracy: '96%', streak: 14, exam: 'GATE CSE' },
    { rank: 2, name: 'Rohan Gupta', points: 420, accuracy: '92%', streak: 8, exam: 'JEE Main' },
    { rank: 3, name: 'Vikram Verma', points: 390, accuracy: '90%', streak: 21, exam: 'NEET UG' },
    { rank: 4, name: 'Sneha Patel', points: 380, accuracy: '88%', streak: 5, exam: 'UPSC CSE' },
    { rank: 5, name: 'Arjun Das', points: 350, accuracy: '85%', streak: 12, exam: 'SSC CGL' },
  ],
  WEEKLY: [
    { rank: 1, name: 'Rohan Gupta', points: 2840, accuracy: '94%', streak: 8, exam: 'JEE Main' },
    { rank: 2, name: 'Ananya Sharma', points: 2750, accuracy: '95%', streak: 14, exam: 'GATE CSE' },
    { rank: 3, name: 'Vikram Verma', points: 2600, accuracy: '91%', streak: 21, exam: 'NEET UG' },
    { rank: 4, name: 'Priya Nair', points: 2420, accuracy: '89%', streak: 19, exam: 'CAT' },
    { rank: 5, name: 'Kavita Roy', points: 2310, accuracy: '87%', streak: 7, exam: 'GATE CSE' },
  ],
  ALL_TIME: [
    { rank: 1, name: 'Vikram Verma', points: 18450, accuracy: '93%', streak: 21, exam: 'NEET UG' },
    { rank: 2, name: 'Ananya Sharma', points: 17200, accuracy: '95%', streak: 14, exam: 'GATE CSE' },
    { rank: 3, name: 'Rohan Gupta', points: 15890, accuracy: '92%', streak: 8, exam: 'JEE Main' },
    { rank: 4, name: 'Amitabh Sen', points: 14500, accuracy: '90%', streak: 30, exam: 'UPSC CSE' },
    { rank: 5, name: 'Priya Nair', points: 13900, accuracy: '89%', streak: 19, exam: 'CAT' },
  ],
};

export default function LeaderboardPage() {
  const [period, setPeriod] = useState<'DAILY' | 'WEEKLY' | 'ALL_TIME'>('DAILY');

  const list = rankingsData[period] || rankingsData.DAILY;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
      <div className="text-center space-y-2">
        <div className="flex justify-center">
          <div className="h-14 w-14 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center shadow-xs">
            <Trophy className="h-7 w-7" />
          </div>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Platform Leaderboard
        </h1>
        <p className="text-sm text-slate-500">
          Top performers based on mock test scores, daily challenges, and question accuracy.
        </p>
      </div>

      {/* Period Tabs */}
      <div className="flex justify-center gap-2">
        {(['DAILY', 'WEEKLY', 'ALL_TIME'] as const).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-5 py-2 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
              period === p
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {p === 'DAILY' ? "Today's Rankings" : p === 'WEEKLY' ? 'This Week' : 'All-Time Top'}
          </button>
        ))}
      </div>

      {/* Leaderboard Table */}
      <Card className="bg-white border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-700 uppercase font-semibold text-xs border-b">
              <tr>
                <th className="px-5 py-3.5">Rank</th>
                <th className="px-5 py-3.5">Student</th>
                <th className="px-5 py-3.5">Target Exam</th>
                <th className="px-5 py-3.5">Streak</th>
                <th className="px-5 py-3.5">Accuracy</th>
                <th className="px-5 py-3.5 text-right">XP Points</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {list.map((u) => (
                <tr key={u.rank} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-4 font-extrabold text-base">
                    {u.rank === 1 ? '🥇 1' : u.rank === 2 ? '🥈 2' : u.rank === 3 ? '🥉 3' : `#${u.rank}`}
                  </td>
                  <td className="px-5 py-4 font-semibold text-slate-900">
                    {u.name}
                  </td>
                  <td className="px-5 py-4">
                    <Badge variant="outline" className="text-xs">
                      {u.exam}
                    </Badge>
                  </td>
                  <td className="px-5 py-4 text-slate-600">
                    <span className="flex items-center gap-1 text-amber-700 font-medium">
                      🔥 {u.streak}d
                    </span>
                  </td>
                  <td className="px-5 py-4 text-emerald-600 font-bold">
                    {u.accuracy}
                  </td>
                  <td className="px-5 py-4 font-extrabold text-right text-blue-600">
                    {u.points.toLocaleString()} XP
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
