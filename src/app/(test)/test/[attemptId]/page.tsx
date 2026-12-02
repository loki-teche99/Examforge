'use client';

import React, { useState, useEffect, use } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import {
  Clock,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Send,
  AlertTriangle,
  Menu,
  X,
  Layers,
} from 'lucide-react';
import type { TestSession, TestResponseData } from '@/types';

const defaultMockSession: TestSession = {
  attemptId: 'demo-attempt',
  testId: 'demo-test-1',
  testName: 'Full-Length Computer-Based Mock Test',
  duration: 180,
  totalQuestions: 5,
  startedAt: new Date().toISOString(),
  endsAt: new Date(Date.now() + 180 * 60 * 1000).toISOString(),
  sections: [
    { id: 'sec-cs', name: 'Computer Science', questionIds: ['q1', 'q2', 'q3'] },
    { id: 'sec-math', name: 'Engineering Mathematics', questionIds: ['q4', 'q5'] },
  ],
  responses: {},
  questions: [
    {
      id: 'q1',
      text: 'Which asymptotic notation represents the tight bound of an algorithm’s running time?',
      type: 'SINGLE_CHOICE',
      marks: 4,
      negativeMarks: 1,
      options: [
        { id: 'opt1', text: 'Big-O (O)', order: 0, imageUrl: null },
        { id: 'opt2', text: 'Theta (Θ)', order: 1, imageUrl: null },
        { id: 'opt3', text: 'Big-Omega (Ω)', order: 2, imageUrl: null },
        { id: 'opt4', text: 'Little-o (o)', order: 3, imageUrl: null },
      ],
      sectionId: 'sec-cs',
      imageUrl: null,
    },
    {
      id: 'q2',
      text: 'Which of the following sorting algorithms is NOT an in-place sorting algorithm?',
      type: 'SINGLE_CHOICE',
      marks: 4,
      negativeMarks: 1,
      options: [
        { id: 'opt21', text: 'Heap Sort', order: 0, imageUrl: null },
        { id: 'opt22', text: 'Merge Sort', order: 1, imageUrl: null },
        { id: 'opt23', text: 'Insertion Sort', order: 2, imageUrl: null },
        { id: 'opt24', text: 'Bubble Sort', order: 3, imageUrl: null },
      ],
      sectionId: 'sec-cs',
      imageUrl: null,
    },
    {
      id: 'q3',
      text: 'Select all features that apply to TCP (Transmission Control Protocol):',
      type: 'MULTIPLE_CHOICE',
      marks: 4,
      negativeMarks: 1,
      options: [
        { id: 'opt31', text: 'Connection-oriented (3-way handshake)', order: 0, imageUrl: null },
        { id: 'opt32', text: 'Guaranteed in-order delivery with ACK', order: 1, imageUrl: null },
        { id: 'opt33', text: 'Unreliable datagram service', order: 2, imageUrl: null },
        { id: 'opt34', text: 'Flow control (Sliding Window) and Congestion Control', order: 3, imageUrl: null },
      ],
      sectionId: 'sec-cs',
      imageUrl: null,
    },
    {
      id: 'q4',
      text: 'What is the determinant of matrix [[3, 2], [1, 4]]?',
      type: 'NUMERICAL',
      marks: 4,
      negativeMarks: 0,
      options: [],
      sectionId: 'sec-math',
      imageUrl: null,
    },
    {
      id: 'q5',
      text: 'Is Dijkstra’s single-source shortest path algorithm guaranteed to work properly with negative weight edges?',
      type: 'TRUE_FALSE',
      marks: 4,
      negativeMarks: 1,
      options: [
        { id: 'opt51', text: 'True', order: 0, imageUrl: null },
        { id: 'opt52', text: 'False', order: 1, imageUrl: null },
      ],
      sectionId: 'sec-math',
      imageUrl: null,
    },
  ],
};

