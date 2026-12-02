'use client';

import React, { useState, use } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  BookOpen,
  ArrowLeft,
  HelpCircle,
} from 'lucide-react';

const practiceBank = [
  {
    id: 'p1',
    text: 'Which of the following data structures operates on a Last-In, First-Out (LIFO) principle?',
    options: ['Queue', 'Stack', 'Linked List', 'Binary Tree'],
    correct: 1,
    explanation: 'A Stack strictly enforces LIFO order where the last element pushed is the first one popped.',
  },
  {
    id: 'p2',
    text: 'What is the worst-case time complexity of QuickSort on an already sorted array with basic first-element pivot?',
    options: ['O(n)', 'O(n log n)', 'O(n^2)', 'O(log n)'],
    correct: 2,
    explanation: 'With the first element as pivot on a sorted list, partitioning is unbalanced (size 0 and n-1), resulting in O(n^2) recursive calls.',
  },
  {
    id: 'p3',
    text: 'In relational databases, which normal form eliminates transitive functional dependencies?',
    options: ['1NF (First Normal Form)', '2NF (Second Normal Form)', '3NF (Third Normal Form)', 'BCNF'],
    correct: 2,
    explanation: '3NF requires 2NF and mandates that no non-prime attribute is transitively dependent on any candidate key.',
  },
  {
    id: 'p4',
    text: 'Which CPU scheduling algorithm may lead to starvation of longer processes?',
    options: ['First-Come, First-Served (FCFS)', 'Round Robin (RR)', 'Shortest Job First (SJF)', 'Priority Scheduling without aging'],
    correct: 2,
    explanation: 'SJF and non-aging Priority scheduling favor short/high priority bursts, causing starvation for longer jobs.',
  },
];

