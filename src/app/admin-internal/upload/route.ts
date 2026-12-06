import { writeFile } from 'node:fs/promises';
import path from 'node:path';
import { NextResponse } from 'next/server';
import { readAdminSessionFromCookieHeader } from '@/lib/admin-session';
import { resolveUploadTarget } from '@/lib/admin-upload';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  if (!readAdminSessionFromCookieHeader(request.headers.get('cookie'))) {
    return NextResponse.json({ ok: false, message: 'Admin session required.' }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const field = String(formData.get('field') ?? '');
    const file = formData.get('file');
    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, message: 'Choose a file to upload.' }, { status: 400 });
    }

    const target = resolveUploadTarget(field, file);
    const bytes = Buffer.from(await file.arrayBuffer());
    const destination = path.join(process.cwd(), 'public', target.fileName);
    await writeFile(destination, bytes);

    return NextResponse.json({ ok: true, path: target.publicPath, fileName: target.fileName });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Upload failed.';
    return NextResponse.json({ ok: false, message }, { status: 400 });
  }
}