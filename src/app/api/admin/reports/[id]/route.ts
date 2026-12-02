import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function PUT(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { id } = await props.params;
    const body = await req.json();
    const { status, adminNotes } = body;

    const report = await prisma.questionReport.update({
      where: { id },
      data: {
        status,
        adminNotes,
        resolvedBy: session.user.displayName,
        resolvedAt: new Date(),
      },
    });

    return NextResponse.json({ success: true, data: report });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
