'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

interface ShopRow {
  id: string;
  shop_name: string;
  slug: string;
  pin: string;
  instagram_link: string | null;
}

interface CreatedShop { shopName: string; slug: string; pin: string; }

function toSlug(name: string): string {
  return name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

/* ── Icons ─────────────────────────────────────────────────── */
function EditIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
    </svg>
  );
}

/* ── Shared form fields ─────────────────────────────────────── */
function ShopForm({
  shopName, slug, instagram,
  onNameChange, onSlugChange, onInstagramChange,
  onSubmit, loading, error, submitLabel,
}: {
  shopName: string; slug: string; instagram: string;
  onNameChange: (v: string) => void;
  onSlugChange: (v: string) => void;
  onInstagramChange: (v: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean; error: string; submitLabel: string;
}) {
  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Shop Name *</label>
        <input type="text" value={shopName} onChange={(e) => onNameChange(e.target.value)}
          placeholder="e.g. The Fade Factory"
          className="w-full border-2 border-black rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-black"
          required />
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Slug URL *</label>
        <div className="flex items-center border-2 border-black rounded-xl px-4 py-3 gap-1 focus-within:ring-2 focus-within:ring-black">
          <span className="text-gray-400 text-sm select-none">/</span>
          <input type="text" value={slug}
            onChange={(e) => onSlugChange(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
            placeholder="the-fade-factory"
            className="flex-1 focus:outline-none text-sm" required />
        </div>
        <p className="text-xs text-gray-400 mt-1">
          yoursite.com/<span className="font-medium text-black">{slug || 'slug'}</span>
        </p>
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">
          Instagram <span className="font-normal normal-case text-gray-400">(optional)</span>
        </label>
        <input type="url" value={instagram} onChange={(e) => onInstagramChange(e.target.value)}
          placeholder="https://instagram.com/yourshop"
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black" />
      </div>
      {error && <p className="text-red-500 text-sm">{error}</p>}
      <button type="submit" disabled={loading || !shopName.trim() || !slug.trim()}
        className="w-full bg-black text-white rounded-xl py-3.5 font-bold text-sm disabled:opacity-40 transition-opacity">
        {loading ? 'Saving…' : submitLabel}
      </button>
    </form>
  );
}

/* ── Main component ─────────────────────────────────────────── */
export default function AdminDashboard() {
  const [shopList, setShopList] = useState<ShopRow[]>([]);
  const [loadingList, setLoadingList] = useState(true);

  /* create */
  const [showCreate, setShowCreate] = useState(false);
  const [cName, setCName] = useState('');
  const [cSlug, setCSlug] = useState('');
  const [cInsta, setCInsta] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [created, setCreated] = useState<CreatedShop | null>(null);

  /* edit */
  const [editShop, setEditShop] = useState<ShopRow | null>(null);
  const [eName, setEName] = useState('');
  const [eSlug, setESlug] = useState('');
  const [eInsta, setEInsta] = useState('');
  const [editing, setEditing] = useState(false);
  const [editError, setEditError] = useState('');

  const loadShops = useCallback(async () => {
    setLoadingList(true);
    const res = await fetch('/api/admin/shops');
    const data = await res.json() as { shops?: ShopRow[] };
    setShopList(data.shops ?? []);
    setLoadingList(false);
  }, []);

  useEffect(() => { loadShops(); }, [loadShops]);

  /* ── Create ── */
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true); setCreateError('');
    const res = await fetch('/api/admin/shops', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shop_name: cName, slug: cSlug, instagram_link: cInsta || null }),
    });
    const data = await res.json() as { shop?: ShopRow & { shop_name: string }; error?: string };
    if (res.ok && data.shop) {
      setCreated({ shopName: data.shop.shop_name, slug: data.shop.slug, pin: data.shop.pin });
      setCName(''); setCSlug(''); setCInsta('');
      setShowCreate(false);
      loadShops();
    } else {
      setCreateError(data.error ?? 'Failed to create shop.');
    }
    setCreating(false);
  };

  /* ── Edit ── */
  const openEdit = (shop: ShopRow) => {
    setEditShop(shop); setEName(shop.shop_name);
    setESlug(shop.slug); setEInsta(shop.instagram_link ?? ''); setEditError('');
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editShop) return;
    setEditing(true); setEditError('');
    const res = await fetch(`/api/admin/shops/${editShop.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shop_name: eName, slug: eSlug, instagram_link: eInsta || null }),
    });
    const data = await res.json() as { error?: string };
    if (res.ok) { setEditShop(null); loadShops(); }
    else { setEditError(data.error ?? 'Failed to update shop.'); }
    setEditing(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-28">

      {/* ── Top Header ── */}
      <div className="bg-white border-b border-gray-100 shadow-sm sticky top-0 z-10">
        <div className="flex items-center gap-3 px-5 py-4">
          <div className="w-9 h-9 rounded-full overflow-hidden border-2 border-black flex-shrink-0">
            <Image src="/assets/logo.jpeg" alt="Logo" width={36} height={36}
              className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-tight">Admin Panel</h1>
            <p className="text-xs text-gray-400">Manage your salon shops</p>
          </div>
        </div>
      </div>

      {/* ── Shops list ── */}
      <div className="px-4 pt-6">
        <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
          All Shops {!loadingList && `(${shopList.length})`}
        </p>

        {loadingList ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-20 animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : shopList.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
            <p className="text-gray-400 text-sm">No shops yet.</p>
            <p className="text-gray-400 text-xs mt-1">Create your first shop below.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {shopList.map((shop) => (
              <div key={shop.id}
                className="bg-white rounded-2xl px-4 py-4 flex items-center justify-between border border-gray-100 shadow-sm">
                <div className="min-w-0">
                  <p className="font-bold text-sm truncate">{shop.shop_name}</p>
                  <p className="text-xs text-gray-400 mt-0.5">
                    /{shop.slug}
                  </p>
                  <div className="flex items-center gap-2 mt-1.5">
                    <span className="bg-black text-white text-xs font-bold px-2.5 py-0.5 rounded-full tracking-widest">
                      {shop.pin}
                    </span>
                    {shop.instagram_link && (
                      <span className="text-xs text-blue-500 truncate max-w-[120px]">Instagram ↗</span>
                    )}
                  </div>
                </div>
                <button onClick={() => openEdit(shop)}
                  className="ml-3 flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full border-2 border-gray-200 hover:border-black hover:bg-black hover:text-white transition-all">
                  <EditIcon />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Floating create button ── */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-20">
        <button onClick={() => { setShowCreate(true); setCreateError(''); }}
          className="w-full bg-black text-white rounded-full py-4 font-bold text-sm shadow-2xl active:scale-95 transition-transform">
          + Create New Shop
        </button>
      </div>

      {/* ── Create Modal ── */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50" onClick={() => setShowCreate(false)}>
          <div className="bg-white rounded-t-3xl w-full max-w-md mx-auto px-6 pt-6 pb-10 space-y-5"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-lg">New Shop</h2>
              <button onClick={() => setShowCreate(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 text-lg">
                ×
              </button>
            </div>
            <ShopForm
              shopName={cName} slug={cSlug} instagram={cInsta}
              onNameChange={(v) => { setCName(v); setCSlug(toSlug(v)); }}
              onSlugChange={setCSlug} onInstagramChange={setCInsta}
              onSubmit={handleCreate} loading={creating}
              error={createError} submitLabel="Create Shop & Generate PIN"
            />
          </div>
        </div>
      )}

      {/* ── Edit Modal ── */}
      {editShop && (
        <div className="fixed inset-0 bg-black/50 flex items-end z-50" onClick={() => setEditShop(null)}>
          <div className="bg-white rounded-t-3xl w-full max-w-md mx-auto px-6 pt-6 pb-10 space-y-5"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-bold text-lg">Edit Shop</h2>
                <p className="text-xs text-gray-400">PIN stays the same: <span className="font-bold text-black tracking-widest">{editShop.pin}</span></p>
              </div>
              <button onClick={() => setEditShop(null)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-gray-100 text-gray-500 text-lg">
                ×
              </button>
            </div>
            <ShopForm
              shopName={eName} slug={eSlug} instagram={eInsta}
              onNameChange={setEName} onSlugChange={setESlug} onInstagramChange={setEInsta}
              onSubmit={handleEdit} loading={editing}
              error={editError} submitLabel="Save Changes"
            />
          </div>
        </div>
      )}

      {/* ── Success Modal ── */}
      {created && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center p-6 z-50">
          <div className="bg-white rounded-2xl p-8 w-full max-w-xs shadow-2xl space-y-5">
            <div className="text-center">
              <div className="w-12 h-12 bg-black rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <h2 className="text-xl font-bold">Shop Created!</h2>
            </div>
            <div className="space-y-3 text-sm">
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-gray-500 text-xs mb-0.5">Shop Name</p>
                <p className="font-semibold">{created.shopName}</p>
              </div>
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-gray-500 text-xs mb-0.5">Slug URL</p>
                <p className="font-semibold">/{created.slug}</p>
              </div>
              <div className="bg-black text-white rounded-xl p-4 text-center">
                <p className="text-xs text-gray-400 mb-1">Customer PIN</p>
                <p className="text-4xl font-bold tracking-[0.25em]">{created.pin}</p>
              </div>
            </div>
            <button onClick={() => setCreated(null)}
              className="w-full border-2 border-black rounded-xl px-4 py-3 font-semibold hover:bg-black hover:text-white transition-colors">
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

