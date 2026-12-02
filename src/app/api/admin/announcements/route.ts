import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET() {
  try {
    const announcements = await prisma.announcement.findMany({
      orderBy: [{ priority: 'desc' }, { createdAt: 'desc' }],
    });
    return NextResponse.json({ success: true, data: announcements });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const body = await req.json();
    const { title, content, isActive = true, priority = 0, expiresAt } = body;

    const announcement = await prisma.announcement.create({
      data: {
        title,
        content,
        isActive,
        priority: parseInt(priority, 10) || 0,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      },
    });

    return NextResponse.json({ success: true, data: announcement }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
