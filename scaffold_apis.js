const fs = require('fs');
const path = require('path');

const routes = [
  { path: 'src/app/api/auth/login/route.ts', type: 'login' },
  { path: 'src/app/api/auth/logout/route.ts', type: 'logout' },
  { path: 'src/app/api/auth/forgot-password/route.ts', type: 'forgot-password' },
  { path: 'src/app/api/auth/reset-password/route.ts', type: 'reset-password' },
  { path: 'src/app/api/auth/verify-email/route.ts', type: 'verify-email' },
  { path: 'src/app/api/auth/me/route.ts', type: 'me' },
  { path: 'src/app/api/auth/change-password/route.ts', type: 'change-password' },
  
  { path: 'src/app/api/exams/route.ts', type: 'public-get' },
  { path: 'src/app/api/exams/[slug]/route.ts', type: 'public-get' },
  { path: 'src/app/api/exams/[slug]/subjects/route.ts', type: 'public-get' },
  
  { path: 'src/app/api/tests/route.ts', type: 'public-get' },
  { path: 'src/app/api/tests/[testId]/start/route.ts', type: 'auth-post' },
  { path: 'src/app/api/tests/attempts/[attemptId]/route.ts', type: 'auth-get' },
  { path: 'src/app/api/tests/attempts/[attemptId]/respond/route.ts', type: 'auth-put' },
  { path: 'src/app/api/tests/attempts/[attemptId]/submit/route.ts', type: 'auth-post' },
  { path: 'src/app/api/tests/attempts/[attemptId]/result/route.ts', type: 'auth-get' },
  
  { path: 'src/app/api/admin/exams/route.ts', type: 'admin-get-post' },
  { path: 'src/app/api/admin/exams/[id]/route.ts', type: 'admin-get-put-delete' },
];

const authGetBoilerplate = `import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: Request, { params }: { params: { attemptId?: string, slug?: string, id?: string } }) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    
    return NextResponse.json({ success: true, data: {} });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
`;

const publicGetBoilerplate = `import { NextResponse } from 'next/server';
import prisma from '@/lib/prisma';

export async function GET(req: Request, { params }: { params: { slug?: string } }) {
  try {
    return NextResponse.json({ success: true, data: [] });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
`;

const adminGetPostBoilerplate = `import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import prisma from '@/lib/prisma';

export async function GET(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    
    return NextResponse.json({ success: true, data: [] });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session || (session.user.role !== 'ADMIN' && session.user.role !== 'SUPER_ADMIN')) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 403 });
    }
    
    return NextResponse.json({ success: true, data: {} }, { status: 201 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Internal server error' }, { status: 500 });
  }
}
`;

routes.forEach(route => {
  const fullPath = path.join('c:/Users/lokes/Documents/Examprep24/examforge', route.path);
  const dir = path.dirname(fullPath);
  
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  
  let content = '';
  if (route.type === 'public-get') content = publicGetBoilerplate;
  else if (route.type === 'auth-get') content = authGetBoilerplate;
  else if (route.type === 'admin-get-post') content = adminGetPostBoilerplate;
  else content = publicGetBoilerplate; // default
  
  fs.writeFileSync(fullPath, content);
  console.log('Created', route.path);
});
