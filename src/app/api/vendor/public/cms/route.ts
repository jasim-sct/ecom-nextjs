import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/db/mongodb';
import { CMSBlock } from '@/features/cms/models/CMSBlock';
import { guardApiRoute } from '@/lib/security/rbac';

const DEFAULT_BLOCKS = [
  {
    key: 'landing-hero',
    type: 'banner',
    payload: {
      title: 'Become a Vendor & Expand Your Reach',
      subtitle: 'Sell your products on our next-generation enterprise marketplace and grow your sales instantly.',
      primaryBtnText: 'Become a Vendor',
      secondaryBtnText: 'Schedule Demo'
    }
  },
  {
    key: 'landing-benefits',
    type: 'banner',
    payload: {
      title: 'Why Sell With Us',
      subtitle: 'We provide everything you need to run a high-volume online store successfully.',
      items: [
        'Access thousands of active shoppers daily',
        'Intuitive management console with live inventory rules',
        'Secure transactions & express payouts'
      ]
    }
  }
];

export async function GET(request: NextRequest) {
  try {
    await connectToDatabase();
    const blocks = await CMSBlock.find({});
    
    if (blocks.length === 0) {
      return NextResponse.json({ blocks: DEFAULT_BLOCKS });
    }
    
    return NextResponse.json({ blocks });
  } catch (error) {
    console.error('Fetch public CMS blocks error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const session = await guardApiRoute(request);
    if (!session || !['SUPER_ADMIN', 'ORG_ADMIN'].includes(session.roleName)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { key, type, payload } = await request.json();
    if (!key || !type) {
      return NextResponse.json({ error: 'Key and Type are required' }, { status: 400 });
    }

    let block = await CMSBlock.findOne({ key });
    if (block) {
      block.type = type;
      block.payload = payload;
      await block.save();
    } else {
      block = new CMSBlock({ key, type, payload });
      await block.save();
    }

    return NextResponse.json({ message: 'CMS Block saved successfully', block });
  } catch (error) {
    console.error('Save CMS Block error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
