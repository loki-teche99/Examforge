'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Flame,
  Clock,
  Zap,
  CheckCircle2,
  XCircle,
  RotateCcw,
  ArrowRight,
  Award,
} from 'lucide-react';

const challengeQuestions = [
  {
    id: 'q1',
    text: 'What is the time complexity of searching an element in a balanced Binary Search Tree (BST)?',
    options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
    correct: 1,
    explanation: 'A balanced BST divides search space in half at each level of tree height h = log2(n).',
  },
  {
    id: 'q2',
    text: 'Which Newton law of motion explains the recoil of a fired gun?',
    options: ['First Law (Inertia)', 'Second Law (F=ma)', 'Third Law (Action & Reaction)', 'Law of Gravitation'],
    correct: 2,
    explanation: 'Newton’s Third Law states that every action has an equal and opposite reaction.',
  },
  {
    id: 'q3',
    text: 'Which memory allocation scheme is subject to external fragmentation?',
    options: ['Pure Paging', 'Segmentation', 'Demand Paging', 'Fixed Partitioning'],
    correct: 1,
    explanation: 'Segmentation allocates variable-sized memory chunks, causing external fragmentation.',
  },
  {
    id: 'q4',
    text: 'What is the value of ∫ (2x + 3) dx from x = 0 to x = 2?',
    options: ['7', '10', '12', '14'],
    correct: 1,
    explanation: '∫(2x + 3)dx = [x^2 + 3x] from 0 to 2 = (4 + 6) - 0 = 10.',
  },
  {
    id: 'q5',
    text: 'In TCP/IP protocol stack, which layer is responsible for process-to-process communication?',
    options: ['Network Layer', 'Transport Layer', 'Data Link Layer', 'Physical Layer'],
    correct: 1,
    explanation: 'Transport layer protocols (TCP/UDP) deliver segments between specific application processes using port numbers.',
  },
];

