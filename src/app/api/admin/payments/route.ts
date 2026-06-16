import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Payment } from '@/features/payments/models/Payment';
import { Transaction } from '@/features/payments/models/Transaction';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const [payments, transactions] = await Promise.all([
      Payment.find({}).sort({ createdAt: -1 }).populate('orderId').limit(100),
      Transaction.find({}).sort({ createdAt: -1 }).limit(100)
    ]);

    return NextResponse.json({ payments, transactions });
  } catch (error) {
    console.error('Fetch payments error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
