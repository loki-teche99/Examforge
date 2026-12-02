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

    const paper = await prisma.previousPaper.findUnique({
      where: { id },
      include: { exam: true },
    });

    if (!paper) {
      return NextResponse.json({ success: false, error: 'Paper not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: paper });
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

    const paper = await prisma.previousPaper.update({
      where: { id },
      data: body,
    });

    return NextResponse.json({ success: true, data: paper });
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

    await prisma.previousPaper.delete({ where: { id } });
    return NextResponse.json({ success: true, message: 'Paper deleted' });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
