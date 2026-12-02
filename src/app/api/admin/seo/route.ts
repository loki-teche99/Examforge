import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET() {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const overrides = await prisma.seoOverride.findMany({
      orderBy: { updatedAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: overrides });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const body = await req.json();
    const { path, title, description, canonical, robots, ogImage } = body;

    const override = await prisma.seoOverride.upsert({
      where: { path },
      update: { title, description, canonical, robots, ogImage },
      create: { path, title, description, canonical, robots, ogImage },
    });

    return NextResponse.json({ success: true, data: override }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
