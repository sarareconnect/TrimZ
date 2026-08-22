'use client';

import { useState } from 'react';
import PinVerification from './PinVerification';
import SplashScreen from './SplashScreen';
import FaceShapeGrid from './FaceShapeGrid';
import HairstyleCarousel from './HairstyleCarousel';
import type { FaceShape } from '@/lib/recommendations';

type Phase = 'pin' | 'splash' | 'face-shape' | 'hairstyle';

interface CustomerAppProps {
  shopName: string;
  slug: string;
}

export default function CustomerApp({ shopName, slug }: CustomerAppProps) {
  const [phase, setPhase] = useState<Phase>('pin');
  const [selectedFaceShape, setSelectedFaceShape] = useState<FaceShape | null>(null);

  const handlePinVerified = () => {
    setPhase('splash');
    setTimeout(() => setPhase('face-shape'), 1500);
  };

  const handleFaceShapeSelected = (shape: FaceShape) => {
    setSelectedFaceShape(shape);
    setPhase('hairstyle');
  };

  const handleBackToFaceShape = () => {
    setSelectedFaceShape(null);
    setPhase('face-shape');
  };

  return (
    <>
      {phase === 'pin' && (
        <PinVerification slug={slug} shopName={shopName} onVerified={handlePinVerified} />
      )}
      {phase === 'splash' && (
        <SplashScreen shopName={shopName} />
      )}
      {phase === 'face-shape' && (
        <FaceShapeGrid shopName={shopName} onSelect={handleFaceShapeSelected} />
      )}
      {phase === 'hairstyle' && selectedFaceShape && (
        <HairstyleCarousel
          faceShape={selectedFaceShape}
          shopName={shopName}
          onBack={handleBackToFaceShape}
        />
      )}
    </>
  );
}
