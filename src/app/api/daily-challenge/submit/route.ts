import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { submitDailyChallengeAttempt } from '@/services/daily-challenge.service';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { challengeId, responses } = body;

    if (!challengeId) {
      return NextResponse.json({ success: false, error: 'challengeId is required' }, { status: 400 });
    }

    const result = await submitDailyChallengeAttempt(session.user.id, challengeId, responses || {});

    return NextResponse.json({ success: true, data: result });
  } catch (error: any) {
    console.error('Submit challenge error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to submit challenge' },
      { status: 400 }
    );
  }
}
