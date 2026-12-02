'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, BookOpen, BrainCircuit, FileText, ArrowRight, CheckCircle2 } from 'lucide-react';

const examSubjectsMap: Record<string, { name: string; topics: number; qCount: number }[]> = {
  'gate-cse': [
    { name: 'Data Structures & Algorithms', topics: 12, qCount: 450 },
    { name: 'Operating Systems', topics: 8, qCount: 320 },
    { name: 'Computer Networks', topics: 9, qCount: 280 },
    { name: 'Database Management Systems', topics: 7, qCount: 290 },
    { name: 'Theory of Computation & Compiler Design', topics: 10, qCount: 340 },
    { name: 'Computer Organization & Architecture', topics: 6, qCount: 220 },
  ],
  'jee-main': [
    { name: 'Physics (Mechanics, Optics, Thermodynamics)', topics: 15, qCount: 650 },
    { name: 'Chemistry (Physical, Organic, Inorganic)', topics: 18, qCount: 720 },
    { name: 'Mathematics (Calculus, Algebra, Coordinate Geometry)', topics: 16, qCount: 800 },
  ],
  'neet-ug': [
    { name: 'Biology (Botany & Zoology)', topics: 24, qCount: 1200 },
    { name: 'Physics (Mechanics, Electrodynamics)', topics: 14, qCount: 550 },
    { name: 'Chemistry (Organic, Inorganic, Physical)', topics: 16, qCount: 600 },
  ],
};

export default function ExamDetailPage({
  params,
}: {
  params: Promise<{ examSlug: string }>;
}) {
  const { examSlug } = use(params);
  const examTitle = examSlug.replace(/-/g, ' ');
  const [activeTab, setActiveTab] = useState<'subjects' | 'overview' | 'pattern'>('subjects');

  const subjects =
    examSubjectsMap[examSlug] || [
      { name: 'Core Subject 1', topics: 10, qCount: 350 },
      { name: 'Core Subject 2', topics: 8, qCount: 280 },
      { name: 'Core Subject 3', topics: 12, qCount: 420 },
    ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl space-y-6">
      <div>
        <Link
          href="/exams"
          className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-blue-600 gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Back to All Exams
        </Link>
      </div>

      {/* Exam Header Hero */}
      <Card className="p-8 bg-gradient-to-br from-blue-900 to-slate-900 text-white border-0 shadow-lg">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-blue-300 bg-blue-800/60 px-3 py-1 rounded-full uppercase tracking-wide">
              Official Syllabus & Blueprint
            </span>
            <h1 className="text-3xl font-extrabold capitalize">{examTitle}</h1>
            <p className="text-slate-300 text-sm max-w-xl">
              Comprehensive study resources, topic-wise practice questions, and high-yield mock tests.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/mock-tests">
              <Button className="bg-blue-600 hover:bg-blue-700 text-white font-bold cursor-pointer">
                <BrainCircuit className="h-4 w-4 mr-2" /> Mock Tests
              </Button>
            </Link>
            <Link href="/previous-papers">
              <Button variant="outline" className="bg-white/10 hover:bg-white/20 text-white border-white/20 cursor-pointer">
                <FileText className="h-4 w-4 mr-2" /> Past Papers
              </Button>
            </Link>
          </div>
        </div>
      </Card>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 gap-6 text-sm font-semibold">
        <button
          onClick={() => setActiveTab('subjects')}
          className={`pb-3 cursor-pointer transition-colors ${
            activeTab === 'subjects'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Subjects & Modules ({subjects.length})
        </button>
        <button
          onClick={() => setActiveTab('overview')}
          className={`pb-3 cursor-pointer transition-colors ${
            activeTab === 'overview'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-slate-500 hover:text-slate-900'
          }`}
        >
          Exam Pattern & Scoring
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'subjects' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {subjects.map((sub, idx) => (
            <Card key={idx} className="p-5 bg-white border-slate-200 hover:border-blue-300 transition-colors">
              <div className="flex justify-between items-start mb-3">
                <h3 className="font-bold text-slate-900 text-base">{sub.name}</h3>
                <span className="text-xs text-blue-600 bg-blue-50 px-2 py-0.5 rounded font-medium">
                  {sub.topics} Topics
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-4">{sub.qCount} Practice Questions Available</p>
              <Link href="/practice">
                <Button variant="outline" size="sm" className="w-full justify-between hover:bg-slate-50 cursor-pointer">
                  <span>Start Practice</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-6 bg-white border-slate-200 space-y-4 text-sm text-slate-700 leading-relaxed">
          <h3 className="font-bold text-slate-900 text-lg">Exam Structure</h3>
          <p>
            The examination is conducted as a Computer Based Test (CBT). Candidates have 180 minutes to solve all questions.
          </p>
          <ul className="list-disc list-inside space-y-1 text-slate-600">
            <li>Multiple Choice Questions (MCQ) carry negative marks for incorrect answers.</li>
            <li>Numerical Answer Type (NAT) questions require typing exact numerical values and do not carry negative marks.</li>
            <li>Section timing is shared across all subject modules.</li>
          </ul>
        </Card>
      )}
    </div>
  );
}
