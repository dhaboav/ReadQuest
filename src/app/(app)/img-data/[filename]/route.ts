import { readFile } from 'node:fs/promises';
import path from 'node:path';

import { NextResponse } from 'next/server';

import { IMAGE_CONFIG } from '@/utils/image-config';

const MIME_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.avif': 'image/avif',
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ filename: string }> },
) {
  const { filename } = await params;
  if (
    !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|avif)$/i.test(
      filename,
    )
  ) {
    return new NextResponse('Not found', { status: 404 });
  }

  const mime = MIME_TYPES[path.extname(filename).toLowerCase()];

  if (!mime) {
    return new NextResponse('Unsupported type', { status: 415 });
  }

  const filePath = path.join(IMAGE_CONFIG.UPLOAD_DIR, filename);

  try {
    const file = await readFile(filePath);

    return new NextResponse(file, {
      headers: {
        'Content-Type': mime,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    });
  } catch (error) {
    console.error('Image read failed:', filePath, error);

    return new NextResponse('Image not found', { status: 404 });
  }
}
