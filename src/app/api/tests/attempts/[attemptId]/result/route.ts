import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getAttemptResult } from '@/services/test.service';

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
    const result = await getAttemptResult(attemptId, session.user.id);

    if (!result) {
      return NextResponse.json({ success: false, error: 'Result not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error('Get result error:', error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
