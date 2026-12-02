'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { BookOpen, ArrowRight, Layers, CheckCircle2 } from 'lucide-react';

const practiceTopics = [
  { slug: 'data-structures-and-algorithms', name: 'Data Structures & Algorithms', subject: 'Computer Science', questions: 180, exam: 'GATE CSE' },
  { slug: 'computer-networks', name: 'Computer Networks & TCP/IP', subject: 'Computer Science', questions: 140, exam: 'GATE CSE' },
  { slug: 'operating-systems', name: 'Operating Systems & Concurrency', subject: 'Computer Science', questions: 130, exam: 'GATE CSE' },
  { slug: 'kinematics-and-mechanics', name: 'Kinematics & Classical Mechanics', subject: 'Physics', questions: 220, exam: 'JEE Main' },
  { slug: 'thermodynamics', name: 'Thermodynamics & Heat Transfer', subject: 'Physics', questions: 160, exam: 'JEE Main' },
  { slug: 'organic-chemistry', name: 'Reaction Mechanisms & Organic Chemistry', subject: 'Chemistry', questions: 250, exam: 'JEE Main / NEET' },
  { slug: 'human-physiology', name: 'Human Physiology & Anatomy', subject: 'Biology', questions: 310, exam: 'NEET' },
  { slug: 'quantitative-aptitude', name: 'Quantitative Aptitude & Number Systems', subject: 'General Aptitude', questions: 280, exam: 'SSC CGL / CAT' },
  { slug: 'logical-reasoning', name: 'Logical Reasoning & Data Interpretation', subject: 'Reasoning', questions: 190, exam: 'SSC CGL' },
];

export default function PracticePage() {
  const [selectedSubject, setSelectedSubject] = useState('ALL');

  const subjects = ['ALL', 'Computer Science', 'Physics', 'Chemistry', 'Biology', 'General Aptitude', 'Reasoning'];

  const filtered =
    selectedSubject === 'ALL'
      ? practiceTopics
      : practiceTopics.filter((t) => t.subject === selectedSubject);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Practice by Topic
        </h1>
        <p className="text-slate-500 mt-1">
          Master specific topics with untimed practice questions and instant solution explanations.
        </p>
      </div>

      {/* Subject Filter Pills */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {subjects.map((sub) => (
          <button
            key={sub}
            onClick={() => setSelectedSubject(sub)}
            className={`px-4 py-2 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              selectedSubject === sub
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {sub}
          </button>
        ))}
      </div>

      {/* Grid of Topics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filtered.map((topic) => (
          <Card
            key={topic.slug}
            className="p-6 bg-white border-slate-200 shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="text-xs font-medium text-slate-600">
                  {topic.subject}
                </Badge>
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {topic.exam}
                </span>
              </div>

              <div>
                <h2 className="font-bold text-lg text-slate-900 leading-snug">
                  {topic.name}
                </h2>
                <div className="text-xs text-slate-500 mt-2 flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  <span>{topic.questions} Curated Questions</span>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-4 border-t">
              <Link href={`/practice/${topic.slug}`} className="block w-full">
                <Button variant="outline" className="w-full justify-between hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300 font-semibold cursor-pointer">
                  <span>Start Practice</span>
                  <ArrowRight className="h-4 w-4 ml-1" />
                </Button>
              </Link>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
