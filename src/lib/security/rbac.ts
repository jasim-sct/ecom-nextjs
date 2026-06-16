import { NextRequest } from 'next/server';
import { Permission } from '@/features/admin/models/Permission';
import { Role } from '@/features/admin/models/Role';
import { verifyAccessToken } from './jwt';
import { connectToDatabase } from '@/lib/db/mongodb';

// Define core system permissions
export const SYSTEM_PERMISSIONS = [
  { name: 'users:read', module: 'users', action: 'read', description: 'Read users' },
  { name: 'users:write', module: 'users', action: 'write', description: 'Create, edit, suspend users' },
  { name: 'org:read', module: 'org', action: 'read', description: 'Read organization details' },
  { name: 'org:write', module: 'org', action: 'write', description: 'Manage organization' },
  { name: 'team:read', module: 'team', action: 'read', description: 'Read team lists' },
  { name: 'team:write', module: 'team', action: 'write', description: 'Manage teams' },
  { name: 'security:read', module: 'security', action: 'read', description: 'View audit and security logs' },
  { name: 'settings:read', module: 'settings', action: 'read', description: 'Read settings' },
  { name: 'settings:write', module: 'settings', action: 'write', description: 'Write settings' },
];

/**
 * Boots and seeds default permissions and roles in the database
 */
export async function seedPermissionsAndRoles() {
  await connectToDatabase();
  
  // 1. Seed Permissions if empty
  const count = await Permission.countDocuments();
  if (count === 0) {
    await Permission.insertMany(SYSTEM_PERMISSIONS);
  }

  // Retrieve all permissions
  const dbPermissions = await Permission.find({});
  const permissionMap = new Map(dbPermissions.map((p) => [p.name, p._id]));

  // 2. Seed default Roles if empty
  const roleCount = await Role.countDocuments();
  if (roleCount === 0) {
    const superAdminRole = new Role({
      name: 'SUPER_ADMIN',
      description: 'System owner with all privileges',
      permissions: dbPermissions.map((p) => p._id),
    });

    const orgAdminRole = new Role({
      name: 'ORG_ADMIN',
      description: 'Organization administrator',
      permissions: [
        permissionMap.get('users:read'),
        permissionMap.get('users:write'),
        permissionMap.get('org:read'),
        permissionMap.get('org:write'),
        permissionMap.get('team:read'),
        permissionMap.get('team:write'),
        permissionMap.get('settings:read'),
        permissionMap.get('settings:write'),
      ].filter(Boolean),
    });

    const memberRole = new Role({
      name: 'MEMBER',
      description: 'Standard team member',
      permissions: [
        permissionMap.get('team:read'),
        permissionMap.get('users:read'),
        permissionMap.get('settings:read'),
        permissionMap.get('settings:write'),
      ].filter(Boolean),
    });

    await Promise.all([superAdminRole.save(), orgAdminRole.save(), memberRole.save()]);
  }
}

/**
 * Checks if a user has a specific permission
 */
export function hasPermission(userPermissions: string[], requiredPermission: string): boolean {
  // SUPER_ADMIN bypasses all permission checks
  if (userPermissions.includes('*')) return true;
  return userPermissions.includes(requiredPermission);
}

interface GuardedSession {
  userId: string;
  roleName: string;
  permissions: string[];
}

/**
 * Verifies access token from Authorization header or cookie, and checks permission
 */
export async function guardApiRoute(
  request: NextRequest,
  requiredPermission?: string
): Promise<GuardedSession | null> {
  // 1. Extract token
  let token = '';
  const authHeader = request.headers.get('Authorization');
  if (authHeader?.startsWith('Bearer ')) {
    token = authHeader.substring(7);
  } else {
    token = request.cookies.get('accessToken')?.value || '';
  }

  if (!token) return null;

  // 2. Verify Token
  const payload = verifyAccessToken(token);
  if (!payload) return null;

  // 3. Check Permissions
  if (requiredPermission) {
    const permissions = payload.permissions || [];
    const isSuperAdmin = payload.roleName === 'SUPER_ADMIN';
    if (!isSuperAdmin && !permissions.includes(requiredPermission)) {
      return null;
    }
  }

  return {
    userId: payload.userId,
    roleName: payload.roleName,
    permissions: payload.permissions,
  };
}
