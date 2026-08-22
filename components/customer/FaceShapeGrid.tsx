'use client';

import Image from 'next/image';
import type { FaceShape } from '@/lib/recommendations';
import { FACE_SHAPES } from '@/lib/recommendations';

interface FaceShapeGridProps {
  shopName: string;
  onSelect: (shape: FaceShape) => void;
}

export default function FaceShapeGrid({ shopName, onSelect }: FaceShapeGridProps) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-100 shadow-sm">
        <div className="flex items-center justify-between px-5 py-4">
          <div>
            <h1 className="font-bold text-base leading-tight">{shopName}</h1>
            <p className="text-xs text-gray-400">Choose your face shape</p>
          </div>
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-black flex-shrink-0">
            <Image src="/assets/logo.jpeg" alt="Logo" width={40} height={40}
              className="object-cover w-full h-full" />
          </div>
        </div>
      </div>

      <div className="flex-1 px-6 py-6">

      <div className="grid grid-cols-2 gap-5">
        {FACE_SHAPES.map((shape) => (
          <button
            key={shape}
            onClick={() => onSelect(shape)}
            className="flex flex-col items-center gap-3 p-4 rounded-2xl active:scale-95 transition-transform select-none"
          >
            <div className="w-32 h-32 rounded-full overflow-hidden border-2 border-black shadow-sm">
              <Image
                src={`/assets/images/face-shapes/${shape}.jpg`}
                alt={`${shape} face shape`}
                width={128}
                height={128}
                className="object-cover w-full h-full"
              />
            </div>
            <span className="font-bold text-sm capitalize">{shape}</span>
          </button>
        ))}
      </div>
      </div>
    </div>
  );
}
