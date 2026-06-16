import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Notification } from '@/features/notifications/models/Notification';
import { User } from '@/features/users/models/User';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const notifications = await Notification.find({})
      .populate('userId', 'username email')
      .sort({ createdAt: -1 })
      .limit(100);

    return NextResponse.json({ notifications });
  } catch (error) {
    console.error('Fetch notifications error:', error);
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

    const body = await request.json();
    const { title, message, type, userId } = body;
    if (!title || !message) {
      return NextResponse.json({ error: 'Title and message are required' }, { status: 400 });
    }

    // Send either to a specific user or system-wide to all users
    const notificationsToCreate = [];
    if (userId) {
      notificationsToCreate.push(new Notification({
        userId,
        title,
        message,
        type: type || 'INFO',
      }));
    } else {
      const allUsers = await User.find({}, '_id');
      for (const u of allUsers) {
        notificationsToCreate.push(new Notification({
          userId: u._id,
          title,
          message,
          type: type || 'INFO',
        }));
      }
    }

    await Notification.insertMany(notificationsToCreate);

    return NextResponse.json({ message: `Successfully sent ${notificationsToCreate.length} notifications` });
  } catch (error) {
    console.error('Broadcast notifications error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
