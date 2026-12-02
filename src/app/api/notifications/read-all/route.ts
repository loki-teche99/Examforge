import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { markAllAsRead } from '@/services/notification.service';

export async function PUT() {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    await markAllAsRead(session.user.id);

    return NextResponse.json({ success: true, message: 'All notifications marked as read' });
  } catch (error) {
    console.error('Mark all notifications read error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
