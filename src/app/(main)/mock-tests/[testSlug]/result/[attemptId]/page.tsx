'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Award,
  CheckCircle2,
  XCircle,
  Clock,
  RotateCcw,
  LayoutDashboard,
  Share2,
  TrendingUp,
} from 'lucide-react';

const mockQuestionsReview = [
  {
    num: 1,
    text: 'Which asymptotic notation represents the tight bound of an algorithm’s running time?',
    userAnswer: 'Theta (Θ)',
    correctAnswer: 'Theta (Θ)',
    isCorrect: true,
    marks: '+4',
    timeSpent: '45s',
    explanation: 'Theta (Θ) notation gives both an upper and lower asymptotic bound (tight bound) on algorithm complexity.',
  },
  {
    num: 2,
    text: 'Which of the following sorting algorithms is NOT an in-place sorting algorithm?',
    userAnswer: 'Merge Sort',
    correctAnswer: 'Merge Sort',
    isCorrect: true,
    marks: '+4',
    timeSpent: '30s',
    explanation: 'Standard Merge Sort requires O(n) auxiliary space to merge sorted sub-arrays.',
  },
  {
    num: 3,
    text: 'Select all features that apply to TCP (Transmission Control Protocol):',
    userAnswer: 'Connection-oriented, Guaranteed delivery with ACK',
    correctAnswer: 'Connection-oriented, Guaranteed delivery with ACK, Flow & Congestion Control',
    isCorrect: false,
    marks: '-1',
    timeSpent: '75s',
    explanation: 'TCP also provides flow control via Sliding Window and congestion control mechanisms.',
  },
  {
    num: 4,
    text: 'What is the determinant of matrix [[3, 2], [1, 4]]?',
    userAnswer: '10',
    correctAnswer: '10',
    isCorrect: true,
    marks: '+4',
    timeSpent: '60s',
    explanation: 'det = (3 * 4) - (2 * 1) = 12 - 2 = 10.',
  },
  {
    num: 5,
    text: 'Is Dijkstra’s single-source shortest path algorithm guaranteed to work properly with negative weight edges?',
    userAnswer: 'False',
    correctAnswer: 'False',
    isCorrect: true,
    marks: '+4',
    timeSpent: '25s',
    explanation: 'Dijkstra assumes distances are monotonically non-decreasing and may fail or loop in the presence of negative weight cycles (Bellman-Ford is needed instead).',
  },
];

export default function TestResultPage({
  params,
}: {
  params: Promise<{ testSlug: string; attemptId: string }>;
}) {
  const { testSlug, attemptId } = use(params);

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-6">
        <div>
          <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full uppercase">
            Test Evaluated
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-2 tracking-tight">
            Performance Analysis Report
          </h1>
          <p className="text-xs text-slate-500 font-mono mt-1">
            Attempt ID: {attemptId}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href={`/mock-tests/${testSlug}`}>
            <Button variant="outline" size="sm" className="cursor-pointer">
              <RotateCcw className="h-4 w-4 mr-1.5" /> Retake Test
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700 cursor-pointer">
              <LayoutDashboard className="h-4 w-4 mr-1.5" /> Dashboard
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-white border-blue-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase">
              Total Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-blue-700">15 / 20</div>
            <p className="text-xs text-slate-500 mt-1">75.0% Marks Obtained</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50 to-white border-emerald-200">
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase">
              Accuracy
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-emerald-600">80.0%</div>
            <p className="text-xs text-slate-500 mt-1">4 Correct · 1 Incorrect</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase">
              Time Spent
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-slate-900 flex items-center gap-2">
              <Clock className="h-6 w-6 text-slate-400" /> 3m 55s
            </div>
            <p className="text-xs text-slate-500 mt-1">Avg 47s per question</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-xs font-medium text-slate-500 uppercase">
              Projected Rank
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-extrabold text-purple-600 flex items-center gap-1.5">
              <TrendingUp className="h-6 w-6" /> Top 8%
            </div>
            <p className="text-xs text-slate-500 mt-1">92.4th Percentile</p>
          </CardContent>
        </Card>
      </div>

      {/* Subject-Wise Performance Breakdown */}
      <Card className="p-6 bg-white border-slate-200">
        <CardHeader className="p-0 pb-4">
          <CardTitle className="text-lg font-bold text-slate-900">
            Section-Wise Performance
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-slate-800">Computer Science</span>
                <span className="font-bold text-blue-600">7 / 12 Marks</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-blue-600 h-full w-[58%]" />
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>2 Correct · 1 Incorrect</span>
                <span>66.7% Accuracy</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
              <div className="flex justify-between items-center text-sm">
                <span className="font-semibold text-slate-800">Engineering Mathematics</span>
                <span className="font-bold text-emerald-600">8 / 8 Marks</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full w-[100%]" />
              </div>
              <div className="flex justify-between text-xs text-slate-500">
                <span>2 Correct · 0 Incorrect</span>
                <span>100% Accuracy</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Comprehensive Question Review */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold text-slate-900">Question-by-Question Review</h2>

        {mockQuestionsReview.map((q) => (
          <Card
            key={q.num}
            className={`p-6 border ${
              q.isCorrect ? 'border-green-200 bg-green-50/20' : 'border-red-200 bg-red-50/20'
            }`}
          >
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-3 pb-3 border-b border-slate-200/60">
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 text-sm">Question {q.num}</span>
                <Badge variant={q.isCorrect ? 'success' : 'destructive'} className="text-xs">
                  {q.isCorrect ? 'Correct' : 'Incorrect'}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
                <span>Time: {q.timeSpent}</span>
                <span className={q.isCorrect ? 'text-green-700 font-bold' : 'text-red-600 font-bold'}>
                  Score: {q.marks}
                </span>
              </div>
            </div>

            <p className="text-slate-900 font-medium text-sm sm:text-base leading-relaxed mb-4">
              {q.text}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs mb-4">
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-slate-500 block font-medium">Your Answer:</span>
                <span className={`font-semibold ${q.isCorrect ? 'text-green-700' : 'text-red-600'}`}>
                  {q.userAnswer}
                </span>
              </div>
              <div className="p-3 bg-white rounded-lg border border-slate-200">
                <span className="text-slate-500 block font-medium">Correct Answer:</span>
                <span className="font-semibold text-emerald-700">{q.correctAnswer}</span>
              </div>
            </div>

            <div className="p-3.5 bg-white/80 rounded-lg border border-slate-200 text-xs text-slate-700 space-y-1">
              <span className="font-bold text-slate-900 block">Explanation & Solution:</span>
              <p className="leading-relaxed text-slate-600">{q.explanation}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
