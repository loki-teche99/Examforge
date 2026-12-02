'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { TestSession, TestResponseData, QuestionState } from '@/types';

interface UseTestSessionOptions {
  attemptId: string;
  autoSaveInterval?: number; // milliseconds
  onAutoSave?: () => void;
  onError?: (error: string) => void;
}

interface UseTestSessionReturn {
  session: TestSession | null;
  currentQuestionIndex: number;
  currentSectionIndex: number;
  responses: Record<string, TestResponseData>;
  isLoading: boolean;
  isSaving: boolean;
  error: string | null;

  // Navigation
  goToQuestion: (index: number) => void;
  nextQuestion: () => void;
  previousQuestion: () => void;
  goToSection: (index: number) => void;

  // Response management
  setResponse: (questionId: string, data: Partial<TestResponseData>) => void;
  markForReview: (questionId: string) => void;
  clearResponse: (questionId: string) => void;

  // Question states
  getQuestionState: (questionId: string) => QuestionState;
  getQuestionStates: () => Record<string, QuestionState>;

  // Stats
  answeredCount: number;
  markedCount: number;
  visitedCount: number;
  unansweredCount: number;

  // Submit
  submitTest: () => Promise<void>;
  isSubmitting: boolean;

  // Auto-save
  saveResponses: () => Promise<void>;
  lastSavedAt: Date | null;
  hasUnsavedChanges: boolean;
}

