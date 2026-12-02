'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Search as SearchIcon,
  GraduationCap,
  BookOpen,
  BrainCircuit,
  FileText,
  ArrowRight,
} from 'lucide-react';

interface SearchResultItem {
  id: string;
  title: string;
  type: 'EXAM' | 'TOPIC' | 'TEST' | 'PAPER';
  category: string;
  description: string;
  url: string;
}

const searchableDatabase: SearchResultItem[] = [
  {
    id: 'e1',
    title: 'GATE Computer Science & IT',
    type: 'EXAM',
    category: 'Engineering',
    description: 'Postgraduate entrance examination for IISc, IITs, and PSU recruitment.',
    url: '/exams/gate-cse',
  },
  {
    id: 'e2',
    title: 'JEE Main (Engineering Entrance)',
    type: 'EXAM',
    category: 'Engineering',
    description: 'National entrance test for NITs, IIITs, and CFTIs.',
    url: '/exams/jee-main',
  },
  {
    id: 'e3',
    title: 'NEET UG (Medical Entrance)',
    type: 'EXAM',
    category: 'Medical',
    description: 'Undergraduate medical entrance examination for MBBS/BDS programs.',
    url: '/exams/neet-ug',
  },
  {
    id: 'e4',
    title: 'UPSC Civil Services (IAS / IPS)',
    type: 'EXAM',
    category: 'Government',
    description: 'Premier national civil services examination for administrative services.',
    url: '/exams/upsc-cse',
  },
  {
    id: 't1',
    title: 'Data Structures & Algorithms',
    type: 'TOPIC',
    category: 'Computer Science',
    description: 'Arrays, Stacks, Queues, Trees, Graphs, Sorting, Dynamic Programming.',
    url: '/practice/data-structures-and-algorithms',
  },
  {
    id: 't2',
    title: 'Computer Networks & TCP/IP',
    type: 'TOPIC',
    category: 'Computer Science',
    description: 'OSI layers, TCP/UDP sockets, routing algorithms, subnetting.',
    url: '/practice/computer-networks',
  },
  {
    id: 't3',
    title: 'Kinematics & Classical Mechanics',
    type: 'TOPIC',
    category: 'Physics',
    description: 'Motion in one & two dimensions, Newton laws, Work, Energy and Power.',
    url: '/practice/kinematics-and-mechanics',
  },
  {
    id: 'm1',
    title: 'GATE CSE Full-Length Mock Test 1',
    type: 'TEST',
    category: 'Full Mock Test',
    description: '65 questions, 100 marks, 180 minutes full CBT examination pattern.',
    url: '/mock-tests/gate-cse-full-mock-1',
  },
  {
    id: 'm2',
    title: 'JEE Main Comprehensive Test 1',
    type: 'TEST',
    category: 'Full Mock Test',
    description: '90 questions, 300 marks, 180 minutes physics, chemistry & math test.',
    url: '/mock-tests/jee-main-full-test-1',
  },
  {
    id: 'p1',
    title: 'GATE CSE 2024 Question Paper',
    type: 'PAPER',
    category: 'Previous Paper',
    description: 'Official 2024 question paper with verified answer keys.',
    url: '/previous-papers/gate-cse/2024',
  },
];

export default function SearchPage() {
  const [query, setQuery] = useState('');
  const [activeType, setActiveType] = useState<'ALL' | 'EXAM' | 'TOPIC' | 'TEST' | 'PAPER'>('ALL');

  const filteredResults = useMemo(() => {
    return searchableDatabase.filter((item) => {
      const matchesType = activeType === 'ALL' || item.type === activeType;
      const q = query.toLowerCase().trim();
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [query, activeType]);

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'EXAM':
        return <GraduationCap className="h-5 w-5 text-blue-600" />;
      case 'TOPIC':
        return <BookOpen className="h-5 w-5 text-purple-600" />;
      case 'TEST':
        return <BrainCircuit className="h-5 w-5 text-emerald-600" />;
      case 'PAPER':
        return <FileText className="h-5 w-5 text-amber-600" />;
      default:
        return <SearchIcon className="h-5 w-5 text-slate-400" />;
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
          Search ExamForge
        </h1>
        <p className="text-sm text-slate-500">
          Find exams, syllabus topics, full-length mock tests, and official previous papers.
        </p>
      </div>

      {/* Search Input Bar */}
      <div className="relative max-w-2xl mx-auto">
        <SearchIcon className="absolute left-4 top-3.5 h-5 w-5 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search e.g. GATE, Physics, Mock Test, Algorithms..."
          className="w-full h-12 pl-12 pr-4 bg-white border border-slate-300 rounded-xl text-base shadow-xs focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
          autoFocus
        />
      </div>

      {/* Filter Tabs */}
      <div className="flex justify-center gap-2 overflow-x-auto pb-2">
        {(['ALL', 'EXAM', 'TOPIC', 'TEST', 'PAPER'] as const).map((t) => (
          <button
            key={t}
            onClick={() => setActiveType(t)}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
              activeType === t
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {t === 'ALL'
              ? 'All Results'
              : t === 'EXAM'
              ? 'Exams'
              : t === 'TOPIC'
              ? 'Practice Topics'
              : t === 'TEST'
              ? 'Mock Tests'
              : 'Past Papers'}
          </button>
        ))}
      </div>

      {/* Results List */}
      <div className="space-y-3">
        {filteredResults.length === 0 ? (
          <Card className="p-12 text-center text-slate-500 bg-white border-slate-200">
            <p className="text-base font-semibold text-slate-700">No matching results found</p>
            <p className="text-xs text-slate-400 mt-1">Try searching for keywords like "GATE", "JEE", "Physics", or "Algorithms"</p>
          </Card>
        ) : (
          filteredResults.map((item) => (
            <Link key={item.id} href={item.url} className="block group">
              <Card className="p-5 bg-white border-slate-200 hover:border-blue-300 hover:shadow-md transition-all">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 bg-slate-50 border rounded-xl shrink-0 group-hover:bg-blue-50 transition-colors">
                      {getTypeIcon(item.type)}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900 group-hover:text-blue-600 transition-colors text-base">
                          {item.title}
                        </h3>
                        <Badge variant="outline" className="text-[10px] font-semibold">
                          {item.category}
                        </Badge>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>

                  <ArrowRight className="h-5 w-5 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-1 transition-all shrink-0 mt-2" />
                </div>
              </Card>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
