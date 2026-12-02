import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';

export async function GET() {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const redirects = await prisma.redirect.findMany({
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json({ success: true, data: redirects });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const body = await req.json();
    const { fromPath, toPath, isPermanent = true } = body;

    const redirect = await prisma.redirect.create({
      data: { fromPath, toPath, isPermanent },
    });

    return NextResponse.json({ success: true, data: redirect }, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
