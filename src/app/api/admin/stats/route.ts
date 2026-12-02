import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET() {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);

    const [
      totalUsers,
      totalExams,
      totalQuestions,
      totalMockTests,
      totalAttempts,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.exam.count(),
      prisma.question.count(),
      prisma.mockTest.count(),
      prisma.testAttempt.count(),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        totalUsers,
        totalExams,
        totalQuestions,
        totalMockTests,
        totalAttempts,
      },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: error.statusCode || 500 }
    );
  }
}
