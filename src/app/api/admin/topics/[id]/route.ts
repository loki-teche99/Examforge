import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { id } = await props.params;

    const topic = await prisma.topic.findUnique({
      where: { id },
      include: {
        subject: {
          include: { exam: true },
        },
        subTopics: true,
      },
    });

    if (!topic) {
      return NextResponse.json({ success: false, error: 'Topic not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: topic });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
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

    const topic = await prisma.topic.update({
      where: { id },
      data: body,
    });

    return NextResponse.json({ success: true, data: topic });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}

export async function DELETE(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { id } = await props.params;

    await prisma.topic.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Topic deleted' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
