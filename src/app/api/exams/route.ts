import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET() {
  try {
    const exams = await prisma.exam.findMany({
      where: { isPublished: true },
      select: {
        id: true,
        name: true,
        slug: true,
        category: true,
        description: true,
        shortDescription: true,
        logo: true,
        _count: {
          select: { subjects: true, mockTests: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    return NextResponse.json({ success: true, data: exams });
  } catch (error) {
    console.error('Fetch exams error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
