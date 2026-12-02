'use client';

import React, { use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowLeft, Clock, Award, ShieldAlert, CheckCircle } from 'lucide-react';

export default function MockTestDetailPage({
  params,
}: {
  params: Promise<{ testSlug: string }>;
}) {
  const { testSlug } = use(params);
  const testTitle = testSlug.replace(/-/g, ' ');
  const newAttemptId = 'atm_' + Math.random().toString(36).substring(2, 9);

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl space-y-6">
      <div>
        <Link
          href="/mock-tests"
          className="inline-flex items-center text-sm font-medium text-slate-600 hover:text-blue-600 gap-1"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Mock Tests
        </Link>
      </div>

      <Card className="p-8 bg-white border-slate-200 shadow-md">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b pb-6 mb-6">
          <div>
            <span className="text-xs font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full uppercase">
              Full-Length Test
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 capitalize mt-2">
              {testTitle}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              Follows latest exam pattern with section-wise distribution and negative marking
            </p>
          </div>

          <div className="flex gap-3 text-center">
            <div className="bg-slate-50 border px-4 py-2.5 rounded-xl">
              <div className="font-bold text-lg text-slate-900">180</div>
              <div className="text-[11px] text-slate-500 uppercase font-semibold">Mins</div>
            </div>
            <div className="bg-slate-50 border px-4 py-2.5 rounded-xl">
              <div className="font-bold text-lg text-slate-900">65</div>
              <div className="text-[11px] text-slate-500 uppercase font-semibold">Ques</div>
            </div>
            <div className="bg-slate-50 border px-4 py-2.5 rounded-xl">
              <div className="font-bold text-lg text-blue-600">100</div>
              <div className="text-[11px] text-slate-500 uppercase font-semibold">Marks</div>
            </div>
          </div>
        </div>

        <div className="space-y-6 mb-8 text-sm text-slate-700">
          <div>
            <h3 className="font-bold text-slate-900 text-base mb-3 flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-amber-500" /> Examination Rules & Instructions
            </h3>
            <ul className="space-y-2 list-disc list-inside text-slate-600 leading-relaxed">
              <li>
                The test contains <strong>multiple sections</strong>. You can switch between sections at any point.
              </li>
              <li>
                <strong>Scoring Scheme:</strong> Correct answers yield positive marks (+1 to +4). Negative marking applies (-0.33 or -1) for incorrect MCQ attempts.
              </li>
              <li>
                Numerical answer type questions do not have negative marks.
              </li>
              <li>
                The countdown timer is displayed at the top right. Test will automatically submit when timer reaches 00:00.
              </li>
              <li>
                Answers are autosaved continuously. You can mark questions for review and change answers before submission.
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t pt-6 flex justify-end gap-3">
          <Link href="/mock-tests">
            <Button variant="outline" className="cursor-pointer">
              Cancel
            </Button>
          </Link>
          <Link href={`/test/${newAttemptId}`}>
            <Button size="lg" className="bg-blue-600 hover:bg-blue-700 font-bold px-8 text-white cursor-pointer">
              Start Test Now
            </Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
