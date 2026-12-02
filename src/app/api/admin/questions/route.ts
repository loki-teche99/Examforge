import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { getQuestions, createQuestion } from '@/services/question.service';

export async function GET(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { searchParams } = new URL(req.url);
    const examId = searchParams.get('examId') || undefined;
    const subjectId = searchParams.get('subjectId') || undefined;
    const topicId = searchParams.get('topicId') || undefined;
    const difficulty = searchParams.get('difficulty') || undefined;
    const type = searchParams.get('type') || undefined;
    const status = searchParams.get('status') || undefined;
    const search = searchParams.get('search') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '20', 10);

    const questions = await getQuestions({
      examId,
      subjectId,
      topicId,
      difficulty,
      type,
      status,
      search,
      page,
      pageSize,
    });

    return NextResponse.json({ success: true, ...questions });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const body = await req.json();

    const question = await createQuestion(body);

    return NextResponse.json({ success: true, data: question }, { status: 201 });
  } catch (error: any) {
    console.error('Create question error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
