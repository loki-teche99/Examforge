import { NextResponse } from 'next/server';
import { getSession } from '@/lib/auth';
import { getStorageService, validateFileUpload, generateSafeFilename } from '@/lib/storage';

export async function POST(req: Request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get('file') as File | null;

    if (!file) {
      return NextResponse.json({ success: false, error: 'No file provided' }, { status: 400 });
    }

    const validation = validateFileUpload(file);
    if (!validation.isValid) {
      return NextResponse.json({ success: false, error: validation.error }, { status: 400 });
    }

    const storage = getStorageService();
    const safeFilename = generateSafeFilename(file.name);
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    const url = await storage.uploadFile(buffer, safeFilename, file.type);

    return NextResponse.json({
      success: true,
      data: {
        url,
        filename: safeFilename,
        size: file.size,
        type: file.type,
      },
    });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ success: false, error: 'Failed to upload file' }, { status: 500 });
  }
}
