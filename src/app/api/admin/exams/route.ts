import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';
import { slugify } from '@/lib/utils';

const examSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().optional(),
  categoryId: z.string().optional(),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  conductingAuthority: z.string().optional(),
  eligibility: z.string().optional(),
  officialWebsite: z.string().optional(),
  isPublished: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
});

export async function GET() {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);

    const exams = await prisma.exam.findMany({
      include: {
        category: true,
        _count: {
          select: { subjects: true, mockTests: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: exams });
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
    const result = examSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0]?.message || 'Validation error' },
        { status: 400 }
      );
    }

    const { name, categoryId, ...rest } = result.data;
    const slug = result.data.slug || slugify(name);

    const existing = await prisma.exam.findUnique({ where: { slug } });
    if (existing) {
      return NextResponse.json({ success: false, error: 'Exam slug already exists' }, { status: 400 });
    }

    // If no categoryId provided, find or create General category
    let finalCatId = categoryId;
    if (!finalCatId) {
      const generalCat = await prisma.examCategory.upsert({
        where: { slug: 'competitive-exams' },
        update: {},
        create: {
          name: 'Competitive Exams',
          slug: 'competitive-exams',
          description: 'Standard competitive and entrance examinations',
        },
      });
      finalCatId = generalCat.id;
    }

    const exam = await prisma.exam.create({
      data: {
        name,
        slug,
        categoryId: finalCatId,
        ...rest,
      },
    });

    return NextResponse.json({ success: true, data: exam }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: error.statusCode || 500 }
    );
  }
}
