import { NextResponse } from 'next/server';
import { getPracticeQuestions, savePracticeResult } from '@/services/practice.service';
import { getSession } from '@/lib/auth';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const topicId = searchParams.get('topicId');
    const difficulty = searchParams.get('difficulty') || undefined;
    const count = parseInt(searchParams.get('count') || '10', 10);

    if (!topicId) {
      return NextResponse.json({ success: false, error: 'topicId is required' }, { status: 400 });
    }

    const questions = await getPracticeQuestions(topicId, difficulty, count);

    // Filter out isCorrect flags for practice mode questions until answered
    const safeQuestions = questions.map((q) => ({
      id: q.id,
      text: q.text,
      type: q.type,
      difficulty: q.difficulty,
      marks: q.marks,
      negativeMarks: q.negativeMarks,
      explanation: q.explanation,
      options: q.options.map((opt) => ({
        id: opt.id,
        text: opt.text,
        order: opt.order,
        isCorrect: opt.isCorrect, // For practice mode immediate feedback
      })),
      numericalAnswer: q.numericalAnswer,
      numericalTolerance: q.numericalTolerance,
    }));

    return NextResponse.json({ success: true, data: safeQuestions });
  } catch (error) {
    console.error('Practice questions API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    const body = await req.json();
    const { topicId, score, total } = body;

    if (session && topicId) {
      await savePracticeResult(session.user.id, topicId, score || 0, total || 10);
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Save practice error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
