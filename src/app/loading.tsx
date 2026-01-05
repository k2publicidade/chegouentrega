'use client';

import { AnimatedLogo } from '@/components/ui/AnimatedLogo';

export default function RootLoading() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-blue-50 flex flex-col items-center justify-center">
      {/* Animated Logo */}
      <div className="w-32 h-32 md:w-40 md:h-40">
        <AnimatedLogo />
      </div>

      {/* Loading text */}
      <p className="mt-6 text-sm text-slate-500 animate-pulse">
        Carregando...
      </p>
    </div>
  );
}
