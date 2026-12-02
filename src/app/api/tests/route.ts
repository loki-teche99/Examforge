import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const examId = searchParams.get('examId');
    
    const where = {
      isPublished: true,
      ...(examId ? { examId } : {})
    };

    const tests = await prisma.mockTest.findMany({
      where,
      include: {
        exam: { select: { name: true, slug: true } },
        _count: { select: { sections: true, attempts: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    return NextResponse.json({ success: true, data: tests });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
