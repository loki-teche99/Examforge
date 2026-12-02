import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';
import { slugify } from '@/lib/utils';

export async function GET(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { searchParams } = new URL(req.url);
    const examId = searchParams.get('examId') || undefined;

    const tests = await prisma.mockTest.findMany({
      where: examId ? { examId } : undefined,
      include: {
        exam: { select: { name: true, slug: true } },
        _count: { select: { sections: true, attempts: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: tests });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const body = await req.json();
    const {
      name,
      examId,
      description,
      instructions,
      duration,
      totalMarks,
      totalQuestions,
      passingMarks,
      defaultMarks,
      defaultNegativeMarks,
      attemptLimit,
      cooldownMinutes,
      randomizeQuestions,
      randomizeOptions,
      isFree,
      isPublished,
      sections,
    } = body;

    const slug = body.slug || slugify(name);

    const test = await prisma.mockTest.create({
      data: {
        name,
        slug,
        examId,
        description,
        instructions,
        duration: parseInt(duration, 10),
        totalMarks: parseFloat(totalMarks),
        totalQuestions: parseInt(totalQuestions, 10),
        passingMarks: passingMarks ? parseFloat(passingMarks) : null,
        defaultMarks: defaultMarks ? parseFloat(defaultMarks) : 1,
        defaultNegativeMarks: defaultNegativeMarks ? parseFloat(defaultNegativeMarks) : 0,
        attemptLimit: attemptLimit ? parseInt(attemptLimit, 10) : null,
        cooldownMinutes: cooldownMinutes ? parseInt(cooldownMinutes, 10) : 0,
        randomizeQuestions: !!randomizeQuestions,
        randomizeOptions: !!randomizeOptions,
        isFree: isFree ?? true,
        isPublished: !!isPublished,
        sections: sections
          ? {
              create: sections.map((s: any, idx: number) => ({
                name: s.name,
                subjectId: s.subjectId || null,
                order: idx + 1,
                questionsCount: s.questionIds?.length || 0,
                questions: s.questionIds
                  ? {
                      create: s.questionIds.map((qId: string, qIdx: number) => ({
                        questionId: qId,
                        order: qIdx + 1,
                      })),
                    }
                  : undefined,
              })),
            }
          : undefined,
      },
      include: {
        sections: {
          include: { questions: true },
        },
      },
    });

    return NextResponse.json({ success: true, data: test }, { status: 201 });
  } catch (error: any) {
    console.error('Create mock test error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
