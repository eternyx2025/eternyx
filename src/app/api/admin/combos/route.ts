import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { comboService } from '@/services/comboService';

export const dynamic = 'force-dynamic';

async function requireAdmin(request: NextRequest) {
  const res = NextResponse.json({ ok: true });
  const session = await getIronSession<SessionData>(request, res, sessionOptions);
  return Boolean(session.isAdmin);
}

export async function GET(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const combos = await comboService.getAll();
  return NextResponse.json(combos);
}

export async function POST(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    if (!body.name || !Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json(
        { error: 'Combo name and at least one perfume item are required.' },
        { status: 400 }
      );
    }

    const created = await comboService.create(body);
    if (!created) {
      return NextResponse.json({ error: 'Failed to create combo.' }, { status: 500 });
    }
    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    return NextResponse.json({ error: 'Invalid combo payload.' }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  if (!(await requireAdmin(request))) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { updates } = await request.json();
    if (!Array.isArray(updates)) {
      return NextResponse.json({ error: 'Invalid reorder updates.' }, { status: 400 });
    }
    await comboService.reorder(updates);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to reorder combos.' }, { status: 400 });
  }
}
