import { NextRequest, NextResponse } from 'next/server';
import { guardVendorRoute } from '@/lib/security/vendorGuard';

let mockConversations = [
  { id: 'c1', name: 'Sarah Connor', lastMsg: 'Is the Quantum Tech Suit insulation rating tested down to -50C?', active: true, unread: true },
  { id: 'c2', name: 'Miles Dyson', lastMsg: 'Can we bulk-order 15 HoloLens Pro Glasses?', active: false, unread: false }
];

let mockMessages: Record<string, { sender: string; text: string; time: string }[]> = {
  c1: [
    { sender: 'Sarah Connor', text: 'Hello, I have a quick question about the Quantum Tech Suit v4.', time: '10:42 AM' },
    { sender: 'You', text: 'Hello Sarah! I would be happy to help. What is your question?', time: '10:45 AM' },
    { sender: 'Sarah Connor', text: 'Is the Quantum Tech Suit insulation rating tested down to -50C?', time: '10:46 AM' }
  ],
  c2: [
    { sender: 'Miles Dyson', text: 'Hi, I would like to request quote pricing details for bulk delivery.', time: 'Yesterday' },
    { sender: 'You', text: 'Hi Miles, we can offer a 12% discount on bulk purchases over 10 units.', time: 'Yesterday' },
    { sender: 'Miles Dyson', text: 'Can we bulk-order 15 HoloLens Pro Glasses?', time: 'Yesterday' }
  ]
};

export async function GET(request: NextRequest) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    return NextResponse.json({ conversations: mockConversations, messages: mockMessages });
  } catch (error: any) {
    console.error('Fetch messages error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { activeConv, text } = body;

    if (!activeConv || !text) {
      return NextResponse.json({ error: 'Conversation ID and text are required' }, { status: 400 });
    }

    if (!mockMessages[activeConv]) {
      mockMessages[activeConv] = [];
    }

    mockMessages[activeConv].push({
      sender: 'You',
      text: text,
      time: 'Just now'
    });

    mockConversations = mockConversations.map(c =>
      c.id === activeConv ? { ...c, lastMsg: text, unread: false } : c
    );

    return NextResponse.json({ success: true, messages: mockMessages[activeConv], conversations: mockConversations });
  } catch (error: any) {
    console.error('Send message error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
