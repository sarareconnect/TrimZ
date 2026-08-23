import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { shops } from '@/lib/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: Request) {
  const body = await request.json() as { pin?: unknown };
  const pin = typeof body.pin === 'string' ? body.pin.trim().toUpperCase() : '';

  if (!pin) {
    return NextResponse.json({ error: 'PIN is required' }, { status: 400 });
  }

  const db = getDb();
  const matches = await db.select().from(shops).where(eq(shops.pin, pin));

  if (!matches.length) {
    return NextResponse.json({ error: 'Incorrect PIN' }, { status: 401 });
  }

  const active = matches.find(
    (shop) => !shop.subscription_expires_at || shop.subscription_expires_at > new Date()
  );

  if (!active) {
    return NextResponse.json({ error: 'This consultation page is unavailable' }, { status: 410 });
  }

  return NextResponse.json({ slug: active.slug, shop_name: active.shop_name });
}
