import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db';
import { shops } from '@/lib/schema';
import { eq } from 'drizzle-orm';
import CustomerApp from '@/components/customer/CustomerApp';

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

  return (
    <main className="max-w-md mx-auto min-h-screen bg-white shadow-xl">
      <CustomerApp shopName={shop[0].shop_name} slug={slug} />
    </main>
  );
}