export default function PracticeTopicPage({
  params,
}: {
  params: Promise<{ topicSlug: string }>;
}) {
  const { topicSlug } = use(params);
  const title = topicSlug.replace(/-/g, ' ');

  const [started, setStarted] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);

  const currentQ = practiceBank[currentIdx];

  const handleCheck = () => {
    if (selectedOption === null) return;
    setChecked(true);
    if (selectedOption === currentQ.correct) {
      setCorrectCount((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx < practiceBank.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setSelectedOption(null);
      setChecked(false);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setCurrentIdx(0);
    setSelectedOption(null);
    setChecked(false);
    setCorrectCount(0);
    setFinished(false);
    setStarted(true);
  };

  if (!started) {
    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl text-center space-y-6">
        <div className="flex justify-center">
          <div className="h-16 w-16 bg-blue-100 text-blue-600 rounded-2xl flex items-center justify-center">
            <BookOpen className="h-8 w-8" />
          </div>
        </div>

        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight capitalize">
            {title} Practice Session
          </h1>
          <p className="text-slate-600 text-sm mt-2">
            Practice questions with instant explanations and immediate feedback to master key concepts.
          </p>
        </div>

        <Card className="p-6 bg-white border-slate-200 shadow-md space-y-4">
          <div className="flex justify-around text-center text-sm">
            <div>
              <div className="font-bold text-lg text-slate-900">{practiceBank.length}</div>
              <div className="text-slate-500 text-xs">Questions</div>
            </div>
            <div>
              <div className="font-bold text-lg text-emerald-600">Untimed</div>
              <div className="text-slate-500 text-xs">Pace</div>
            </div>
            <div>
              <div className="font-bold text-lg text-blue-600">Instant</div>
              <div className="text-slate-500 text-xs">Feedback</div>
            </div>
          </div>

          <div className="pt-4 border-t flex flex-col sm:flex-row gap-3">
            <Link href="/practice" className="w-full">
              <Button variant="outline" className="w-full cursor-pointer">
                <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Topics
              </Button>
            </Link>
            <Button
              onClick={() => setStarted(true)}
              className="w-full bg-blue-600 hover:bg-blue-700 font-bold cursor-pointer"
            >
              Start Practice Session <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (finished) {
    const accuracy = Math.round((correctCount / practiceBank.length) * 100);

    return (
      <div className="container mx-auto px-4 py-12 max-w-xl text-center space-y-6">
        <Card className="p-8 bg-white border-slate-200 shadow-xl space-y-6">
          <div className="flex justify-center">
            <CheckCircle2 className="h-14 w-14 text-emerald-500" />
          </div>

          <div>
            <h2 className="text-2xl font-bold text-slate-900">Session Complete!</h2>
            <p className="text-sm text-slate-600 mt-1 capitalize">
              Topic: <strong>{title}</strong>
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border text-center">
            <div>
              <div className="text-3xl font-extrabold text-blue-600">
                {correctCount} / {practiceBank.length}
              </div>
              <div className="text-xs text-slate-500">Correct Answers</div>
            </div>
            <div>
              <div className="text-3xl font-extrabold text-emerald-600">{accuracy}%</div>
              <div className="text-xs text-slate-500">Accuracy Rate</div>
            </div>
          </div>

          <div className="flex justify-center gap-3 pt-4 border-t">
            <Button variant="outline" onClick={handleRestart} className="cursor-pointer">
              <RotateCcw className="h-4 w-4 mr-1.5" /> Practice Again
            </Button>
            <Link href="/practice">
              <Button className="bg-blue-600 hover:bg-blue-700 cursor-pointer">
                Next Topic
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl space-y-6">
      <div className="flex items-center justify-between border-b pb-3">
        <div>
          <span className="text-xs font-semibold text-slate-500 uppercase">Practice Mode</span>
          <h2 className="text-base font-bold text-slate-900 capitalize">{title}</h2>
        </div>
        <Badge variant="outline">
          Question {currentIdx + 1} of {practiceBank.length}
        </Badge>
      </div>

      <Card className="p-6 bg-white border-slate-200 shadow-md space-y-6">
        <div className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
          {currentQ.text}
        </div>

        <div className="space-y-3">
          {currentQ.options.map((opt, oIdx) => {
            const isSelected = selectedOption === oIdx;
            const isCorrect = oIdx === currentQ.correct;
            const letter = String.fromCharCode(65 + oIdx);

            let btnStyle = 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800';
            if (checked) {
              if (isCorrect) {
                btnStyle = 'border-green-500 bg-green-50 text-green-900 font-semibold';
              } else if (isSelected && !isCorrect) {
                btnStyle = 'border-red-500 bg-red-50 text-red-900';
              }
            } else if (isSelected) {
              btnStyle = 'border-blue-600 bg-blue-50 text-blue-900 font-medium ring-1 ring-blue-600';
            }

            return (
              <button
                key={oIdx}
                type="button"
                onClick={() => !checked && setSelectedOption(oIdx)}
                className={`w-full flex items-center gap-3 p-4 rounded-lg border text-left transition-all cursor-pointer ${btnStyle}`}
              >
                <div
                  className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold ${
                    isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {letter}
                </div>
                <span className="text-sm sm:text-base">{opt}</span>
              </button>
            );
          })}
        </div>

        {checked && (
          <div
            className={`p-4 rounded-lg border text-sm space-y-2 animate-in fade-in-50 ${
              selectedOption === currentQ.correct
                ? 'bg-green-50 text-green-950 border-green-200'
                : 'bg-red-50 text-red-950 border-red-200'
            }`}
          >
            <div className="flex items-center gap-2 font-bold">
              {selectedOption === currentQ.correct ? (
                <>
                  <CheckCircle2 className="h-5 w-5 text-green-600" />
                  <span>Correct!</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5 text-red-600" />
                  <span>Incorrect. Correct Answer: {currentQ.options[currentQ.correct]}</span>
                </>
              )}
            </div>
            <p className="text-xs leading-relaxed opacity-90">{currentQ.explanation}</p>
          </div>
        )}

        <div className="flex items-center justify-between pt-4 border-t">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setStarted(false)}
            className="text-slate-500 cursor-pointer"
          >
            Exit Practice
          </Button>

          {!checked ? (
            <Button
              onClick={handleCheck}
              disabled={selectedOption === null}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
            >
              Check Answer
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
            >
              {currentIdx === practiceBank.length - 1 ? 'Finish Practice' : 'Next Question'}
            </Button>
          )}
        </div>
      </Card>
    </div>
  );
}
