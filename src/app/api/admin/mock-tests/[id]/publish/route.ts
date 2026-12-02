import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function POST(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { id } = await props.params;

    const test = await prisma.mockTest.findUnique({ where: { id } });
    if (!test) {
      return NextResponse.json({ success: false, error: 'Test not found' }, { status: 404 });
    }

    const updated = await prisma.mockTest.update({
      where: { id },
      data: { isPublished: !test.isPublished },
    });

    return NextResponse.json({
      success: true,
      data: updated,
      message: updated.isPublished ? 'Test published' : 'Test unpublished',
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
