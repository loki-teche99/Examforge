'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, FileText, BrainCircuit, Download, ShieldCheck } from 'lucide-react';

export default function PaperDetailPage({
  params,
}: {
  params: Promise<{ examSlug: string; year: string }>;
}) {
  const { examSlug, year } = use(params);
  const examName = examSlug.replace(/-/g, ' ').toUpperCase();
  const newAttemptId = `paper_${examSlug}_${year}`;

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
      <div>
        <Link
          href="/previous-papers"
          className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-blue-600 gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Past Papers
        </Link>
      </div>

      <Card className="p-8 bg-white border-slate-200 shadow-md text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
            <FileText className="h-8 w-8" />
          </div>
        </div>

        <div>
          <span className="text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full uppercase">
            Official Question Paper
          </span>
          <h1 className="text-3xl font-extrabold text-slate-900 mt-3">
            {examName} — {year} Official Paper
          </h1>
          <p className="text-slate-500 text-sm max-w-xl mx-auto mt-2 leading-relaxed">
            Authentic examination questions publicly released by the official conducting authority.
            Practice in real Computer-Based Test (CBT) environment.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-lg mx-auto p-4 bg-slate-50 rounded-xl border text-center text-sm">
          <div>
            <div className="font-bold text-slate-900">180 Mins</div>
            <div className="text-xs text-slate-500">Duration</div>
          </div>
          <div>
            <div className="font-bold text-slate-900">Original</div>
            <div className="text-xs text-slate-500">Exam Pattern</div>
          </div>
          <div>
            <div className="font-bold text-emerald-600">Free</div>
            <div className="text-xs text-slate-500">Interactive Mode</div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 pt-4">
          <Link href={`/test/${newAttemptId}`}>
            <Button size="lg" className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 font-bold px-8 text-white cursor-pointer">
              <BrainCircuit className="h-4 w-4 mr-2" /> Practice as CBT Test
            </Button>
          </Link>
          <Button
            size="lg"
            variant="outline"
            onClick={() => alert('PDF paper downloading...')}
            className="w-full sm:w-auto cursor-pointer"
          >
            <Download className="h-4 w-4 mr-2" /> Download PDF Paper
          </Button>
        </div>

        <div className="flex items-center justify-center gap-2 text-xs text-slate-400 pt-4 border-t">
          <ShieldCheck className="h-4 w-4 text-slate-400" />
          <span>Public Domain / Educational fair use. No proprietary copyright infringed.</span>
        </div>
      </Card>
    </div>
  );
}
