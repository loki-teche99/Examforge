import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { startTestAttempt } from '@/services/test.service';

export async function POST(
  req: Request,
  props: { params: Promise<{ testId: string }> }
) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const { testId } = await props.params;
    const testSession = await startTestAttempt(session.user.id, testId);

    return NextResponse.json({ success: true, data: testSession }, { status: 201 });
  } catch (error: any) {
    console.error('Start test error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to start test' },
      { status: 400 }
    );
  }
}
