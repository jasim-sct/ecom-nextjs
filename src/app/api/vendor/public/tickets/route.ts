import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { VendorTicket } from '@/features/cms/models/VendorTicket';
import { guardVendorRoute } from '@/lib/security/vendorGuard';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const all = searchParams.get('all') === 'true';

    if (all && ['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      const tickets = await VendorTicket.find({}).sort({ updatedAt: -1 });
      return NextResponse.json({ tickets });
    }

    // Otherwise, scope to vendor's organization
    const orgId = session.orgId;
    const tickets = await VendorTicket.find({ orgId }).sort({ updatedAt: -1 });
    return NextResponse.json({ tickets });
  } catch (error) {
    console.error('Fetch tickets error:', error);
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

    const { category, subject, message } = await request.json();
    if (!category || !subject || !message) {
      return NextResponse.json({ error: 'Category, subject, and message are required' }, { status: 400 });
    }

    const orgId = session.orgId;
    const vendorName = session.roleName === 'SUPER_ADMIN' ? 'Administrator' : 'Merchant Partner';

    const ticket = new VendorTicket({
      orgId,
      vendorName,
      category,
      subject,
      status: 'OPEN',
      messages: [
        {
          sender: 'VENDOR',
          senderName: vendorName,
          text: message,
          createdAt: new Date()
        }
      ]
    });

    await ticket.save();
    return NextResponse.json({ message: 'Ticket registered successfully', ticket }, { status: 201 });
  } catch (error) {
    console.error('Create ticket error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardVendorRoute(request);
    if (!session) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { ticketId, status, message } = await request.json();
    if (!ticketId) {
      return NextResponse.json({ error: 'Ticket ID is required' }, { status: 400 });
    }

    const ticket = await VendorTicket.findById(ticketId);
    if (!ticket) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    // Update status if passed
    if (status) {
      ticket.status = status;
    }

    // Add reply message if passed
    if (message) {
      const isMeAdmin = ['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName);
      ticket.messages.push({
        sender: isMeAdmin ? 'ADMIN' : 'VENDOR',
        senderName: session.roleName === 'SUPER_ADMIN' ? 'Administrator' : 'Merchant Partner',
        text: message,
        createdAt: new Date()
      });
      // automatically change open status
      if (isMeAdmin && ticket.status === 'OPEN') {
        ticket.status = 'IN_PROGRESS';
      }
    }

    await ticket.save();
    return NextResponse.json({ message: 'Ticket updated successfully', ticket });
  } catch (error) {
    console.error('Update ticket error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
