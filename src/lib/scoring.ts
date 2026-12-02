import { QUESTION_TYPES, SCORING_DEFAULTS } from './constants';

export interface ScoreConfig {
  marksPerCorrect: number;
  negativeMarks: number;
  partialMarking: boolean;
}

export interface QuestionResponse {
  questionId: string;
  type: string;
  answer: any;
  timeSpent?: number;
}

export interface QuestionData {
  id: string;
  type: string;
  correctAnswer: any;
  marks?: number;
  negativeMarks?: number;
  tolerance?: number; // For NUMERICAL
  subjectId?: string;
  topicId?: string;
}

export interface QuestionScoreResult {
  isCorrect: boolean;
  score: number;
  isAttempted: boolean;
}

export function scoreQuestion(
  question: QuestionData,
  response: QuestionResponse | undefined,
  config: ScoreConfig = SCORING_DEFAULTS
): QuestionScoreResult {
  if (!response || response.answer === undefined || response.answer === null || response.answer === '') {
    return { isCorrect: false, score: 0, isAttempted: false };
  }

  const marks = question.marks ?? config.marksPerCorrect;
  const negMarks = question.negativeMarks ?? config.negativeMarks;
  
  let isCorrect = false;
  let score = 0;

  switch (question.type) {
    case QUESTION_TYPES.SINGLE_CHOICE:
    case QUESTION_TYPES.TRUE_FALSE:
      isCorrect = response.answer === question.correctAnswer;
      score = isCorrect ? marks : -negMarks;
      break;

    case QUESTION_TYPES.MULTIPLE_CHOICE:
      const correctArr: string[] = Array.isArray(question.correctAnswer) ? question.correctAnswer : [];
      const respArr: string[] = Array.isArray(response.answer) ? response.answer : [];
      
      const allCorrect = correctArr.every(ans => respArr.includes(ans)) && correctArr.length === respArr.length;
      
      if (allCorrect) {
        isCorrect = true;
        score = marks;
      } else if (config.partialMarking && respArr.length > 0 && respArr.every(ans => correctArr.includes(ans))) {
        // Partial correct (some correct answers, no wrong answers)
        isCorrect = false;
        score = (marks / correctArr.length) * respArr.length;
      } else {
        isCorrect = false;
        score = -negMarks;
      }
      break;

    case QUESTION_TYPES.NUMERICAL:
      const ansNum = parseFloat(response.answer);
      const correctNum = parseFloat(question.correctAnswer);
      const tol = question.tolerance || 0;
      
      if (!isNaN(ansNum) && !isNaN(correctNum)) {
        isCorrect = Math.abs(ansNum - correctNum) <= tol;
        score = isCorrect ? marks : -negMarks;
      }
      break;

    case QUESTION_TYPES.MATCH_THE_FOLLOWING:
      // Simplified: exact match required or partial based on pairs
      const correctPairs: Record<string, string> = question.correctAnswer;
      const respPairs: Record<string, string> = response.answer;
      
      let correctCount = 0;
      const totalPairs = Object.keys(correctPairs).length;
      
      for (const key of Object.keys(respPairs)) {
        if (correctPairs[key] === respPairs[key]) {
          correctCount++;
        }
      }
      
      if (correctCount === totalPairs) {
        isCorrect = true;
        score = marks;
      } else if (config.partialMarking && correctCount > 0) {
        isCorrect = false;
        score = (marks / totalPairs) * correctCount;
      } else {
        isCorrect = false;
        score = -negMarks;
      }
      break;
      
    case QUESTION_TYPES.TRUE_FALSE:
      const correctBool = String(question.correctAnswer).toLowerCase().trim();
      const respBool = String(response.answer).toLowerCase().trim();
      isCorrect = correctBool === respBool;
      score = isCorrect ? marks : -negMarks;
      break;

    default:
      score = 0;
  }

  return { isCorrect, score, isAttempted: true };
}

export function scoreTest(
  questions: QuestionData[],
  responses: QuestionResponse[],
  config: ScoreConfig = SCORING_DEFAULTS
) {
  let score = 0;
  let maxScore = 0;
  let attempted = 0;
  let correct = 0;
  let incorrect = 0;
  let totalTime = 0;

  const subjectBreakdown: Record<string, { total: number; score: number; attempted: number }> = {};
  const topicBreakdown: Record<string, { total: number; score: number; attempted: number }> = {};

  questions.forEach((q) => {
    const marks = q.marks ?? config.marksPerCorrect;
    maxScore += marks;

    const resp = responses.find((r) => r.questionId === q.id);
    const result = scoreQuestion(q, resp, config);

    if (result.isAttempted) {
      attempted++;
      if (result.isCorrect) {
        correct++;
      } else if (result.score < marks) {
        incorrect++;
      }
      score += result.score;
      if (resp?.timeSpent) totalTime += resp.timeSpent;
    }

    if (q.subjectId) {
      if (!subjectBreakdown[q.subjectId]) {
        subjectBreakdown[q.subjectId] = { total: 0, score: 0, attempted: 0 };
      }
      subjectBreakdown[q.subjectId].total += marks;
      if (result.isAttempted) {
        subjectBreakdown[q.subjectId].attempted++;
        subjectBreakdown[q.subjectId].score += result.score;
      }
    }

    if (q.topicId) {
      if (!topicBreakdown[q.topicId]) {
        topicBreakdown[q.topicId] = { total: 0, score: 0, attempted: 0 };
      }
      topicBreakdown[q.topicId].total += marks;
      if (result.isAttempted) {
        topicBreakdown[q.topicId].attempted++;
        topicBreakdown[q.topicId].score += result.score;
      }
    }
  });

  return {
    score,
    maxScore,
    percentage: maxScore > 0 ? (score / maxScore) * 100 : 0,
    accuracy: attempted > 0 ? (correct / attempted) * 100 : 0,
    attempted,
    correct,
    incorrect,
    unanswered: questions.length - attempted,
    subjectBreakdown,
    topicBreakdown,
    timeAnalysis: {
      totalTimeSpent: totalTime,
      averageTimePerQuestion: attempted > 0 ? totalTime / attempted : 0,
    },
  };
}

export function calculatePercentile(score: number, allScores: number[]): number {
  if (allScores.length === 0) return 100;
  const below = allScores.filter((s) => s < score).length;
  return (below / allScores.length) * 100;
}

export function calculateRank(score: number, allScores: number[]): number {
  if (allScores.length === 0) return 1;
  const sorted = [...allScores].sort((a, b) => b - a);
  const index = sorted.findIndex((s) => s <= score);
  return index === -1 ? sorted.length + 1 : index + 1;
}
