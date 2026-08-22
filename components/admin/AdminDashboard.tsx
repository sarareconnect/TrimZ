'use client';

import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';

interface ShopRow {
  id: string;
  shop_name: string;
  slug: string;
  pin: string;
  instagram_link: string | null;
  subscription_started_at: string | null;
  subscription_expires_at: string | null;
  subscription_months: number;
  payment_status: string;
  notes: string | null;
}

interface CreatedShop { shopName: string; slug: string; pin: string; }

function toSlug(name: string): string {
  return name.toLowerCase().trim().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
}

function today() { return new Date().toISOString().slice(0, 10); }
function dateOnly(value: string | null) { return value ? value.slice(0, 10) : today(); }
function shopStatus(expiresAt: string | null) {
  if (!expiresAt) return { label: 'No expiry', tone: 'bg-gray-100 text-gray-600' };
  const days = Math.ceil((new Date(expiresAt).getTime() - Date.now()) / 86400000);
  if (days < 0) return { label: 'Expired', tone: 'bg-red-100 text-red-700' };
  if (days <= 30) return { label: `${days}d left`, tone: 'bg-amber-100 text-amber-700' };
  return { label: 'Active', tone: 'bg-green-100 text-green-700' };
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

function TrashIcon() {
  return (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6M9 7V4a1 1 0 011-1h4a1 1 0 011 1v3m-9 0h14" />
    </svg>
  );
}

/* ── Shared form fields ─────────────────────────────────────── */
function ShopForm({
  shopName, slug, instagram,
  months, startedAt, paymentStatus, notes,
  onNameChange, onSlugChange, onInstagramChange,
  onMonthsChange, onStartedAtChange, onPaymentStatusChange, onNotesChange,
  onSubmit, loading, error, submitLabel,
}: {
  shopName: string; slug: string; instagram: string; months: number; startedAt: string;
  paymentStatus: string; notes: string;
  onNameChange: (v: string) => void;
  onSlugChange: (v: string) => void;
  onInstagramChange: (v: string) => void;
  onMonthsChange: (v: number) => void; onStartedAtChange: (v: string) => void;
  onPaymentStatusChange: (v: string) => void; onNotesChange: (v: string) => void;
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
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Start Date</label>
          <input type="date" value={startedAt} onChange={(e) => onStartedAtChange(e.target.value)}
            className="w-full border-2 border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-black" required />
        </div>
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Months</label>
          <input type="number" min={1} max={120} step={1} value={months}
            onChange={(e) => onMonthsChange(Math.max(1, Math.min(120, Number(e.target.value) || 1)))}
            className="w-full border-2 border-gray-200 rounded-xl px-3 py-3 text-sm focus:outline-none focus:border-black" required />
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Payment Status</label>
        <select value={paymentStatus} onChange={(e) => onPaymentStatusChange(e.target.value)}
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black">
          <option value="paid">Paid</option><option value="pending">Pending</option><option value="unpaid">Unpaid</option>
        </select>
      </div>
      <div>
        <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1.5">Private Notes</label>
        <textarea value={notes} onChange={(e) => onNotesChange(e.target.value)} rows={2}
          placeholder="Payment or customer notes"
          className="w-full border-2 border-gray-200 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-black resize-none" />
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
  const [filter, setFilter] = useState('all');
  const [loadingList, setLoadingList] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  /* create */
  const [showCreate, setShowCreate] = useState(false);
  const [cName, setCName] = useState('');
  const [cSlug, setCSlug] = useState('');
  const [cInsta, setCInsta] = useState('');
  const [cMonths, setCMonths] = useState(1);
  const [cStartedAt, setCStartedAt] = useState(today());
  const [cPaymentStatus, setCPaymentStatus] = useState('paid');
  const [cNotes, setCNotes] = useState('');
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [created, setCreated] = useState<CreatedShop | null>(null);

  /* edit */
  const [editShop, setEditShop] = useState<ShopRow | null>(null);
  const [eName, setEName] = useState('');
  const [eSlug, setESlug] = useState('');
  const [eInsta, setEInsta] = useState('');
  const [eMonths, setEMonths] = useState(1);
  const [eStartedAt, setEStartedAt] = useState(today());
  const [ePaymentStatus, setEPaymentStatus] = useState('paid');
  const [eNotes, setENotes] = useState('');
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

  const visibleShops = shopList.filter((shop) => {
    if (filter === 'unpaid') return shop.payment_status !== 'paid';
    if (filter === 'expired') return shop.subscription_expires_at !== null && new Date(shop.subscription_expires_at) <= new Date();
    if (filter === 'expiring') {
      if (!shop.subscription_expires_at) return false;
      const days = (new Date(shop.subscription_expires_at).getTime() - Date.now()) / 86400000;
      return days >= 0 && days <= 30;
    }
    if (filter === 'active') return !shop.subscription_expires_at || new Date(shop.subscription_expires_at) > new Date();
    return true;
  });

  /* ── Create ── */
  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true); setCreateError('');
    const res = await fetch('/api/admin/shops', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shop_name: cName, slug: cSlug, instagram_link: cInsta || null,
        subscription_months: cMonths, subscription_started_at: cStartedAt,
        payment_status: cPaymentStatus, notes: cNotes }),
    });
    const data = await res.json() as { shop?: ShopRow & { shop_name: string }; error?: string };
    if (res.ok && data.shop) {
      setCreated({ shopName: data.shop.shop_name, slug: data.shop.slug, pin: data.shop.pin });
      setCName(''); setCSlug(''); setCInsta(''); setCMonths(1); setCStartedAt(today());
      setCPaymentStatus('paid'); setCNotes('');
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
    setESlug(shop.slug); setEInsta(shop.instagram_link ?? ''); setEMonths(shop.subscription_months || 1);
    setEStartedAt(dateOnly(shop.subscription_started_at)); setEPaymentStatus(shop.payment_status || 'paid');
    setENotes(shop.notes ?? ''); setEditError('');
  };

  const handleEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editShop) return;
    setEditing(true); setEditError('');
    const res = await fetch(`/api/admin/shops/${editShop.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shop_name: eName, slug: eSlug, instagram_link: eInsta || null,
        subscription_months: eMonths, subscription_started_at: eStartedAt,
        payment_status: ePaymentStatus, notes: eNotes }),
    });
    const data = await res.json() as { error?: string };
    if (res.ok) { setEditShop(null); loadShops(); }
    else { setEditError(data.error ?? 'Failed to update shop.'); }
    setEditing(false);
  };

  const handleDelete = async (shop: ShopRow) => {
    if (!window.confirm(`Delete ${shop.shop_name}? This permanently removes the shop and its subscription record.`)) return;
    setDeletingId(shop.id);
    const res = await fetch(`/api/admin/shops/${shop.id}`, { method: 'DELETE' });
    if (res.ok) await loadShops();
    setDeletingId(null);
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
        <div className="flex gap-2 overflow-x-auto pb-4">
          {[['all', 'All'], ['active', 'Active'], ['expiring', 'Expiring'], ['expired', 'Expired'], ['unpaid', 'Unpaid']].map(([value, label]) => (
            <button key={value} onClick={() => setFilter(value)}
              className={`whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-semibold flex-shrink-0 ${filter === value ? 'bg-black text-white border-black' : 'bg-white border-gray-200 text-gray-500'}`}>
              {label}
            </button>
          ))}
        </div>

        {loadingList ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-20 animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : visibleShops.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-gray-100">
            <p className="text-gray-400 text-sm">No shops yet.</p>
            <p className="text-gray-400 text-xs mt-1">Create your first shop below.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {visibleShops.map((shop) => (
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
                  <div className="flex items-center gap-2 mt-2">
                    <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${shopStatus(shop.subscription_expires_at).tone}`}>
                      {shopStatus(shop.subscription_expires_at).label}
                    </span>
                    <span className="text-[11px] text-gray-400 capitalize">{shop.payment_status || 'paid'}</span>
                    {shop.subscription_expires_at && <span className="text-[11px] text-gray-400">until {dateOnly(shop.subscription_expires_at)}</span>}
                  </div>
                </div>
                <div className="ml-3 flex-shrink-0 flex gap-2">
                  <button onClick={() => openEdit(shop)} aria-label={`Edit ${shop.shop_name}`}
                    className="w-9 h-9 flex items-center justify-center rounded-full border-2 border-gray-200 hover:border-black hover:bg-black hover:text-white transition-all">
                    <EditIcon />
                  </button>
                  <button onClick={() => handleDelete(shop)} disabled={deletingId === shop.id} aria-label={`Delete ${shop.shop_name}`}
                    className="w-9 h-9 flex items-center justify-center rounded-full border-2 border-red-100 text-red-500 hover:border-red-500 hover:bg-red-500 hover:text-white disabled:opacity-40 transition-all">
                    {deletingId === shop.id ? '…' : <TrashIcon />}
                  </button>
                </div>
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
              months={cMonths} startedAt={cStartedAt} paymentStatus={cPaymentStatus} notes={cNotes}
              onNameChange={(v) => { setCName(v); setCSlug(toSlug(v)); }}
              onSlugChange={setCSlug} onInstagramChange={setCInsta} onMonthsChange={setCMonths}
              onStartedAtChange={setCStartedAt} onPaymentStatusChange={setCPaymentStatus} onNotesChange={setCNotes}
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
              months={eMonths} startedAt={eStartedAt} paymentStatus={ePaymentStatus} notes={eNotes}
              onNameChange={setEName} onSlugChange={setESlug} onInstagramChange={setEInsta} onMonthsChange={setEMonths}
              onStartedAtChange={setEStartedAt} onPaymentStatusChange={setEPaymentStatus} onNotesChange={setENotes}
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

