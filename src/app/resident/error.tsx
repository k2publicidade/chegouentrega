'use client';

import { useEffect } from 'react';
import { AlertTriangle, RefreshCw, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ResidentError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log error to console in development
    console.error('Resident Portal Error:', error);

    // TODO: Log to error monitoring service (Sentry, LogRocket, etc.)
  }, [error]);

  const handleLogout = async () => {
    try {
      await fetch('/api/resident/auth/logout', { method: 'POST' });
      window.location.href = '/resident/login';
    } catch {
      window.location.href = '/resident/login';
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-slate-50 to-slate-100"
      role="alert"
      aria-live="assertive"
    >
      <div className="w-full max-w-md space-y-6">
        {/* Error Icon */}
        <div className="flex justify-center">
          <div className="h-16 w-16 rounded-full bg-rose-100 flex items-center justify-center">
            <AlertTriangle
              className="h-8 w-8 text-rose-600"
              aria-hidden="true"
            />
          </div>
        </div>

        {/* Error Content */}
        <div className="text-center space-y-3">
          <h1 className="text-3xl font-black text-slate-900">
            Ops! Algo deu errado
          </h1>
          <p className="text-slate-600 font-medium">
            Ocorreu um erro ao carregar suas informações. Tente novamente ou faça login novamente.
          </p>
        </div>

        {/* Development Error Details */}
        {process.env.NODE_ENV === 'development' && (
          <details className="rounded-lg border border-slate-200 bg-white p-4">
            <summary className="cursor-pointer font-bold text-slate-700 hover:text-slate-900 select-none">
              📋 Detalhes do erro (desenvolvimento)
            </summary>
            <div className="mt-3 space-y-2">
              <pre className="p-3 bg-slate-50 rounded text-xs overflow-auto max-h-48 whitespace-pre-wrap font-mono text-slate-700">
                {error.message}
                {error.stack && `\n\n${error.stack}`}
              </pre>
              {error.digest && (
                <p className="text-xs text-slate-400 font-mono">
                  Digest: {error.digest}
                </p>
              )}
            </div>
          </details>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col gap-3">
          <Button
            onClick={() => reset()}
            className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-2xl flex items-center justify-center gap-2 transition-all tap-feedback"
            aria-label="Tentar carregar a página novamente"
          >
            <RefreshCw className="h-5 w-5" />
            Tentar novamente
          </Button>

          <Button
            variant="outline"
            onClick={handleLogout}
            className="w-full h-12 border-slate-200 font-bold rounded-2xl flex items-center justify-center gap-2 transition-all tap-feedback"
            aria-label="Fazer logout e retornar ao login"
          >
            <LogOut className="h-5 w-5" />
            Sair
          </Button>
        </div>

        {/* Support Message */}
        <div className="text-center">
          <p className="text-xs text-slate-500 font-medium">
            Se o problema persistir, entre em contato com o suporte.
          </p>
        </div>
      </div>
    </div>
  );
}
