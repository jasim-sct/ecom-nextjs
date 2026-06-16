import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { AuditLog } from '@/features/security/models/AuditLog';
import { SecurityEvent } from '@/features/security/models/SecurityEvent';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const [auditLogs, securityEvents] = await Promise.all([
      AuditLog.find({}).sort({ createdAt: -1 }).populate('userId', 'username email').limit(100),
      SecurityEvent.find({}).sort({ createdAt: -1 }).populate('userId', 'username email').limit(100)
    ]);

    return NextResponse.json({ auditLogs, securityEvents });
  } catch (error) {
    console.error('Fetch security logs error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
