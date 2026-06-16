import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { Settings } from '@/features/settings/models/Settings';
import { guardApiRoute } from '@/lib/security/rbac';

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    let settings = await Settings.findOne({});
    if (!settings) {
      settings = new Settings({
        systemName: 'Enterprise eCommerce Storefront',
        maintenanceMode: false,
        allowedDomains: ['localhost', 'enterprise.io'],
        currency: 'USD',
      });
      await settings.save();
    }

    return NextResponse.json({ settings });
  } catch (error) {
    console.error('Fetch settings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { systemName, maintenanceMode, allowedDomains, currency } = body;

    let settings = await Settings.findOne({});
    if (!settings) {
      settings = new Settings({});
    }

    if (systemName !== undefined) settings.systemName = systemName;
    if (maintenanceMode !== undefined) settings.maintenanceMode = !!maintenanceMode;
    if (allowedDomains !== undefined) settings.allowedDomains = allowedDomains;
    if (currency !== undefined) settings.currency = currency;

    await settings.save();
    return NextResponse.json({ message: 'Settings saved successfully', settings });
  } catch (error) {
    console.error('Update settings error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
