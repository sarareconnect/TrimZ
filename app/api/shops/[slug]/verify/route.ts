import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { shops } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const body = await request.json() as { pin?: unknown };

  if (typeof body.pin !== 'string' || !body.pin.trim()) {
    return NextResponse.json({ error: 'PIN is required' }, { status: 400 });
  }

  const db = getDb();
  const shop = await db
    .select()
    .from(shops)
    .where(eq(shops.slug, slug))
    .limit(1);

  if (!shop.length) {
    return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
  }

  if (shop[0].subscription_expires_at && shop[0].subscription_expires_at <= new Date()) {
    return NextResponse.json({ error: 'This consultation page is unavailable' }, { status: 410 });
  }

  if (shop[0].pin !== body.pin.trim().toUpperCase()) {
    return NextResponse.json({ error: 'Incorrect PIN' }, { status: 401 });
  }

  return NextResponse.json({ success: true });
}
