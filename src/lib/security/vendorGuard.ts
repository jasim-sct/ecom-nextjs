import { NextRequest, NextResponse } from 'next/server';
import { guardApiRoute } from './rbac';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Organization } from '@/features/organization/models/Organization';

export interface VendorSession {
  userId: string;
  roleName: string;
  permissions: string[];
  orgId: string;
}

export async function guardVendorRoute(request: NextRequest): Promise<VendorSession | null> {
  await connectToDatabase();
  const session = await guardApiRoute(request);
  if (!session) return null;

  // Find organization owned by this user
  let org = await Organization.findOne({ ownerId: session.userId });
  
  // If no organization is owned directly but user is Admin or Super Admin, fallback to first org
  if (!org && ['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
    org = await Organization.findOne({});
  }

  if (!org) return null;

  return {
    userId: session.userId,
    roleName: session.roleName,
    permissions: session.permissions,
    orgId: org._id.toString(),
  };
}
