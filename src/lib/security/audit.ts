import { AuditLog } from '@/features/security/models/AuditLog';
import { SecurityEvent } from '@/features/security/models/SecurityEvent';
import { connectToDatabase } from '@/lib/db/mongodb';

interface AuditLogParams {
  userId?: string | null;
  action: string;
  module: string;
  ipAddress: string;
  userAgent: string;
  details?: Record<string, any>;
}

interface SecurityEventParams {
  userId?: string | null;
  eventType: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  ipAddress: string;
  userAgent: string;
  details?: Record<string, any>;
}

/**
 * Logs standard user and system actions for audit compliance
 */
export async function logAuditAction(params: AuditLogParams): Promise<void> {
  try {
    await connectToDatabase();
    const log = new AuditLog({
      userId: params.userId || null,
      action: params.action,
      module: params.module,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      details: params.details || {},
    });
    await log.save();
    
    // Print to server console for cloud logging ingestion (Datadog, CloudWatch, etc.)
    console.log(
      JSON.stringify({
        level: 'info',
        type: 'audit',
        timestamp: new Date().toISOString(),
        ...params,
      })
    );
  } catch (error) {
    console.error('Failed to write audit log:', error);
  }
}

/**
 * Logs security incidents, rate limit violations, or authorization breaches
 */
export async function logSecurityEvent(params: SecurityEventParams): Promise<void> {
  try {
    await connectToDatabase();
    const event = new SecurityEvent({
      userId: params.userId || null,
      eventType: params.eventType,
      severity: params.severity,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
      details: params.details || {},
    });
    await event.save();

    // Print to server console
    console.error(
      JSON.stringify({
        level: params.severity === 'CRITICAL' || params.severity === 'HIGH' ? 'error' : 'warn',
        type: 'security_event',
        timestamp: new Date().toISOString(),
        ...params,
      })
    );
  } catch (error) {
    console.error('Failed to write security event:', error);
  }
}
