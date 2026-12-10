import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

const MEDIA_MAP: Record<string, string> = {
  // Products
  '534bd0f0.webp': 'images/product-candy.png',
  '895050de.webp': 'images/product-after-meet.png',
  'd0add914.webp': 'images/product-azura.png',
  '504cfcb2.webp': 'images/product-memorable.png',
  'a251a97d.webp': 'images/product-cherry-blow.png',
  '110c5e42.webp': 'images/product-sovare.png',
  'a9f0d8ee.webp': 'images/product-dream-drop-let.png',
  'bd8b7428.webp': 'images/product-dark-thinker.png',
  '1a6fbd15.webp': 'images/product-dark-revenge.png',
  'c888d1f5.webp': 'images/product-my-stora.png',
  // Banners & Philosophy
  'e9e8bbb0.webp': 'images/banner-2.png',
  '2421cf91.webp': 'images/banner-2.png',
  '4c8cc411.webp': 'images/banner-3.png',
  'f99e04c3.webp': 'images/banner-3.png',
  'd9fb8480.webp': 'images/brand-statement.png',
  // Reels / Videos
  'e375ee38.mp4': 'videos/reel-placeholder.mp4',
  'b3cbf283.mp4': 'videos/reel-placeholder.mp4',
  '38fbde1b.mp4': 'videos/reel-placeholder.mp4',
};

function getPublicDir(): string {
  const candidates = [
    path.join(process.cwd(), 'public'),
    path.join('/root/eternyx', 'public'),
    path.join('/var/www/eternyx', 'public'),
    path.resolve('./public'),
  ];
  for (const c of candidates) {
    if (fs.existsSync(c)) return c;
  }
  return path.join(process.cwd(), 'public');
}

function getMimeType(fileNameOrPath: string): string {
  const ext = path.extname(fileNameOrPath).toLowerCase();
  if (ext === '.mp4') return 'video/mp4';
  if (ext === '.webm') return 'video/webm';
  if (ext === '.ogg') return 'video/ogg';
  if (ext === '.mov') return 'video/quicktime';
  if (ext === '.webp') return 'image/webp';
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  if (ext === '.gif') return 'image/gif';
  if (ext === '.jxl') return 'image/jxl';
  if (ext === '.svg') return 'image/svg+xml';
  return 'application/octet-stream';
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  try {
    const { filename } = await params;
    if (!filename) {
      return new NextResponse('Filename missing', { status: 400 });
    }

    // Prevent directory traversal attacks
    const sanitizedFilename = path.basename(filename);
    const rangeHeader = request.headers.get('range');
    const publicDir = getPublicDir();
    const host = request.headers.get('host') || '';
    const isLocalHost =
      host.startsWith('localhost') ||
      host.startsWith('127.0.0.1') ||
      process.env.NODE_ENV === 'development';

    // 1. Direct match in uploads or public directories
    const candidatePaths = [
      path.join(publicDir, 'uploads', sanitizedFilename),
      path.join(publicDir, 'uploads_backup', sanitizedFilename),
      path.join(publicDir, 'images', sanitizedFilename),
      path.join(publicDir, 'videos', sanitizedFilename),
    ];

    let filePath = candidatePaths.find(p => fs.existsSync(p));
    let isFallback = false;

    // 2. When running locally and file is absent from local disk, stream live asset from deployed production server
    if (!filePath && isLocalHost && !request.headers.get('x-eternyx-proxy')) {
      try {
        const remoteBase = process.env.NEXT_PUBLIC_LIVE_MEDIA_URL || 'https://eternyxfragrance.com';
        const remoteUrl = `${remoteBase.replace(/\/$/, '')}/uploads/${encodeURIComponent(sanitizedFilename)}`;
        const upstreamHeaders: Record<string, string> = {
          'x-eternyx-proxy': '1',
        };
        if (rangeHeader) {
          upstreamHeaders['Range'] = rangeHeader;
        }

        const upstream = await fetch(remoteUrl, {
          headers: upstreamHeaders,
          cache: 'no-store',
        });

        if (upstream.ok && upstream.body) {
          const headers = new Headers();
          const upstreamType = upstream.headers.get('content-type');
          headers.set(
            'Content-Type',
            upstreamType && upstreamType !== 'application/octet-stream'
              ? upstreamType
              : getMimeType(sanitizedFilename)
          );
          const contentLength = upstream.headers.get('content-length');
          if (contentLength) headers.set('Content-Length', contentLength);
          const contentRange = upstream.headers.get('content-range');
          if (contentRange) headers.set('Content-Range', contentRange);
          const acceptRanges = upstream.headers.get('accept-ranges');
          headers.set('Accept-Ranges', acceptRanges || 'bytes');
          headers.set('Access-Control-Allow-Origin', '*');
          headers.set('Cache-Control', 'public, max-age=300');

          return new NextResponse(upstream.body, {
            status: upstream.status,
            headers,
          });
        }
      } catch (proxyErr) {
        console.warn(`Live upload proxy skipped for ${sanitizedFilename}:`, proxyErr);
      }
    }

    // 3. Mapped fallback to original high-res assets
    if (!filePath && MEDIA_MAP[sanitizedFilename]) {
      const mapped = path.join(publicDir, MEDIA_MAP[sanitizedFilename]);
      if (fs.existsSync(mapped)) {
        filePath = mapped;
        isFallback = true;
      }
    }

    // 4. Fallback placeholder if file still missing
    if (!filePath) {
      const isVideoReq = sanitizedFilename.endsWith('.mp4') || sanitizedFilename.endsWith('.webm');
      const genericFallback = isVideoReq
        ? path.join(publicDir, 'videos', 'reel-placeholder.mp4')
        : path.join(publicDir, 'images', 'product-candy.png');
      if (fs.existsSync(genericFallback)) {
        filePath = genericFallback;
        isFallback = true;
      }
    }

    if (!filePath) {
      return new NextResponse('File Not Found', { status: 404 });
    }

    const stat = fs.statSync(filePath);
    const fileSize = stat.size;
    const contentType = getMimeType(filePath);
    const cacheControl = isFallback
      ? 'no-store'
      : isLocalHost
        ? 'public, max-age=300'
        : 'public, max-age=31536000, immutable';

    // Support streaming/seeking for videos with HTTP 206 Partial Content
    if (rangeHeader && fileSize > 0) {
      const parts = rangeHeader.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

      if (start >= fileSize || end >= fileSize) {
        return new NextResponse(null, {
          status: 416,
          headers: { 'Content-Range': `bytes */${fileSize}` }
        });
      }

      const chunkSize = end - start + 1;
      const fileStream = fs.createReadStream(filePath, { start, end });

      const webStream = new ReadableStream({
        start(controller) {
          fileStream.on('data', chunk => controller.enqueue(chunk));
          fileStream.on('end', () => controller.close());
          fileStream.on('error', err => controller.error(err));
        }
      });

      return new NextResponse(webStream, {
        status: 206,
        headers: {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': String(chunkSize),
          'Content-Type': contentType,
          'Access-Control-Allow-Origin': '*',
          'Cache-Control': cacheControl,
        }
      });
    }

    // Full file stream with caching
    const fileStream = fs.createReadStream(filePath);
    const webStream = new ReadableStream({
      start(controller) {
        fileStream.on('data', chunk => controller.enqueue(chunk));
        fileStream.on('end', () => controller.close());
        fileStream.on('error', err => controller.error(err));
      }
    });

    return new NextResponse(webStream, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Content-Length': String(fileSize),
        'Accept-Ranges': 'bytes',
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': cacheControl,
      }
    });
  } catch (error: any) {
    console.error('Error serving upload file:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}
