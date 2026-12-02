import { NextResponse } from 'next/server';
import { requireRole } from '@/lib/auth';
import prisma from '@/lib/db';
import { z } from 'zod';

const updateUserSchema = z.object({
  role: z.enum(['USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']).optional(),
  isActive: z.boolean().optional(),
  displayName: z.string().optional(),
});

export async function GET(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['ADMIN', 'SUPER_ADMIN']);
    const { id } = await props.params;

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        avatarUrl: true,
        bio: true,
        level: true,
        xp: true,
        currentStreak: true,
        longestStreak: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
        testAttempts: {
          take: 5,
          orderBy: { createdAt: 'desc' },
          include: { test: { select: { name: true } } },
        },
      },
    });

    if (!user) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: user });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}

export async function PUT(
  req: Request,
  props: { params: Promise<{ id: string }> }
) {
  try {
    await requireRole(['SUPER_ADMIN']);
    const { id } = await props.params;
    const body = await req.json();
    const result = updateUserSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json({ success: false, error: result.error.issues[0]?.message || 'Validation error' }, { status: 400 });
    }

    const updated = await prisma.user.update({
      where: { id },
      data: result.data,
      select: {
        id: true,
        email: true,
        displayName: true,
        role: true,
        isActive: true,
      },
    });

    return NextResponse.json({ success: true, data: updated });
  } catch (error: any) {
    return NextResponse.json({ success: false, error: error.message }, { status: error.statusCode || 500 });
  }
}
