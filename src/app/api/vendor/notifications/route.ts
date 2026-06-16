import { NextRequest, NextResponse } from 'next/server';
import { guardVendorRoute } from '@/lib/security/vendorGuard';

let mockNotifications = [
  { id: 'not_1', type: 'ORDER', message: 'New order received from John Connor: Quantum Tech Suit v4', read: false, time: '10m ago' },
  { id: 'not_2', type: 'STOCK', message: 'Inventory Warning: HoloLens Pro MR Glasses stock count is below 15 units', read: false, time: '2h ago' },
  { id: 'not_3', type: 'SYSTEM', message: 'Account status verified: Store registered under standard MEMBER credentials', read: true, time: '1d ago' }
];

export async function GET(request: NextRequest) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({ notifications: mockNotifications });
  } catch (error: any) {
    console.error('Fetch notifications error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    mockNotifications = mockNotifications.map(n => ({ ...n, read: true }));

    return NextResponse.json({ message: 'All notifications marked as read', notifications: mockNotifications });
  } catch (error: any) {
    console.error('Mark read notifications error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
