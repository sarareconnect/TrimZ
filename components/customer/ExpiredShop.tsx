'use client';

import Image from 'next/image';

export default function ExpiredShop({ shopName }: { shopName: string }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-8 text-center">
      <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-black mb-6">
        <Image src="/assets/logo.jpeg" alt="Salon logo" width={80} height={80} className="w-full h-full object-cover" />
      </div>
      <h1 className="text-2xl font-bold">{shopName}</h1>
      <p className="text-gray-500 mt-3">This consultation page is currently unavailable.</p>
    </div>
  );
}