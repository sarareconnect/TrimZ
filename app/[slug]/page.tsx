import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db';
import { shops } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import CustomerApp from '@/components/customer/CustomerApp';
import ExpiredShop from '@/components/customer/ExpiredShop';

interface SlugPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: SlugPageProps) {
  const { slug } = await params;
  const db = getDb();
  const shop = await db.select().from(shops).where(eq(shops.slug, slug)).limit(1);
  return { title: shop[0]?.shop_name ?? 'TrimZ Style' };
}

export default async function SlugPage({ params }: SlugPageProps) {
  const { slug } = await params;
  const db = getDb();
  const shop = await db.select().from(shops).where(eq(shops.slug, slug)).limit(1);

  if (!shop.length) notFound();

  if (shop[0].subscription_expires_at && shop[0].subscription_expires_at <= new Date()) {
    return (
      <main className="max-w-md mx-auto min-h-screen bg-white shadow-xl">
        <ExpiredShop shopName={shop[0].shop_name} />
      </main>
    );
  }

  return (
    <main className="max-w-md mx-auto min-h-screen bg-white shadow-xl">
      <CustomerApp shopName={shop[0].shop_name} slug={slug} />
    </main>
  );
}
