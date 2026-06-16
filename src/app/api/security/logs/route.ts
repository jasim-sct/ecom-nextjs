import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { AuditLog } from '@/features/security/models/AuditLog';
import { SecurityEvent } from '@/features/security/models/SecurityEvent';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();

    // 1. Guard route with 'security:read' permission
    const session = await guardApiRoute(request, 'security:read');
    if (!session) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    // 2. Fetch logs (latest 50 of each)
    const [auditLogs, securityEvents] = await Promise.all([
      AuditLog.find({}).sort({ timestamp: -1 }).limit(50).populate('userId', 'username email'),
      SecurityEvent.find({}).sort({ timestamp: -1 }).limit(50).populate('userId', 'username email'),
    ]);

    return NextResponse.json({
      auditLogs,
      securityEvents,
    });

  } catch (error) {
    console.error('Fetch security logs error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
