import { NextResponse } from 'next/server';
import { comboService } from '@/services/comboService';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const combos = await comboService.getActiveHydrated();
    return NextResponse.json({ success: true, combos });
  } catch (error) {
    console.error('Failed to load combos:', error);
    return NextResponse.json({ error: 'Failed to load combos' }, { status: 500 });
  }
}
