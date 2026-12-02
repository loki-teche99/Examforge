import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getAttemptSession } from '@/services/test.service';

export async function GET(
  req: Request,
  props: { params: Promise<{ attemptId: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { attemptId } = await props.params;
    const testSession = await getAttemptSession(attemptId, session.user.id);

    if (!testSession) {
      return NextResponse.json({ success: false, error: 'Test session not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      data: {
        session: testSession,
        responses: testSession.responses,
      },
    });
  } catch (error) {
    console.error('Get attempt error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
