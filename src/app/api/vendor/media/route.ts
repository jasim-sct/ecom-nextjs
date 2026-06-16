import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { guardVendorRoute } from '@/lib/security/vendorGuard';
import { MediaFile } from '@/features/media/models/MediaFile';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let files = await MediaFile.find({
      'metadata.orgId': session.orgId,
      isDeleted: { $ne: true }
    }).sort({ createdAt: -1 });

    // Seed default media assets if empty
    if (files.length === 0) {
      await MediaFile.insertMany([
        {
          filename: 'QuantumSuitFront.jpg',
          url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=600&auto=format&fit=crop',
          mimeType: 'image/jpeg',
          size: 1258291, // 1.2 MB
          createdBy: session.userId,
          metadata: new Map([['orgId', session.orgId]])
        },
        {
          filename: 'MRGlassesPackaging.png',
          url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?q=80&w=600&auto=format&fit=crop',
          mimeType: 'image/png',
          size: 2516582, // 2.4 MB
          createdBy: session.userId,
          metadata: new Map([['orgId', session.orgId]])
        },
        {
          filename: 'KeyboardSpecs.pdf',
          url: 'https://cdn.marketplace.com/uploads/KeyboardSpecs.pdf',
          mimeType: 'application/pdf',
          size: 552960, // 540 KB
          createdBy: session.userId,
          metadata: new Map([['orgId', session.orgId]])
        }
      ]);

      files = await MediaFile.find({
        'metadata.orgId': session.orgId,
        isDeleted: { $ne: true }
      }).sort({ createdAt: -1 });
    }

    const formattedFiles = files.map(f => ({
      id: f._id.toString(),
      name: f.filename,
      url: f.url,
      size: formatBytes(f.size),
      resolution: f.mimeType.includes('pdf') ? 'Document' : 'Image asset',
      type: f.mimeType
    }));

    return NextResponse.json({ mediaItems: formattedFiles });
  } catch (error: any) {
    console.error('Fetch media library assets error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { filename, mimeType, size, base64 } = body;

    if (!filename || !mimeType || !size) {
      return NextResponse.json({ error: 'filename, mimeType and size are required' }, { status: 400 });
    }

    // Generate url for asset (simulated CDN URL)
    let url = `/uploads/${filename}`;
    if (mimeType.includes('image')) {
      // Use unsplash random food/product image or placeholder, or base64 if we want but keeping it clean
      url = base64 || `https://images.unsplash.com/photo-1523275335684-37898b6baf30?q=80&w=600&auto=format&fit=crop`;
    }

    const media = new MediaFile({
      filename,
      url,
      mimeType,
      size: Number(size),
      createdBy: session.userId,
      metadata: new Map([['orgId', session.orgId]])
    });

    await media.save();

    return NextResponse.json({
      message: 'Asset saved successfully',
      mediaItem: {
        id: media._id.toString(),
        name: media.filename,
        url: media.url,
        size: formatBytes(media.size),
        resolution: media.mimeType.includes('pdf') ? 'Document' : 'Image asset uploaded',
        type: media.mimeType
      }
    }, { status: 201 });
  } catch (error: any) {
    console.error('Create media asset error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ error: 'Asset ID is required' }, { status: 400 });
    }

    const media = await MediaFile.findOne({
      _id: id,
      'metadata.orgId': session.orgId,
      isDeleted: { $ne: true }
    });

    if (!media) {
      return NextResponse.json({ error: 'Asset not found' }, { status: 404 });
    }

    await media.softDelete(session.userId);

    return NextResponse.json({ message: 'Asset deleted successfully' });
  } catch (error: any) {
    console.error('Delete media asset error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}
