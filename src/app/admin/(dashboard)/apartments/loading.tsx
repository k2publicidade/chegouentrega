'use client';

import { AnimatedLogo } from '@/components/ui/AnimatedLogo';

export default function ApartmentsLoading() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center">
      {/* Animated Logo */}
      <div className="w-24 h-24 md:w-32 md:h-32">
        <AnimatedLogo />
      </div>

      {/* Loading text */}
      <p className="mt-4 text-sm text-slate-500 animate-pulse">
        Carregando apartamentos...
      </p>
    </div>
  );
}
