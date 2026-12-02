import { NextResponse } from 'next/server';
import { getLeaderboard } from '@/services/leaderboard.service';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const period = searchParams.get('period') || 'ALL_TIME';
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '20', 10);

    const leaderboard = await getLeaderboard(period, page, pageSize);

    return NextResponse.json({ success: true, ...leaderboard });
  } catch (error) {
    console.error('Leaderboard error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
