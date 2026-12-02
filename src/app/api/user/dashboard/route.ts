import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getDashboardStats, getScoreTrend, getTopicStrengths, getRecentActivity } from '@/services/analytics.service';
import { getWeakTopics, getPracticeTopics } from '@/services/practice.service';

export async function GET() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const userId = session.user.id;

    const [stats, scoreTrend, topicStrengths, recentActivity, weakTopics] = await Promise.all([
      getDashboardStats(userId),
      getScoreTrend(userId, 30),
      getTopicStrengths(userId),
      getRecentActivity(userId, 6),
      getWeakTopics(userId),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        stats,
        scoreTrend,
        topicStrengths,
        recentActivity,
        weakTopics,
      },
    });
  } catch (error) {
    console.error('Dashboard API error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
