import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import { importQuestions } from '@/services/question.service';

export async function POST(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const body = await req.json();
    const { questions } = body;

    if (!Array.isArray(questions) || questions.length === 0) {
      return NextResponse.json({ success: false, error: 'Questions array is required' }, { status: 400 });
    }

    const result = await importQuestions(questions);

    return NextResponse.json({
      success: true,
      data: result,
      message: `Import completed: ${result.imported} imported, ${result.errors} errors.`,
    });
  } catch (error: any) {
    console.error('Import error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
