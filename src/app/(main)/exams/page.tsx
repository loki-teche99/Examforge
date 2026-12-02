'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { GraduationCap, ArrowRight, BookOpen } from 'lucide-react';

const allExams = [
  {
    slug: 'gate-cse',
    name: 'GATE Computer Science & IT',
    category: 'Engineering',
    description: 'Postgraduate entrance exam for IITs, IISc & Public Sector Undertakings (PSUs).',
    subjects: 10,
    tests: 25,
  },
  {
    slug: 'jee-main',
    name: 'JEE Main (Engineering)',
    category: 'Engineering',
    description: 'Premier national level engineering entrance examination conducted by NTA.',
    subjects: 3,
    tests: 45,
  },
  {
    slug: 'neet-ug',
    name: 'NEET UG (Medical)',
    category: 'Medical',
    description: 'National Eligibility cum Entrance Test for MBBS and BDS admissions in India.',
    subjects: 4,
    tests: 40,
  },
  {
    slug: 'upsc-cse',
    name: 'UPSC Civil Services (IAS/IPS)',
    category: 'Government',
    description: 'Prestigious national recruitment exam conducted by the Union Public Service Commission.',
    subjects: 8,
    tests: 30,
  },
  {
    slug: 'ssc-cgl',
    name: 'SSC Combined Graduate Level',
    category: 'Government',
    description: 'Staff Selection Commission recruitment for Group B & C central government posts.',
    subjects: 4,
    tests: 35,
  },
  {
    slug: 'cat',
    name: 'CAT (Common Admission Test)',
    category: 'Management',
    description: 'Premier management entrance test for admission to Indian Institutes of Management (IIMs).',
    subjects: 3,
    tests: 20,
  },
];

export default function ExamsPage() {
  const [activeCategory, setActiveCategory] = useState('ALL');

  const categories = ['ALL', 'Engineering', 'Medical', 'Government', 'Management'];

  const filtered =
    activeCategory === 'ALL'
      ? allExams
      : allExams.filter((e) => e.category === activeCategory);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Competitive Examinations
        </h1>
        <p className="text-slate-500 mt-1">
          Explore structured syllabi, topic-wise practice, and full-length mock tests for top competitive exams.
        </p>
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeCategory === cat
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Grid of Exam Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((exam) => (
          <Card
            key={exam.slug}
            className="p-6 bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded">
                  {exam.category}
                </span>
                <span className="text-xs text-slate-400 font-medium">{exam.tests} Mock Tests</span>
              </div>

              <div>
                <h2 className="font-bold text-lg text-slate-900 leading-snug">
                  {exam.name}
                </h2>
                <p className="text-xs text-slate-500 mt-2 leading-relaxed line-clamp-2">
                  {exam.description}
                </p>
              </div>

              <div className="pt-2 text-xs text-slate-600 font-medium flex items-center gap-1.5 border-t">
                <BookOpen className="h-4 w-4 text-slate-400" />
                <span>{exam.subjects} Core Subjects / Modules</span>
              </div>
            </div>

            <div className="pt-6 mt-4">
              <Link href={`/exams/${exam.slug}`} className="block w-full">
                <Button className="w-full bg-blue-600 hover:bg-blue-700 font-semibold cursor-pointer">
                  Explore Syllabus & Tests <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
