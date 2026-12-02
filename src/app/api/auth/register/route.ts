import { NextResponse } from 'next/server';
import { z } from 'zod';
import prisma from '@/lib/db';
import { hashPassword, validatePasswordStrength } from '@/lib/password';
import { createSession } from '@/lib/auth';

const registerSchema = z.object({
  displayName: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const result = registerSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error.issues[0]?.message || 'Validation error' },
        { status: 400 }
      );
    }

    const { displayName, email, password } = result.data;

    const strength = validatePasswordStrength(password);
    if (!strength.isValid) {
      return NextResponse.json(
        { success: false, error: strength.errors[0] },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: 'An account with this email already exists' },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        email: email.toLowerCase(),
        displayName,
        passwordHash,
        role: 'USER',
        isVerified: true,
        isActive: true,
      },
    });

    await createSession(user.id, req);

    const { passwordHash: _, verifyToken: __, resetToken: ___, ...userWithoutSecrets } = user;
    return NextResponse.json({ success: true, data: userWithoutSecrets }, { status: 201 });
  } catch (error) {
    console.error('Register error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create account' },
      { status: 500 }
    );
  }
}
