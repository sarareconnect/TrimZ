'use client';

import { useState, useRef } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';

export default function AdminAuth() {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code.trim()) return;

    setLoading(true);
    setError('');

    const res = await fetch('/api/admin/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    });

    if (res.ok) {
      router.refresh();
    } else {
      setError('Invalid access code. Please try again.');
      setCode('');
      inputRef.current?.focus();
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-8 bg-white">
      <div className="mb-8 w-20 h-20 rounded-full overflow-hidden border-2 border-black">
        <Image
          src="/assets/logo.jpeg"
          alt="Salon Logo"
          width={80}
          height={80}
          className="w-full h-full object-cover"
        />
      </div>

      <h1 className="text-2xl font-bold mb-2 text-center">Admin Access</h1>
      <p className="text-gray-500 text-sm text-center mb-8">
        Enter your access code to continue
      </p>

      <form onSubmit={handleSubmit} className="w-full max-w-xs space-y-4">
        <input
          ref={inputRef}
          type="password"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          placeholder="Access Code"
          autoComplete="current-password"
          className="w-full border-2 border-black rounded-xl px-4 py-3 text-center text-xl tracking-widest focus:outline-none focus:ring-2 focus:ring-black"
          maxLength={20}
        />

        {error && (
          <p className="text-red-500 text-sm text-center">{error}</p>
        )}

        <button
          type="submit"
          disabled={loading || !code.trim()}
          className="w-full bg-black text-white rounded-xl px-4 py-3 font-semibold text-lg disabled:opacity-40 transition-opacity"
        >
          {loading ? 'Checking…' : 'Enter'}
        </button>
      </form>
    </div>
  );
}
