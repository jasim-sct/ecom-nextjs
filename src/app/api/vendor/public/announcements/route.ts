import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { VendorAnnouncement } from '@/features/cms/models/VendorAnnouncement';
import { guardApiRoute } from '@/lib/security/rbac';

const DEFAULT_ANNOUNCEMENTS = [
  {
    _id: 'ann_1',
    title: 'Vendor Payout Schedule Optimization',
    content: 'We are optimizing our financial settlement schedule to process merchant settlements every Tuesday instead of every alternate Friday. This improves vendor liquidity across all segments.',
    type: 'INFO',
    pinned: true,
    published: true,
    targetGroup: 'ALL',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    _id: 'ann_2',
    title: 'API Gateway Scheduled Maintenance Notice',
    content: 'The platform developer API integrations will experience brief connection timeouts during database updates on Sunday between 02:00 and 04:00 GMT. No buyer checkout systems are affected.',
    type: 'MAINTENANCE',
    pinned: false,
    published: true,
    targetGroup: 'ALL',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  }
];

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const announcements = await VendorAnnouncement.find({ published: true }).sort({ pinned: -1, createdAt: -1 });

    if (announcements.length === 0) {
      return NextResponse.json({ announcements: DEFAULT_ANNOUNCEMENTS });
    }

    return NextResponse.json({ announcements });
  } catch (error) {
    console.error('Fetch announcements error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { title, content, type, pinned, targetGroup } = await request.json();
    if (!title || !content) {
      return NextResponse.json({ error: 'Title and content are required' }, { status: 400 });
    }

    const announcement = new VendorAnnouncement({
      title,
      content,
      type: type || 'INFO',
      pinned: !!pinned,
      published: true,
      targetGroup: targetGroup || 'ALL'
    });

    await announcement.save();
    return NextResponse.json({ message: 'Announcement created successfully', announcement }, { status: 201 });
  } catch (error) {
    console.error('Create announcement error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