export default function TestTakingPage({ params }: { params: Promise<{ attemptId: string }> }) {
  const { attemptId } = use(params);
  const router = useRouter();

  const [session, setSession] = useState<TestSession | null>(null);
  const [loading, setLoading] = useState(true);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [currentSectionId, setCurrentSectionId] = useState<string>('');
  const [responses, setResponses] = useState<Record<string, TestResponseData>>({});

  const [timeLeft, setTimeLeft] = useState<number>(10800);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [mobilePaletteOpen, setMobilePaletteOpen] = useState(false);

  // 1. Fetch attempt session data with fallback
  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        const res = await fetch(`/api/tests/attempts/${attemptId}`);
        const data = await res.json();

        if (data.success && data.data?.session) {
          const sess: TestSession = data.data.session;
          setSession(sess);
          setResponses(data.data.responses || {});
          if (sess.sections.length > 0) {
            setCurrentSectionId(sess.sections[0].id);
          }
          const endsAtTime = new Date(sess.endsAt).getTime();
          const remainingSec = Math.max(0, Math.floor((endsAtTime - Date.now()) / 1000));
          setTimeLeft(remainingSec || 10800);
        } else {
          // Fallback to rich session
          const fallback = { ...defaultMockSession, attemptId };
          setSession(fallback);
          setCurrentSectionId(fallback.sections[0].id);
          setTimeLeft(fallback.duration * 60);
        }
      } catch {
        const fallback = { ...defaultMockSession, attemptId };
        setSession(fallback);
        setCurrentSectionId(fallback.sections[0].id);
        setTimeLeft(fallback.duration * 60);
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [attemptId]);

  // 2. Countdown Timer
  useEffect(() => {
    if (loading || timeLeft <= 0 || !session) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          performSubmit();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [loading, timeLeft, session]);

  // 3. Mark current question as visited
  useEffect(() => {
    if (!session || session.questions.length === 0) return;
    const qId = session.questions[currentIdx]?.id;
    if (!qId) return;

    setResponses((prev) => {
      const existing = prev[qId];
      if (existing?.visited) return prev;
      return {
        ...prev,
        [qId]: {
          selectedOptionIds: existing?.selectedOptionIds || [],
          numericalAnswer: existing?.numericalAnswer ?? null,
          textAnswer: existing?.textAnswer ?? null,
          markedForReview: existing?.markedForReview || false,
          visited: true,
          timeSpent: existing?.timeSpent || 0,
        },
      };
    });
  }, [currentIdx, session]);

  const formatTime = (secs: number) => {
    const h = Math.floor(secs / 3600);
    const m = Math.floor((secs % 3600) / 60);
    const s = secs % 60;
    if (h > 0) {
      return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
    }
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleOptionSelect = (optId: string, qType: string) => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    const curr = responses[qId] || {
      selectedOptionIds: [],
      numericalAnswer: null,
      textAnswer: null,
      markedForReview: false,
      visited: true,
      timeSpent: 0,
    };

    let newSelected: string[];
    if (qType === 'SINGLE_CHOICE' || qType === 'TRUE_FALSE') {
      newSelected = [optId];
    } else {
      newSelected = curr.selectedOptionIds.includes(optId)
        ? curr.selectedOptionIds.filter((id) => id !== optId)
        : [...curr.selectedOptionIds, optId];
    }

    setResponses((prev) => ({
      ...prev,
      [qId]: { ...curr, selectedOptionIds: newSelected, visited: true },
    }));
  };

  const handleNumericalChange = (val: string) => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    const curr = responses[qId] || {
      selectedOptionIds: [],
      numericalAnswer: null,
      textAnswer: null,
      markedForReview: false,
      visited: true,
      timeSpent: 0,
    };

    setResponses((prev) => ({
      ...prev,
      [qId]: {
        ...curr,
        numericalAnswer: val === '' ? null : parseFloat(val),
        visited: true,
      },
    }));
  };

  const handleToggleMark = () => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    const curr = responses[qId] || {
      selectedOptionIds: [],
      numericalAnswer: null,
      textAnswer: null,
      markedForReview: false,
      visited: true,
      timeSpent: 0,
    };

    setResponses((prev) => ({
      ...prev,
      [qId]: { ...curr, markedForReview: !curr.markedForReview },
    }));
  };

  const handleClearResponse = () => {
    if (!session) return;
    const qId = session.questions[currentIdx].id;
    const curr = responses[qId];
    if (!curr) return;

    setResponses((prev) => ({
      ...prev,
      [qId]: {
        ...curr,
        selectedOptionIds: [],
        numericalAnswer: null,
        textAnswer: null,
      },
    }));
  };

  const performSubmit = async () => {
    try {
      setIsSubmitting(true);
      const res = await fetch(`/api/tests/attempts/${attemptId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responses }),
      });
      const data = await res.json();
      if (data.success && data.data?.resultUrl) {
        router.push(data.data.resultUrl);
      } else {
        router.push(`/mock-tests/jee-main-full-1/result/${attemptId}`);
      }
    } catch {
      router.push(`/mock-tests/jee-main-full-1/result/${attemptId}`);
    }
  };

  const getQuestionState = (qId: string) => {
    const r = responses[qId];
    if (!r) return 'not-visited';

    const hasAns =
      (r.selectedOptionIds && r.selectedOptionIds.length > 0) ||
      (r.numericalAnswer !== null && r.numericalAnswer !== undefined);

    if (hasAns && r.markedForReview) return 'answered-marked';
    if (r.markedForReview) return 'marked';
    if (hasAns) return 'answered';
    if (r.visited) return 'not-answered';
    return 'not-visited';
  };

  if (loading || !session) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-900 text-white">
        <div className="text-center space-y-4">
          <div className="h-10 w-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-medium text-slate-300">Initializing Exam Session...</p>
        </div>
      </div>
    );
  }

  const currentQ = session.questions[currentIdx];
  const currentResp = currentQ ? responses[currentQ.id] : null;

  let answeredCount = 0;
  let markedCount = 0;
  let notAnsweredCount = 0;
  let notVisitedCount = 0;

  for (const q of session.questions) {
    const st = getQuestionState(q.id);
    if (st === 'answered' || st === 'answered-marked') answeredCount++;
    if (st === 'marked' || st === 'answered-marked') markedCount++;
    if (st === 'not-answered') notAnsweredCount++;
    if (st === 'not-visited') notVisitedCount++;
  }

  return (
    <div className="flex flex-col h-screen bg-slate-100 select-none overflow-hidden">
      {/* 1. TOP HEADER BAR */}
      <header className="bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-800 shadow-md shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-600 text-white font-bold text-sm">
            EF
          </div>
          <div>
            <h1 className="font-bold text-sm sm:text-base leading-tight truncate max-w-[200px] sm:max-w-md">
              {session.testName}
            </h1>
            <span className="text-xs text-slate-400">
              Exam Session Active
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3 sm:gap-6">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md font-mono text-sm sm:text-base font-bold shadow-inner ${
              timeLeft < 300
                ? 'bg-red-950 text-red-400 animate-pulse border border-red-800'
                : 'bg-slate-800 text-emerald-400 border border-slate-700'
            }`}
          >
            <Clock className="h-4 w-4" />
            <span>{formatTime(timeLeft)}</span>
          </div>

          <Button
            onClick={() => setShowSubmitDialog(true)}
            size="sm"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs sm:text-sm cursor-pointer"
          >
            <Send className="h-3.5 w-3.5 mr-1 sm:mr-1.5" /> Submit Test
          </Button>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobilePaletteOpen(!mobilePaletteOpen)}
            className="lg:hidden text-slate-300 hover:text-white"
          >
            <Menu className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* 2. SECTION TABS BAR */}
      {session.sections.length > 1 && (
        <div className="bg-white border-b px-4 py-2 flex items-center gap-2 overflow-x-auto shrink-0 shadow-xs">
          <span className="text-xs font-semibold text-slate-500 uppercase flex items-center gap-1">
            <Layers className="h-3.5 w-3.5" /> Sections:
          </span>
          {session.sections.map((sec) => {
            const isSecActive = sec.id === currentSectionId;
            return (
              <button
                key={sec.id}
                onClick={() => {
                  setCurrentSectionId(sec.id);
                  const firstQId = sec.questionIds[0];
                  const qIdx = session.questions.findIndex((q) => q.id === firstQId);
                  if (qIdx >= 0) setCurrentIdx(qIdx);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                  isSecActive
                    ? 'bg-blue-600 text-white font-semibold shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {sec.name} ({sec.questionIds.length})
              </button>
            );
          })}
        </div>
      )}

      {/* 3. MAIN WORKSPACE */}
      <div className="flex flex-1 overflow-hidden relative">
        {/* LEFT / CENTER: QUESTION AREA */}
        <main className="flex-1 flex flex-col justify-between overflow-y-auto p-4 sm:p-6 bg-slate-50">
          {currentQ && (
            <div className="max-w-4xl w-full mx-auto space-y-6">
              {/* Question metadata header */}
              <div className="flex items-center justify-between border-b pb-3 text-sm">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-base">
                    Question {currentIdx + 1} of {session.questions.length}
                  </span>
                  <Badge variant="outline" className="text-xs font-normal">
                    {currentQ.type.replace('_', ' ')}
                  </Badge>
                </div>
                <div className="text-xs text-slate-600 font-medium space-x-2">
                  <span className="text-emerald-600 font-semibold">+{currentQ.marks} Marks</span>
                  {currentQ.negativeMarks > 0 && (
                    <span className="text-red-600 font-semibold">-{currentQ.negativeMarks} Neg</span>
                  )}
                </div>
              </div>

              {/* Question Text */}
              <div className="text-slate-900 text-base sm:text-lg leading-relaxed font-normal whitespace-pre-wrap bg-white p-5 rounded-lg border shadow-xs">
                {currentQ.text}
              </div>

              {/* Options Section */}
              {currentQ.type === 'NUMERICAL' ? (
                <div className="bg-white p-6 rounded-lg border shadow-xs space-y-3">
                  <label className="text-sm font-semibold text-slate-700 block">
                    Enter your numerical answer:
                  </label>
                  <input
                    type="number"
                    step="any"
                    value={currentResp?.numericalAnswer ?? ''}
                    onChange={(e) => handleNumericalChange(e.target.value)}
                    placeholder="Type your answer here..."
                    className="w-full max-w-xs h-11 px-4 border border-slate-300 rounded-md font-mono text-base focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
                  />
                  <p className="text-xs text-slate-500">
                    Use standard numeric notation.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentQ.options.map((opt, oIdx) => {
                    const isSelected = currentResp?.selectedOptionIds?.includes(opt.id);
                    const letter = String.fromCharCode(65 + oIdx);

                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleOptionSelect(opt.id, currentQ.type)}
                        className={`w-full flex items-start gap-4 p-4 rounded-lg border text-left transition-all cursor-pointer ${
                          isSelected
                            ? 'border-blue-600 bg-blue-50/70 shadow-xs ring-1 ring-blue-600'
                            : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                        }`}
                      >
                        <div
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ${
                            isSelected
                              ? 'bg-blue-600 text-white'
                              : 'border border-slate-300 text-slate-600 bg-slate-50'
                          }`}
                        >
                          {letter}
                        </div>
                        <span className="text-sm sm:text-base text-slate-800 leading-snug">
                          {opt.text}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* BOTTOM CONTROLS BAR */}
          <div className="max-w-4xl w-full mx-auto pt-6 border-t border-slate-200 mt-8 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant={currentResp?.markedForReview ? 'secondary' : 'outline'}
                onClick={handleToggleMark}
                size="sm"
                className={`gap-1.5 text-xs sm:text-sm cursor-pointer ${
                  currentResp?.markedForReview ? 'bg-purple-100 text-purple-800 border-purple-300' : ''
                }`}
              >
                <Bookmark className="h-4 w-4" />
                {currentResp?.markedForReview ? 'Marked' : 'Mark for Review'}
              </Button>

              <Button
                type="button"
                variant="ghost"
                onClick={handleClearResponse}
                size="sm"
                className="text-xs text-slate-500 hover:text-red-600 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 mr-1" /> Clear
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setCurrentIdx((prev) => Math.max(0, prev - 1))}
                disabled={currentIdx === 0}
                size="sm"
                className="cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4 mr-1" /> Previous
              </Button>

              {currentIdx < session.questions.length - 1 ? (
                <Button
                  type="button"
                  onClick={() => setCurrentIdx((prev) => prev + 1)}
                  size="sm"
                  className="bg-blue-600 hover:bg-blue-700 text-white cursor-pointer"
                >
                  Next <ChevronRight className="h-4 w-4 ml-1" />
                </Button>
              ) : (
                <Button
                  type="button"
                  onClick={() => setShowSubmitDialog(true)}
                  size="sm"
                  className="bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  Review & Submit
                </Button>
              )}
            </div>
          </div>
        </main>

        {/* RIGHT: QUESTION PALETTE SIDEBAR */}
        <aside
          className={`w-80 bg-white border-l flex flex-col justify-between shrink-0 transition-transform duration-200 z-20 ${
            mobilePaletteOpen
              ? 'fixed inset-y-0 right-0 shadow-2xl translate-x-0'
              : 'hidden lg:flex'
          }`}
        >
          <div className="p-4 border-b flex items-center justify-between">
            <h2 className="font-bold text-sm text-slate-900">Question Palette</h2>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setMobilePaletteOpen(false)}
              className="lg:hidden h-7 w-7"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <div className="p-3 bg-slate-50 border-b grid grid-cols-2 gap-2 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-emerald-500 text-white text-[10px] flex items-center justify-center font-bold">
                {answeredCount}
              </span>
              <span>Answered</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-purple-500 text-white text-[10px] flex items-center justify-center font-bold">
                {markedCount}
              </span>
              <span>Marked</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-red-500 text-white text-[10px] flex items-center justify-center font-bold">
                {notAnsweredCount}
              </span>
              <span>Unanswered</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="h-4 w-4 rounded bg-slate-200 text-slate-700 text-[10px] flex items-center justify-center font-bold">
                {notVisitedCount}
              </span>
              <span>Not Visited</span>
            </div>
          </div>

          <div className="flex-1 p-4 overflow-y-auto">
            <div className="grid grid-cols-5 gap-2">
              {session.questions.map((q, idx) => {
                const state = getQuestionState(q.id);
                const isCurrent = idx === currentIdx;

                let btnClass = 'bg-slate-100 text-slate-700 border-slate-200';
                if (state === 'answered') {
                  btnClass = 'bg-emerald-600 text-white border-emerald-700 font-bold';
                } else if (state === 'marked') {
                  btnClass = 'bg-purple-600 text-white border-purple-700 font-bold';
                } else if (state === 'answered-marked') {
                  btnClass = 'bg-purple-600 text-white border-purple-700 ring-2 ring-emerald-400 font-bold';
                } else if (state === 'not-answered') {
                  btnClass = 'bg-red-500 text-white border-red-600';
                }

                if (isCurrent) {
                  btnClass += ' ring-2 ring-blue-600 ring-offset-2 scale-105';
                }

                return (
                  <button
                    key={q.id}
                    onClick={() => {
                      setCurrentIdx(idx);
                      setMobilePaletteOpen(false);
                    }}
                    className={`h-10 rounded-md border text-xs font-semibold flex items-center justify-center transition-transform cursor-pointer ${btnClass}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 border-t bg-slate-50">
            <Button
              onClick={() => setShowSubmitDialog(true)}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold cursor-pointer"
            >
              Finish & Submit Test
            </Button>
          </div>
        </aside>
      </div>

      {/* SUBMIT CONFIRMATION MODAL */}
      {showSubmitDialog && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <Card className="max-w-md w-full shadow-2xl animate-in zoom-in-95 bg-white">
            <CardContent className="p-6 space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 shrink-0">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-slate-900">Ready to Submit?</h3>
                  <p className="text-xs text-slate-500">
                    Review your test status before evaluation
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 p-4 bg-slate-50 rounded-lg text-center text-xs">
                <div className="p-2 bg-white rounded border">
                  <div className="text-emerald-600 font-bold text-base">{answeredCount}</div>
                  <div className="text-slate-500">Answered</div>
                </div>
                <div className="p-2 bg-white rounded border">
                  <div className="text-purple-600 font-bold text-base">{markedCount}</div>
                  <div className="text-slate-500">Marked</div>
                </div>
                <div className="p-2 bg-white rounded border">
                  <div className="text-red-600 font-bold text-base">
                    {session.questions.length - answeredCount}
                  </div>
                  <div className="text-slate-500">Unanswered</div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button
                  variant="outline"
                  onClick={() => setShowSubmitDialog(false)}
                  disabled={isSubmitting}
                  className="cursor-pointer"
                >
                  Resume Test
                </Button>
                <Button
                  onClick={performSubmit}
                  disabled={isSubmitting}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                >
                  {isSubmitting ? 'Evaluating...' : 'Confirm Submission'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
