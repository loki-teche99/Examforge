import { NextResponse } from 'next/server';
import { getTodayChallenge } from '@/services/daily-challenge.service';
import { getSession } from '@/lib/auth';

export async function GET() {
  try {
    const session = await getSession();
    const challenge = await getTodayChallenge(session?.user?.id);

    return NextResponse.json({ success: true, data: challenge });
  } catch (error) {
    console.error('Daily challenge error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
