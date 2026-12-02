import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/db';
import { z } from 'zod';

const reportSchema = z.object({
  questionId: z.string().min(1, 'questionId is required'),
  reason: z.enum([
    'INCORRECT_ANSWER',
    'WRONG_EXPLANATION',
    'TYPO',
    'BROKEN_IMAGE',
    'AMBIGUOUS_QUESTION',
    'DUPLICATE',
    'OTHER',
  ]),
  description: z.string().optional(),
});

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const result = reportSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0]?.message || 'Validation error' },
        { status: 400 }
      );
    }

    const { questionId, reason, description } = result.data;

    const report = await prisma.questionReport.create({
      data: {
        userId: session.user.id,
        questionId,
        reason,
        description,
        status: 'PENDING',
      },
    });

    return NextResponse.json(
      { success: true, message: 'Report submitted successfully. Thank you!', data: report },
      { status: 201 }
    );
  } catch (error) {
    console.error('Report question error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
