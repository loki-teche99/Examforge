import { NextResponse } from 'next/server';
import prisma from '@/lib/db';

export async function GET(
  req: Request,
  props: { params: Promise<{ slug: string }> }
) {
  try {
    const { slug } = await props.params;
    const exam = await prisma.exam.findUnique({
      where: { slug, isPublished: true },
      select: { id: true },
    });

    if (!exam) {
      return NextResponse.json({ success: false, error: 'Exam not found' }, { status: 404 });
    }

    const subjects = await prisma.subject.findMany({
      where: { examId: exam.id, isActive: true },
      include: {
        topics: {
          where: { isActive: true },
          select: { id: true, name: true, slug: true },
        },
      },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ success: true, data: subjects });
  } catch (error) {
    console.error('Get exam subjects error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
