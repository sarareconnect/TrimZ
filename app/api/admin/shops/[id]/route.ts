import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { getDb } from '@/lib/db';
import { shops } from '@/lib/schema';
import { eq } from 'drizzle-orm';

async function requireAuth() {
  const cookieStore = await cookies();
  const session = cookieStore.get('admin_session');
  return session?.value === 'authenticated';
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await requireAuth())) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { id } = await params;
  const body = await request.json() as {
    shop_name?: unknown;
    slug?: unknown;
    instagram_link?: unknown;
  };

  const shopName = typeof body.shop_name === 'string' ? body.shop_name.trim() : '';
  const slug = typeof body.slug === 'string' ? body.slug.trim().toLowerCase() : '';
  const instagramLink =
    typeof body.instagram_link === 'string' && body.instagram_link.trim()
      ? body.instagram_link.trim()
      : null;

  if (!shopName || !slug) {
    return NextResponse.json({ error: 'shop_name and slug are required' }, { status: 400 });
  }

  if (!/^[a-z0-9-]+$/.test(slug)) {
    return NextResponse.json(
      { error: 'Slug may only contain lowercase letters, numbers, and hyphens' },
      { status: 400 }
    );
  }

  try {
    const db = getDb();
    const result = await db
      .update(shops)
      .set({ shop_name: shopName, slug, instagram_link: instagramLink })
      .where(eq(shops.id, id))
      .returning();

    if (!result.length) {
      return NextResponse.json({ error: 'Shop not found' }, { status: 404 });
    }

    return NextResponse.json({ shop: result[0] });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    if (message.includes('unique') || message.includes('duplicate')) {
      return NextResponse.json({ error: 'Slug is already taken' }, { status: 409 });
    }
    return NextResponse.json({ error: 'Failed to update shop' }, { status: 500 });
  }
}
