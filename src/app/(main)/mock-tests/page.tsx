'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Clock, Award, CheckCircle, ArrowRight, BrainCircuit } from 'lucide-react';

const mockTestsList = [
  {
    slug: 'gate-cse-full-mock-1',
    name: 'GATE CSE Full-Length Mock Test 1',
    exam: 'GATE CSE',
    category: 'Engineering',
    questions: 65,
    marks: 100,
    duration: 180,
    isFree: true,
    description: 'Complete syllabus simulation featuring DSA, Algorithms, OS, DBMS, Computer Networks & Discrete Math.',
  },
  {
    slug: 'jee-main-full-test-1',
    name: 'JEE Main Comprehensive Test 1',
    exam: 'JEE Main',
    category: 'Engineering',
    questions: 90,
    marks: 300,
    duration: 180,
    isFree: true,
    description: 'Physics, Chemistry, and Mathematics questions matching the latest NTA exam blueprint.',
  },
  {
    slug: 'neet-ug-full-mock-1',
    name: 'NEET UG Full Mock Test 1',
    exam: 'NEET',
    category: 'Medical',
    questions: 200,
    marks: 720,
    duration: 200,
    isFree: true,
    description: 'Biology (Botany & Zoology), Physics, and Chemistry full-length practice.',
  },
  {
    slug: 'ssc-cgl-tier-1-test',
    name: 'SSC CGL Tier 1 Practice Test',
    exam: 'SSC CGL',
    category: 'Government',
    questions: 100,
    marks: 200,
    duration: 60,
    isFree: true,
    description: 'General Intelligence, Quantitative Aptitude, English Comprehension, and General Awareness.',
  },
  {
    slug: 'upsc-prelims-gs-1',
    name: 'UPSC CSE Prelims GS Paper 1 Mock',
    exam: 'UPSC CSE',
    category: 'Civil Services',
    questions: 100,
    marks: 200,
    duration: 120,
    isFree: true,
    description: 'Polity, Economy, Geography, History, and Environment curated for Prelims mastery.',
  },
];

export default function MockTestsPage() {
  const [activeCategory, setActiveCategory] = useState('ALL');

  const categories = ['ALL', 'Engineering', 'Medical', 'Government', 'Civil Services'];

  const filteredTests =
    activeCategory === 'ALL'
      ? mockTestsList
      : mockTestsList.filter((t) => t.category === activeCategory);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Mock Tests Directory
        </h1>
        <p className="text-slate-500 mt-1">
          Take full-length timed tests with real exam interfaces and instant percentile rank scoring.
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

      {/* Grid of Mock Tests */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTests.map((test) => (
          <Card
            key={test.slug}
            className="p-6 bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-xs font-semibold">
                  {test.exam}
                </Badge>
                <Badge variant="success" className="text-xs">
                  Free
                </Badge>
              </div>

              <div>
                <h2 className="font-bold text-lg text-slate-900 leading-snug">
                  {test.name}
                </h2>
                <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed">
                  {test.description}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-600 pt-2 border-t">
                <span className="flex items-center gap-1 font-medium">
                  <Clock className="h-3.5 w-3.5 text-slate-400" /> {test.duration} mins
                </span>
                <span className="flex items-center gap-1 font-medium">
                  <Award className="h-3.5 w-3.5 text-slate-400" /> {test.questions} Qs · {test.marks} M
                </span>
              </div>
            </div>

            <div className="pt-6 mt-4">
              <Link href={`/mock-tests/${test.slug}`} className="block w-full">
                <Button className="w-full bg-blue-600 hover:bg-blue-700 font-semibold cursor-pointer">
                  Start Test <ArrowRight className="h-4 w-4 ml-1.5" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
