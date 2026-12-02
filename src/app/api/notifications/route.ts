import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getUserNotifications, getUnreadCount } from '@/services/notification.service';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get('page') || '1', 10);

    const [notifications, unreadCount] = await Promise.all([
      getUserNotifications(session.user.id, page),
      getUnreadCount(session.user.id),
    ]);

    return NextResponse.json({
      success: true,
      data: notifications,
      unreadCount,
    });
  } catch (error) {
    console.error('Notifications error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
