'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';

interface ResolvedShop {
  slug: string;
  shopName: string;
}

interface PinVerificationProps {
  /** When provided, verifies against this specific shop; otherwise looks up any shop by PIN. */
  slug?: string;
  shopName?: string;
  onVerified: (shop?: ResolvedShop) => void;
}

export default function PinVerification({ slug, shopName, onVerified }: PinVerificationProps) {
  const [digits, setDigits] = useState<string[]>(['', '', '', '']);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  const submitPin = async (pin: string) => {
    setLoading(true);
    setError('');

    const endpoint = slug ? `/api/shops/${slug}/verify` : '/api/shops/verify-pin';
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pin }),
    });

    if (res.ok) {
      const data = slug ? undefined : (await res.json() as { slug: string; shop_name: string });
      onVerified(data ? { slug: data.slug, shopName: data.shop_name } : undefined);
    } else {
      setError('Incorrect PIN. Please try again.');
      setDigits(['', '', '', '']);
      setTimeout(() => inputs.current[0]?.focus(), 50);
      setLoading(false);
    }
  };

  const handleChange = (index: number, raw: string) => {
    const val = raw.toUpperCase().replace(/[^A-Z0-9]/, '');
    if (raw && !val) return;
    const next = [...digits];
    next[index] = val;
    setDigits(next);
    setError('');
    if (val && index < 3) inputs.current[index + 1]?.focus();
    if (val && next.every(Boolean)) submitPin(next.join(''));
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !digits[index] && index > 0) {
      const next = [...digits];
      next[index - 1] = '';
      setDigits(next);
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 4);
    const next = ['', '', '', ''];
    pasted.split('').forEach((c, i) => { next[i] = c; });
    setDigits(next);
    if (pasted.length === 4) submitPin(pasted);
    else inputs.current[pasted.length]?.focus();
  };

  /* ── Verifying overlay ── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-dvh bg-white gap-6">
        <div className="relative w-20 h-20">
          <div className="absolute inset-0 rounded-full border-4 border-gray-100" />
          <div className="absolute inset-0 rounded-full border-4 border-black border-t-transparent animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-3 h-3 bg-black rounded-full animate-pulse" />
          </div>
        </div>
        <div className="text-center">
          <p className="font-bold text-lg">Verifying</p>
          <p className="text-gray-400 text-sm mt-1">Just a moment…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-dvh p-8 bg-white">
      <div className="mb-6 w-[88px] h-[88px] rounded-full overflow-hidden border-2 border-black">
        <Image
          src="/assets/logo.jpeg"
          alt="Salon Logo"
          width={88}
          height={88}
          className="w-full h-full object-cover"
        />
      </div>

      <h1 className="text-2xl font-bold mb-1 text-center">
        {shopName ? `Welcome to ${shopName}` : 'Welcome'}
      </h1>
      <p className="text-gray-500 text-sm text-center mb-10">
        Enter the 4-character PIN from your stylist
      </p>

      <div className="flex gap-3 mb-6" onPaste={handlePaste}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => { inputs.current[i] = el; }}
            type="text"
            inputMode="text"
            maxLength={1}
            value={d}
            onChange={(e) => handleChange(i, e.target.value)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            className="w-14 h-16 border-2 border-black rounded-xl text-center text-2xl font-bold uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-black caret-transparent"
          />
        ))}
      </div>

      {error && (
        <p className="text-red-500 text-sm text-center">{error}</p>
      )}
    </div>
  );
}

