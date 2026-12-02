import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';
import { slugify } from '@/lib/utils';
import { z } from 'zod';

const topicSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  subjectId: z.string().min(1, 'Subject is required'),
  slug: z.string().optional(),
  description: z.string().optional(),
  conceptContent: z.string().optional(),
  order: z.number().optional().default(0),
  isActive: z.boolean().optional().default(true),
});

export async function GET(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { searchParams } = new URL(req.url);
    const subjectId = searchParams.get('subjectId');

    const topics = await prisma.topic.findMany({
      where: subjectId ? { subjectId } : undefined,
      include: {
        subject: {
          include: {
            exam: { select: { name: true, slug: true } },
          },
        },
        _count: {
          select: { questions: true, subTopics: true },
        },
      },
      orderBy: [{ subject: { name: 'asc' } }, { order: 'asc' }],
    });

    return NextResponse.json({ success: true, data: topics });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const body = await req.json();
    const result = topicSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error.issues[0]?.message || 'Validation error' }, { status: 400 });
    }

    const { name, subjectId, description, conceptContent, order, isActive } = result.data;
    const slug = result.data.slug || slugify(name);

    const topic = await prisma.topic.create({
      data: {
        name,
        slug,
        subjectId,
        description,
        conceptContent,
        order,
        isActive,
      },
    });

    return NextResponse.json({ success: true, data: topic }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