export function useTestSession({
  attemptId,
  autoSaveInterval = 30000,
  onAutoSave,
  onError,
}: UseTestSessionOptions): UseTestSessionReturn {
  const [session, setSession] = useState<TestSession | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [responses, setResponses] = useState<Record<string, TestResponseData>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<Date | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const responsesRef = useRef(responses);
  responsesRef.current = responses;

  // Load session data
  useEffect(() => {
    async function loadSession() {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/tests/attempts/${attemptId}`);
        if (!res.ok) {
          throw new Error('Failed to load test session');
        }
        const data = await res.json();
        if (data.success) {
          setSession(data.data.session);
          setResponses(data.data.responses || {});
        } else {
          throw new Error(data.error || 'Failed to load test session');
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Failed to load test';
        setError(message);
        onError?.(message);
      } finally {
        setIsLoading(false);
      }
    }

    loadSession();
  }, [attemptId, onError]);

  // Mark current question as visited
  useEffect(() => {
    if (!session) return;
    const questionId = session.questions[currentQuestionIndex]?.id;
    if (!questionId) return;

    setResponses((prev) => {
      const existing = prev[questionId];
      if (existing?.visited) return prev;
      return {
        ...prev,
        [questionId]: {
          selectedOptionIds: existing?.selectedOptionIds || [],
          numericalAnswer: existing?.numericalAnswer ?? null,
          textAnswer: existing?.textAnswer ?? null,
          markedForReview: existing?.markedForReview || false,
          timeSpent: existing?.timeSpent || 0,
          visited: true,
        },
      };
    });
    setHasUnsavedChanges(true);
  }, [currentQuestionIndex, session]);

  // Track time spent on current question
  useEffect(() => {
    if (!session) return;
    const questionId = session.questions[currentQuestionIndex]?.id;
    if (!questionId) return;

    const interval = setInterval(() => {
      setResponses((prev) => {
        const existing = prev[questionId];
        return {
          ...prev,
          [questionId]: {
            selectedOptionIds: existing?.selectedOptionIds || [],
            numericalAnswer: existing?.numericalAnswer ?? null,
            textAnswer: existing?.textAnswer ?? null,
            markedForReview: existing?.markedForReview || false,
            visited: true,
            timeSpent: (existing?.timeSpent || 0) + 1,
          },
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [currentQuestionIndex, session]);

  // Auto-save
  useEffect(() => {
    if (!session || !hasUnsavedChanges) return;

    const interval = setInterval(async () => {
      await saveResponses();
      onAutoSave?.();
    }, autoSaveInterval);

    return () => clearInterval(interval);
  }, [session, hasUnsavedChanges, autoSaveInterval, onAutoSave]);

  // Save responses to server
  const saveResponses = useCallback(async () => {
    if (isSaving || !session) return;

    try {
      setIsSaving(true);
      const res = await fetch(`/api/tests/attempts/${attemptId}/respond`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responses: responsesRef.current }),
      });

      if (res.ok) {
        setLastSavedAt(new Date());
        setHasUnsavedChanges(false);
      }
    } catch {
      // Silent fail for auto-save, will retry
    } finally {
      setIsSaving(false);
    }
  }, [attemptId, isSaving, session]);

  // Navigation
  const goToQuestion = useCallback(
    (index: number) => {
      if (!session) return;
      if (index >= 0 && index < session.questions.length) {
        setCurrentQuestionIndex(index);
        const questionId = session.questions[index].id;
        const sectionIdx = session.sections.findIndex((s) => s.questionIds.includes(questionId));
        if (sectionIdx >= 0) {
          setCurrentSectionIndex(sectionIdx);
        }
      }
    },
    [session]
  );

  const nextQuestion = useCallback(() => {
    goToQuestion(currentQuestionIndex + 1);
  }, [currentQuestionIndex, goToQuestion]);

  const previousQuestion = useCallback(() => {
    goToQuestion(currentQuestionIndex - 1);
  }, [currentQuestionIndex, goToQuestion]);

  const goToSection = useCallback(
    (index: number) => {
      if (!session || index < 0 || index >= session.sections.length) return;
      setCurrentSectionIndex(index);
      const firstQuestionId = session.sections[index].questionIds[0];
      const questionIdx = session.questions.findIndex((q) => q.id === firstQuestionId);
      if (questionIdx >= 0) {
        setCurrentQuestionIndex(questionIdx);
      }
    },
    [session]
  );

  // Response management
  const setResponse = useCallback((questionId: string, data: Partial<TestResponseData>) => {
    setResponses((prev) => {
      const existing = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          selectedOptionIds: existing?.selectedOptionIds || [],
          numericalAnswer: existing?.numericalAnswer ?? null,
          textAnswer: existing?.textAnswer ?? null,
          markedForReview: existing?.markedForReview || false,
          visited: true,
          timeSpent: existing?.timeSpent || 0,
          ...data,
        },
      };
    });
    setHasUnsavedChanges(true);
  }, []);

  const markForReview = useCallback((questionId: string) => {
    setResponses((prev) => {
      const existing = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          selectedOptionIds: existing?.selectedOptionIds || [],
          numericalAnswer: existing?.numericalAnswer ?? null,
          textAnswer: existing?.textAnswer ?? null,
          visited: true,
          timeSpent: existing?.timeSpent || 0,
          markedForReview: !existing?.markedForReview,
        },
      };
    });
    setHasUnsavedChanges(true);
  }, []);

  const clearResponse = useCallback((questionId: string) => {
    setResponses((prev) => {
      const existing = prev[questionId];
      return {
        ...prev,
        [questionId]: {
          selectedOptionIds: [],
          numericalAnswer: null,
          textAnswer: null,
          markedForReview: existing?.markedForReview || false,
          visited: true,
          timeSpent: existing?.timeSpent || 0,
        },
      };
    });
    setHasUnsavedChanges(true);
  }, []);

  // Question state
  const getQuestionState = useCallback(
    (questionId: string): QuestionState => {
      const response = responses[questionId];
      if (!response) return 'not-visited';

      const hasAnswer =
        (response.selectedOptionIds && response.selectedOptionIds.length > 0) ||
        (response.numericalAnswer !== null && response.numericalAnswer !== undefined) ||
        (response.textAnswer !== null && response.textAnswer !== '');

      if (hasAnswer && response.markedForReview) return 'answered-marked';
      if (response.markedForReview) return 'marked';
      if (hasAnswer) return 'answered';
      if (response.visited) return 'visited';
      return 'not-visited';
    },
    [responses]
  );

  const getQuestionStates = useCallback(() => {
    if (!session) return {};
    const states: Record<string, QuestionState> = {};
    for (const q of session.questions) {
      states[q.id] = getQuestionState(q.id);
    }
    return states;
  }, [session, getQuestionState]);

  // Stats
  const stats = (() => {
    if (!session) return { answered: 0, marked: 0, visited: 0, unanswered: 0 };

    let answered = 0;
    let marked = 0;
    let visited = 0;

    for (const q of session.questions) {
      const state = getQuestionState(q.id);
      if (state === 'answered' || state === 'answered-marked') answered++;
      if (state === 'marked' || state === 'answered-marked') marked++;
      if (state !== 'not-visited') visited++;
    }

    return {
      answered,
      marked,
      visited,
      unanswered: session.questions.length - answered,
    };
  })();

  // Submit test
  const submitTest = useCallback(async () => {
    if (!session || isSubmitting) return;

    try {
      setIsSubmitting(true);
      await saveResponses();

      const res = await fetch(`/api/tests/attempts/${attemptId}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ responses: responsesRef.current }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || 'Failed to submit test');
      }

      const data = await res.json();
      if (data.success && data.data?.resultUrl) {
        window.location.href = data.data.resultUrl;
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to submit test';
      setError(message);
      onError?.(message);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  }, [attemptId, session, isSubmitting, saveResponses, onError]);

  return {
    session,
    currentQuestionIndex,
    currentSectionIndex,
    responses,
    isLoading,
    isSaving,
    error,
    goToQuestion,
    nextQuestion,
    previousQuestion,
    goToSection,
    setResponse,
    markForReview,
    clearResponse,
    getQuestionState,
    getQuestionStates,
    answeredCount: stats.answered,
    markedCount: stats.marked,
    visitedCount: stats.visited,
    unansweredCount: stats.unanswered,
    submitTest,
    isSubmitting,
    saveResponses,
    lastSavedAt,
    hasUnsavedChanges,
  };
}
