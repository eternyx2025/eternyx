import { NextRequest, NextResponse } from 'next/server';
import { getIronSession } from 'iron-session';
import { sessionOptions, SessionData } from '@/lib/session';
import { reviewService } from '@/services/reviewService';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const res = NextResponse.json({ ok: true });
  const session = await getIronSession<SessionData>(request, res, sessionOptions);
  
  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const reviews = await reviewService.getAll();
    return NextResponse.json(reviews);
  } catch (error) {
    console.error('Failed to get admin reviews:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const res = NextResponse.json({ ok: true });
  const session = await getIronSession<SessionData>(request, res, sessionOptions);

  if (!session.isAdmin) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await request.json();
    const { product_id, product_name, customer, rating, headline, comment, image_url, status } = body;

    if (!product_name || !customer || !comment) {
      return NextResponse.json(
        { error: 'Product name, customer name, and review comment are required.' },
        { status: 400 }
      );
    }

    const numRating = Math.max(1, Math.min(5, Number(rating) || 5));
    const created = await reviewService.create({
      product_id: product_id ? String(product_id).trim() : null,
      product_name: String(product_name).trim(),
      customer: String(customer).trim(),
      rating: numRating,
      headline: headline ? String(headline).trim() : '',
      comment: String(comment).trim(),
      image_url: image_url ? String(image_url).trim() : '',
      status: status ? String(status) : 'Published',
    });

    if (!created) {
      return NextResponse.json({ error: 'Failed to create review' }, { status: 500 });
    }

    return NextResponse.json(created, { status: 201 });
  } catch (error) {
    console.error('Failed to create admin review:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
