import { NextResponse } from 'next/server';
import { z } from 'zod';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

const updateSubjectSchema = z.object({
  name: z.string().min(2).optional(),
  description: z.string().optional(),
  examId: z.string().optional(),
  isActive: z.boolean().optional(),
});

export async function GET(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { id } = await props.params;

    const subject = await prisma.subject.findUnique({
      where: { id },
      include: {
        exam: true,
        topics: true,
      },
    });

    if (!subject) {
      return NextResponse.json({ success: false, error: 'Subject not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: subject });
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
    const result = updateSubjectSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0]?.message || 'Validation error' },
        { status: 400 }
      );
    }

    const subject = await prisma.subject.update({
      where: { id },
      data: result.data,
    });

    return NextResponse.json({ success: true, data: subject });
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

    await prisma.subject.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, message: 'Subject deleted' });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: error.statusCode || 500 }
    );
  }
}
