'use client';

import { useState, useEffect, useCallback } from 'react';
import useEmblaCarousel from 'embla-carousel-react';
import Image from 'next/image';
import type { FaceShape, LengthCategory } from '@/lib/recommendations';
import { LENGTH_CATEGORIES, getRecommendations, CATALOG } from '@/lib/recommendations';

interface HairstyleCarouselProps {
  faceShape: FaceShape;
  shopName: string;
  onBack: () => void;
}

export default function HairstyleCarousel({ faceShape, shopName, onBack }: HairstyleCarouselProps) {
  const defaultLength = LENGTH_CATEGORIES.find(
    (l) => getRecommendations(faceShape, l).length > 0
  ) ?? 'Very Short';

  const [activeLength, setActiveLength] = useState<LengthCategory>(defaultLength);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const hairstyles = getRecommendations(faceShape, activeLength);

  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: false, dragFree: false });

  const onSelect = useCallback(() => {
    if (!emblaApi) return;
    setSelectedIndex(emblaApi.selectedScrollSnap());
  }, [emblaApi]);

  useEffect(() => {
    if (!emblaApi) return;
    emblaApi.on('select', onSelect);
    return () => { emblaApi.off('select', onSelect); };
  }, [emblaApi, onSelect]);

  useEffect(() => {
    setSelectedIndex(0);
    if (emblaApi) emblaApi.scrollTo(0, true);
  }, [emblaApi, activeLength]);

  const handleSave = async () => {
    if (!hairstyles[selectedIndex]) return;
    const hsId = hairstyles[selectedIndex];
    const imageUrl = `/assets/images/hair-styles/${hsId}.jpg?v=2`;

    if (typeof navigator !== 'undefined' && 'share' in navigator) {
      try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const file = new File([blob], `${hsId}.jpg`, { type: 'image/jpeg' });
        if (navigator.canShare?.({ files: [file] })) {
          await navigator.share({ files: [file], title: CATALOG[hsId].name });
          return;
        }
      } catch { /* fall through */ }
    }

    const a = document.createElement('a');
    a.href = imageUrl;
    a.download = `${CATALOG[hsId].name.replace(/\//g, '-')}.jpg`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">

      {/* ── Header ── */}
      <div className="bg-white shadow-sm flex-shrink-0">
        <div className="flex items-center justify-between px-4 py-3.5">
          {/* Back button + shop info */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={onBack}
              className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-full border-2 border-black hover:bg-black hover:text-white transition-colors"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none"
                stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 12H5M12 5l-7 7 7 7" />
              </svg>
            </button>
            <div className="min-w-0">
              <h2 className="font-bold text-base leading-tight truncate">{shopName}</h2>
              <p className="text-xs text-gray-400 capitalize">{faceShape} face</p>
            </div>
          </div>
          {/* Logo */}
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-black flex-shrink-0">
            <Image src="/assets/logo.jpeg" alt="Logo" width={40} height={40}
              className="object-cover w-full h-full" />
          </div>
        </div>

        {/* ── Length Tabs (2×2 grid) ── */}
        <div className="grid grid-cols-2 gap-2 px-4 pb-3">
          {LENGTH_CATEGORIES.map((len) => {
            const count = getRecommendations(faceShape, len).length;
            const isActive = activeLength === len;
            return (
              <button
                key={len}
                onClick={() => { setActiveLength(len); setSelectedIndex(0); }}
                disabled={count === 0}
                className={`py-2 rounded-full text-sm font-semibold border-2 transition-colors disabled:opacity-25 ${
                  isActive
                    ? 'bg-black text-white border-black'
                    : 'bg-white text-black border-black'
                }`}
              >
                {len}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Carousel area ── */}
      {hairstyles.length > 0 ? (
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Swipe area */}
          <div className="flex-1 min-h-0 overflow-hidden px-4 flex items-center">
            <div key={activeLength} className="w-full overflow-hidden" ref={emblaRef}>
              <div className="flex gap-4">
                {hairstyles.map((hsId, idx) => (
                  <div key={hsId} className="flex-[0_0_100%] min-w-0 flex flex-col gap-3">
                    {/* Image with overlay counter — strict 1:1 square */}
                    <div className="relative rounded-2xl overflow-hidden border-2 border-black aspect-square w-full">
                      <Image
                        src={`/assets/images/hair-styles/${hsId}.jpg?v=2`}
                        alt={CATALOG[hsId].name}
                        fill
                        className="object-cover"
                        priority={idx === 0}
                        sizes="(max-width: 448px) 100vw, 448px"
                      />
                      {/* Top-right counter badge */}
                      {hairstyles.length > 1 && (
                        <div className="absolute top-3 right-3 bg-black/60 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-full">
                          {selectedIndex + 1} / {hairstyles.length}
                        </div>
                      )}
                    </div>

                    {/* Name */}
                    <div className="text-center">
                      <p className="font-bold text-xl">{CATALOG[hsId].name}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Pagination dots */}
          {hairstyles.length > 1 && (
            <div className="flex justify-center items-center gap-1.5 py-3 flex-shrink-0">
              {hairstyles.map((_, i) => (
                <button
                  key={i}
                  onClick={() => emblaApi?.scrollTo(i)}
                  className={`rounded-full transition-all ${
                    i === selectedIndex ? 'w-5 h-2 bg-black' : 'w-2 h-2 bg-gray-300'
                  }`}
                />
              ))}
            </div>
          )}

          {/* Save button */}
          <div className="px-4 pb-6 flex-shrink-0">
            <button
              onClick={handleSave}
              className="w-full bg-black text-white rounded-full py-4 font-bold text-lg active:scale-95 transition-transform"
            >
              Save this Style
            </button>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-gray-400 text-sm">
          No styles available for this combination
        </div>
      )}
    </div>
  );
}


