import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUserAchievements, checkAndGrantAchievements } from '@/services/achievement.service';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    // Check for any newly earned achievements first
    await checkAndGrantAchievements(session.user.id).catch(console.error);

    const achievements = await getUserAchievements(session.user.id);

    return NextResponse.json({ success: true, data: achievements });
  } catch (error) {
    console.error('Achievements API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