export default function DailyChallengePage() {
  const [stage, setStage] = useState<'intro' | 'active' | 'completed'>('intro');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [score, setScore] = useState(0);

  useEffect(() => {
    if (stage !== 'active' || timeLeft <= 0) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          finishChallenge();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [stage, timeLeft]);

  const handleSelectOption = (optIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [currentIdx]: optIdx }));
  };

  const handleNext = () => {
    if (currentIdx < challengeQuestions.length - 1) {
      setCurrentIdx((prev) => prev + 1);
    } else {
      finishChallenge();
    }
  };

  const finishChallenge = () => {
    let calculated = 0;
    challengeQuestions.forEach((q, idx) => {
      if (selectedAnswers[idx] === q.correct) {
        calculated += 10;
      }
    });
    setScore(calculated);
    setStage('completed');
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  if (stage === 'intro') {
    return (
      <div className="container mx-auto px-4 py-12 max-w-3xl text-center">
        <div className="flex justify-center mb-4">
          <div className="flex items-center gap-1.5 px-3 py-1 bg-amber-100 text-amber-800 text-sm font-bold rounded-full">
            <Flame className="h-4 w-4 text-amber-600 fill-amber-500" />
            <span>Daily Streak: 5 Days Active</span>
          </div>
        </div>

        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight mb-3">
          Today's Daily Challenge
        </h1>
        <p className="text-lg text-slate-600 mb-8 max-w-xl mx-auto">
          Solve 5 high-yield competitive exam questions to boost your streak and earn +50 XP.
        </p>

        <Card className="p-8 border-slate-200 shadow-md max-w-xl mx-auto bg-white">
          <div className="grid grid-cols-3 gap-4 mb-8 text-center">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="text-2xl font-bold text-slate-900">5</div>
              <div className="text-xs text-slate-500 font-medium">Questions</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="text-2xl font-bold text-slate-900">5:00</div>
              <div className="text-xs text-slate-500 font-medium">Time Limit</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
              <div className="text-2xl font-bold text-amber-600">+50</div>
              <div className="text-xs text-slate-500 font-medium">XP Reward</div>
            </div>
          </div>

          <Button
            size="lg"
            onClick={() => setStage('active')}
            className="w-full bg-blue-600 hover:bg-blue-700 font-bold text-base py-6 cursor-pointer"
          >
            Start Today's Challenge <ArrowRight className="h-5 w-5 ml-2" />
          </Button>
        </Card>
      </div>
    );
  }

  if (stage === 'completed') {
    const correctCount = Object.entries(selectedAnswers).filter(
      ([idx, ans]) => challengeQuestions[parseInt(idx)]?.correct === ans
    ).length;

    return (
      <div className="container mx-auto px-4 py-12 max-w-2xl text-center space-y-6">
        <Card className="p-8 border-slate-200 shadow-xl bg-white space-y-6">
          <div className="flex justify-center">
            <div className="h-16 w-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center">
              <Award className="h-8 w-8" />
            </div>
          </div>

          <div>
            <h2 className="text-3xl font-bold text-slate-900">Challenge Completed!</h2>
            <p className="text-slate-600 text-sm mt-1">
              Streak updated to 🔥 <strong>6 Days</strong>! You earned +{score} XP.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-xl border text-center">
            <div>
              <div className="text-3xl font-extrabold text-blue-600">
                {correctCount} / {challengeQuestions.length}
              </div>
              <div className="text-xs text-slate-500 font-medium">Correct Answers</div>
            </div>
            <div>
              <div className="text-3xl font-extrabold text-emerald-600">{score} XP</div>
              <div className="text-xs text-slate-500 font-medium">Total Earned</div>
            </div>
          </div>

          <div className="space-y-4 text-left pt-4 border-t">
            <h3 className="font-bold text-slate-900 text-base">Question Review</h3>
            {challengeQuestions.map((q, idx) => {
              const userAns = selectedAnswers[idx];
              const isCorrect = userAns === q.correct;

              return (
                <div
                  key={q.id}
                  className={`p-4 rounded-lg border text-sm ${
                    isCorrect ? 'bg-green-50/50 border-green-200' : 'bg-red-50/50 border-red-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2 font-medium text-slate-900">
                    <span>
                      {idx + 1}. {q.text}
                    </span>
                    {isCorrect ? (
                      <CheckCircle2 className="h-4 w-4 text-green-600 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
                    )}
                  </div>
                  <div className="mt-2 text-xs text-slate-600">
                    <strong>Correct Answer:</strong> {q.options[q.correct]}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 italic">
                    <strong>Explanation:</strong> {q.explanation}
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex justify-center gap-3 pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedAnswers({});
                setCurrentIdx(0);
                setTimeLeft(300);
                setStage('active');
              }}
              className="cursor-pointer"
            >
              <RotateCcw className="h-4 w-4 mr-1.5" /> Try Again
            </Button>
            <Link href="/leaderboard">
              <Button className="bg-blue-600 hover:bg-blue-700 cursor-pointer">
                View Leaderboard
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  const currentQ = challengeQuestions[currentIdx];
  const userSelected = selectedAnswers[currentIdx];

  return (
    <div className="container mx-auto px-4 py-8 max-w-3xl">
      {/* Header Bar */}
      <div className="flex items-center justify-between mb-6 pb-4 border-b">
        <div>
          <span className="text-xs text-slate-500 font-semibold uppercase">Daily Challenge</span>
          <h2 className="text-lg font-bold text-slate-900">
            Question {currentIdx + 1} of {challengeQuestions.length}
          </h2>
        </div>

        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 text-emerald-400 font-mono text-sm font-bold rounded-md shadow-xs">
          <Clock className="h-4 w-4" />
          <span>{formatTime(timeLeft)}</span>
        </div>
      </div>

      {/* Question Card */}
      <Card className="p-6 border-slate-200 bg-white shadow-md space-y-6">
        <div className="text-base sm:text-lg font-medium text-slate-900 leading-relaxed">
          {currentQ.text}
        </div>

        <div className="space-y-3">
          {currentQ.options.map((opt, optIdx) => {
            const isSelected = userSelected === optIdx;
            const letter = String.fromCharCode(65 + optIdx);

            return (
              <button
                key={optIdx}
                type="button"
                onClick={() => handleSelectOption(optIdx)}
                className={`w-full flex items-center gap-3 p-4 rounded-lg border text-left transition-all cursor-pointer ${
                  isSelected
                    ? 'border-blue-600 bg-blue-50 text-blue-900 font-medium ring-1 ring-blue-600'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50 text-slate-800'
                }`}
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

        <div className="flex items-center justify-between pt-6 border-t">
          <Button
            variant="outline"
            onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
            disabled={currentIdx === 0}
            className="cursor-pointer"
          >
            Previous
          </Button>

          <Button
            onClick={handleNext}
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold cursor-pointer"
          >
            {currentIdx === challengeQuestions.length - 1 ? 'Finish & Submit' : 'Next Question'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
