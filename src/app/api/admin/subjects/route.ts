import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';
import { slugify } from '@/lib/utils';

const subjectSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  description: z.string().optional(),
  examId: z.string().min(1, 'Exam ID is required'),
  isActive: z.boolean().default(true),
  slug: z.string().optional(),
});

export async function GET() {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);

    const subjects = await prisma.subject.findMany({
      include: {
        exam: { select: { name: true, slug: true } },
        _count: { select: { topics: true } },
      },
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ success: true, data: subjects });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: error.statusCode || 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);

    const body = await req.json();
    const result = subjectSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0]?.message || 'Validation error' },
        { status: 400 }
      );
    }

    const { name, examId, description, isActive } = result.data;
    const slug = result.data.slug || slugify(name);

    const subject = await prisma.subject.create({
      data: {
        name,
        slug,
        examId,
        description,
        isActive,
      },
    });

    return NextResponse.json({ success: true, data: subject }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: error.statusCode || 500 }
    );
  }
}
