'use client';

import { useState } from 'react';
import PinVerification from './PinVerification';
import SplashScreen from './SplashScreen';
import FaceShapeGrid from './FaceShapeGrid';
import HairstyleCarousel from './HairstyleCarousel';
import type { FaceShape } from '@/lib/recommendations';

type Phase = 'pin' | 'splash' | 'face-shape' | 'hairstyle';

export default function RootCustomerApp() {
  const [phase, setPhase] = useState<Phase>('pin');
  const [shop, setShop] = useState<{ slug: string; shopName: string } | null>(null);
  const [selectedFaceShape, setSelectedFaceShape] = useState<FaceShape | null>(null);

  const handlePinVerified = (resolvedShop?: { slug: string; shopName: string }) => {
    if (resolvedShop) setShop(resolvedShop);
    setPhase('splash');
    setTimeout(() => setPhase('face-shape'), 1500);
  };

  const handleFaceShapeSelected = (faceShape: FaceShape) => {
    setSelectedFaceShape(faceShape);
    setPhase('hairstyle');
  };

  const handleBackToFaceShape = () => {
    setSelectedFaceShape(null);
    setPhase('face-shape');
  };

  return (
    <>
      {phase === 'pin' && (
        <PinVerification onVerified={handlePinVerified} />
      )}
      {phase === 'splash' && shop && (
        <SplashScreen shopName={shop.shopName} />
      )}
      {phase === 'face-shape' && shop && (
        <FaceShapeGrid shopName={shop.shopName} onSelect={handleFaceShapeSelected} />
      )}
      {phase === 'hairstyle' && shop && selectedFaceShape && (
        <HairstyleCarousel
          faceShape={selectedFaceShape}
          shopName={shop.shopName}
          onBack={handleBackToFaceShape}
        />
      )}
    </>
  );
}
