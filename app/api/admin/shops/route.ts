import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { shops } from '@/lib/schema';
import { desc } from 'drizzle-orm';

function generatePin(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from(
    { length: 4 },
    () => chars[Math.floor(Math.random() * chars.length)]
  ).join('');
}

async function requireAuth() {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');
  return session?.value === 'authenticated';
}

export async function GET() {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  const db = getDb();
  const allShops = await db.select().from(shops).orderBy(desc(shops.created_at));
  return NextResponse.json({ shops: allShops });
}

export async function POST(request: Request) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = await request.json() as {
    shop_name?: unknown;
    slug?: unknown;
    instagram_link?: unknown;
    subscription_months?: unknown;
    subscription_started_at?: unknown;
    payment_status?: unknown;
    notes?: unknown;
  };

  const shopName = typeof body.shop_name === 'string' ? body.shop_name.trim() : '';
  const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '';
  const instagramLink =
    typeof body.instagram_link === 'string' && body.instagram_link.trim()
      ? body.instagram_link.trim()
      : null;
  const months = typeof body.subscription_months === 'number' && Number.isInteger(body.subscription_months)
    ? body.subscription_months : 1;
  const startedAt = typeof body.subscription_started_at === 'string' && body.subscription_started_at
    ? new Date(`${body.subscription_started_at}T00:00:00.000Z`) : new Date();
  const paymentStatus = body.payment_status === 'unpaid' || body.payment_status === 'pending' ? body.payment_status : 'paid';
  const notes = typeof body.notes === 'string' && body.notes.trim() ? body.notes.trim() : null;

  if (months < 1 || months > 120 || Number.isNaN(startedAt.getTime())) {
    return NextResponse.json({ error: 'Subscription duration or start date is invalid' }, { status: 400 });
  }

  const expiresAt = new Date(startedAt);
  expiresAt.setUTCMonth(expiresAt.getUTCMonth() + months);

  if (!shopName || !slug) {
    return NextResponse.json({ error: 'shop_name and slug are required' }, { status: 400 });
  }

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json(
      { error: 'Slug may only contain lowercase letters, numbers, and hyphens' },
      { status: 400 }
    );
  }

  const pin = generatePin();

  try {
    const db = getDb();
  const result = await db
      .insert(shops)
      .values({ shop_name: shopName, slug, pin, instagram_link: instagramLink,
        subscription_started_at: startedAt, subscription_expires_at: expiresAt,
        subscription_months: months, payment_status: paymentStatus, notes })
      .returning();

    return NextResponse.json({ shop: result[0] }, { status: 201 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('unique') || message.includes('duplicate')) {
      return NextResponse.json({ error: 'Slug is already taken' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to create shop' }, { status: 500 });
  }
}
