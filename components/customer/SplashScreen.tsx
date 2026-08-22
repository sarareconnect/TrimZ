'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

interface SplashScreenProps {
  shopName: string;
}

export default function SplashScreen({ shopName }: SplashScreenProps) {
  const [fading, setFading] = useState(false);

  useEffect(() => {
    // Start fade-out shortly before the parent transitions away
    const timer = setTimeout(() => setFading(true), 1100);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div
      className={`flex flex-col items-center justify-center min-h-screen bg-black transition-opacity duration-500 ${
        fading ? 'opacity-0' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-6 animate-[fadeInUp_0.5s_ease-out]">
        <div className="w-28 h-28 rounded-full overflow-hidden border-4 border-white shadow-2xl">
          <Image
            src="/assets/logo.jpeg"
            alt="Salon Logo"
            width={112}
            height={112}
            className="object-cover w-full h-full"
            priority
          />
        </div>
        <h1 className="text-white text-3xl font-bold tracking-wide text-center px-8">
          {shopName}
        </h1>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to   { opacity: 1; transform: translateY(0); }
        }
      `}</style>
    </div>
  );
}
