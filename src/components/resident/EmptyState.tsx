'use client';

import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Package, History, Bell, PartyPopper } from 'lucide-react';

interface EmptyStateProps {
  hasHistory?: boolean;
  onViewHistory?: () => void;
}

export function EmptyState({ hasHistory = false, onViewHistory }: EmptyStateProps) {
  return (
    <Card className="border-2 border-dashed border-gray-200">
      <CardContent className="p-8 sm:p-12 text-center">
        {/* Animação do ícone */}
        <div className="relative inline-block mb-6">
          <div className="text-6xl animate-bounce">📪</div>
          <div className="absolute -top-2 -right-2 text-2xl animate-pulse">
            <PartyPopper className="h-6 w-6 text-yellow-500" />
          </div>
        </div>

        <h3 className="text-xl font-bold text-gray-700 mb-2">
          Caixa de correio vazia!
        </h3>
        <p className="text-gray-500 mb-6">
          Voce esta em dia com suas entregas 🎉
        </p>

        {/* Call to actions alternativos */}
        <div className="bg-blue-50 p-4 rounded-lg inline-block max-w-md">
          <p className="text-sm text-blue-900 mb-3 flex items-center justify-center gap-2">
            <span className="text-lg">💡</span>
            <strong>Dica:</strong> Explore os recursos!
          </p>
          <div className="flex flex-col sm:flex-row gap-2 justify-center">
            {hasHistory && onViewHistory && (
              <Button variant="outline" size="sm" onClick={onViewHistory} className="gap-2">
                <History className="h-4 w-4" />
                Ver Historico
              </Button>
            )}
            <Button variant="outline" size="sm" className="gap-2" disabled>
              <Bell className="h-4 w-4" />
              Notificacoes Ativas
            </Button>
          </div>
        </div>

        {/* Mensagem motivacional */}
        <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-lg max-w-sm mx-auto">
          <p className="text-sm text-purple-700 italic">
            &quot;Continue retirando suas entregas rapidamente para subir de nivel!&quot;
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
