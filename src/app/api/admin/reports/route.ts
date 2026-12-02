import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { searchParams } = new URL(req.url);
    const status = (searchParams.get('status') as any) || undefined;

    const reports = await prisma.questionReport.findMany({
      where: status ? { status } : undefined,
      include: {
        user: { select: { displayName: true, email: true } },
        question: { select: { id: true, text: true, difficulty: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return NextResponse.json({ success: true, data: reports });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
