import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

const updateExamSchema = z.object({
  name: z.string().min(2).optional(),
  slug: z.string().min(2).optional(),
  categoryId: z.string().optional(),
  description: z.string().optional(),
  shortDescription: z.string().optional(),
  conductingAuthority: z.string().optional(),
  eligibility: z.string().optional(),
  officialWebsite: z.string().optional(),
  isPublished: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
});

export async function GET(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { id } = await props.params;

    const exam = await prisma.exam.findUnique({
      where: { id },
      include: {
        category: true,
        subjects: true,
        mockTests: true,
      },
    });

    if (!exam) {
      return NextResponse.json({ success: false, error: 'Exam not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: exam });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: error.statusCode || 500 }
    );
  }
}

export async function PUT(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { id } = await props.params;

    const body = await req.json();
    const result = updateExamSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0]?.message || 'Validation error' },
        { status: 400 }
      );
    }

    const exam = await prisma.exam.update({
      where: { id },
      data: result.data,
    });

    return NextResponse.json({ success: true, data: exam });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: error.statusCode || 500 }
    );
  }
}

export async function DELETE(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['SUPER_ADMIN']);
    const { id } = await props.params;

    await prisma.exam.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Exam deleted' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: error.statusCode || 500 }
    );
  }
}
