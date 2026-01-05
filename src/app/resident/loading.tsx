'use client';

import { ResidentLoading as ResidentLoadingComponent } from '@/components/resident/ResidentLoading';

export default function ResidentLoading() {
  return <ResidentLoadingComponent message="Carregando..." fullScreen={false} />;
}
