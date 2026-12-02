import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';
import { slugify } from '@/lib/utils';

export async function GET(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { searchParams } = new URL(req.url);
    const examId = searchParams.get('examId') || undefined;

    const papers = await prisma.previousPaper.findMany({
      where: examId ? { examId } : undefined,
      include: {
        exam: { select: { name: true, slug: true } },
      },
      orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
    });

    return NextResponse.json({ success: true, data: papers });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}

export async function POST(req: Request) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const body = await req.json();
    const {
      title,
      examId,
      year,
      session,
      subjectSlug,
      description,
      sourceAttribution,
      contentLicense,
      pdfUrl,
      isOnlinePractice,
      isPublished,
    } = body;

    const slug = body.slug || slugify(`${title}-${year}-${session || ''}`);

    const paper = await prisma.previousPaper.create({
      data: {
        title,
        slug,
        examId,
        year: parseInt(year, 10),
        session: session || null,
        subjectSlug: subjectSlug || null,
        description: description || null,
        sourceAttribution: sourceAttribution || null,
        contentLicense: contentLicense || 'PUBLIC_DOMAIN',
        pdfUrl: pdfUrl || null,
        isOnlinePractice: !!isOnlinePractice,
        isPublished: isPublished ?? true,
      },
    });

    return NextResponse.json({ success: true, data: paper }, { status: 201 });
  } catch (error: any) {
    console.error('Create paper error:', error);
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
