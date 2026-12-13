'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, ArrowRight, KeyRound, HelpCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

// Mensagens de erro mais amigáveis
const getErrorMessage = (error: string): { message: string; tip?: string } => {
  if (error.includes('inválido') || error.includes('invalido')) {
    return {
      message: 'Codigo nao encontrado',
      tip: 'Verifique se digitou corretamente ou solicite um novo codigo.'
    };
  }
  if (error.includes('6 dígitos') || error.includes('6 digitos')) {
    return {
      message: 'Codigo incompleto',
      tip: 'Digite todos os 6 digitos do seu codigo de acesso.'
    };
  }
  if (error.includes('conexão') || error.includes('conexao')) {
    return {
      message: 'Erro de conexao',
      tip: 'Verifique sua internet e tente novamente.'
    };
  }
  return { message: error };
};

export default function ResidentLoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [code, setCode] = useState(['', '', '', '', '', '']);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Focus first input on mount
  useEffect(() => {
    inputRefs.current[0]?.focus();
  }, []);

  const handleInputChange = (index: number, value: string) => {
    // Sanitize input: only keep numbers
    const sanitizedValue = value.replace(/\D/g, '').slice(0, 1);

    // If value was cleared
    if (!value) {
      const newCode = [...code];
      newCode[index] = '';
      setCode(newCode);
      return;
    }

    // Only process if we have a number
    if (!sanitizedValue) return;

    const newCode = [...code];
    newCode[index] = sanitizedValue;
    setCode(newCode);

    // Auto-advance
    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }

    // If filling the last digit, check if complete to potentially auto-submit
    // (Optional: we can leave it manual only for safety, but auto-submit is nice UX)
    if (index === 5) {
      // Small timeout to allow state update before potential submit
      setTimeout(() => {
        const fullCode = newCode.join('');
        if (fullCode.length === 6) {
          // Optional: Auto-submit or just focus button
          // handleSubmit(fullCode); 
          // For now, let's keep it manual to avoid "ghost submits" user complained about
        }
      }, 50);
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !code[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (pastedData.length === 6) {
      const newCode = pastedData.split('');
      setCode(newCode);
      handleSubmit(pastedData);
    }
  };

  const handleSubmit = async (accessCode: string) => {
    setIsLoading(true);
    setError(null);

    try {
      console.log('Attempting login with code:', accessCode); // Debug log
      const response = await fetch('/api/resident/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessCode }),
      });

      // Safely parse JSON
      let result;
      try {
        result = await response.json();
      } catch (parseError) {
        console.error('Failed to parse response:', parseError);
        throw new Error('Resposta inválida do servidor. Tente novamente.');
      }

      if (!result.success) {
        console.error('Login failed:', result);
        // Show detailed error if available, or fallback
        setError(result.error || result.details || 'Código inválido');
        // Do NOT clear code immediately to let user see what they typed
        // Do NOT auto-focus to prevent mobile keyboard from hiding the error
        return;
      }

      // Success - redirect to dashboard
      console.log('Login successful, redirecting to dashboard...');
      router.push('/resident');
      router.refresh();
    } catch (err: any) {
      console.error('Login exception:', err);
      setError(err.message || 'Erro de conexão. Verifique sua internet.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-paper ce-ruled p-6 animate-fade-in">
      <div className="w-full max-w-md space-y-6">
        {/* Logo Header */}
        <div className="text-center space-y-2 animate-slide-down">
          <div className="flex justify-center">
            <Image
              src="/logo.webp"
              alt="Chegou Entrega"
              width={160}
              height={40}
              priority
              quality={90}
              className="max-w-[160px] h-auto w-auto"
            />
          </div>
          <p className="text-sm text-muted-foreground">
            Sistema de Gerenciamento de Entregas
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-border/50 shadow-xl animate-slide-up">
          <CardHeader className="space-y-1 text-center pb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                <KeyRound className="h-6 w-6 text-primary" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold">
              Portal do Morador
            </CardTitle>
            <CardDescription className="text-base">
              Digite seu código de acesso de 6 dígitos
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {error && (() => {
                const { message, tip } = getErrorMessage(error);
                return (
                  <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20 animate-slide-down">
                    <div className="flex items-start gap-2">
                      <span className="text-base mt-0.5">❌</span>
                      <div>
                        <span className="font-medium">{message}</span>
                        {tip && <p className="text-xs mt-1 opacity-80">{tip}</p>}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {/* Code Input Grid */}
              <div className="mx-auto grid w-full max-w-[328px] grid-cols-6 gap-1.5 sm:gap-2" onPaste={handlePaste}>
                {code.map((digit, index) => (
                  <input
                    key={index}
                    ref={(el) => { inputRefs.current[index] = el; }}
                    type="text"
                    inputMode="numeric"
                    aria-label={`Dígito ${index + 1} do código`}
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleInputChange(index, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(index, e)}
                    disabled={isLoading}
                    className={`
                      min-w-0 w-full h-14 text-center text-2xl font-bold rounded-lg border-2
                      transition-all duration-200
                      focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary
                      ${digit ? 'border-primary bg-primary/5' : 'border-gray-300 bg-white'}
                      ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}
                      ${error ? 'border-destructive/50' : ''}
                    `}
                  />
                ))}
              </div>

              {/* Indicador de progresso */}
              <div className="text-center">
                <p className="text-xs text-muted-foreground">
                  {code.filter(d => d).length === 0 && 'Digite seu codigo de 6 digitos'}
                  {code.filter(d => d).length > 0 && code.filter(d => d).length < 6 && (
                    <>✓ {code.filter(d => d).length} digitos digitados · Faltam {6 - code.filter(d => d).length}</>
                  )}
                  {code.filter(d => d).length === 6 && (
                    <span className="text-primary font-medium">✓ Codigo completo! Clique em Acessar</span>
                  )}
                </p>
              </div>

              <Button
                type="button"
                onClick={() => handleSubmit(code.join(''))}
                className="w-full gap-2 h-12 text-base"
                disabled={isLoading || code.join('').length !== 6}
              >
                {isLoading ? (
                  <>
                    <div className="h-5 w-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Verificando...
                  </>
                ) : (
                  <>
                    <Package className="h-5 w-5" />
                    Acessar Minhas Entregas
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </div>

            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-border"></div>
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">ou</span>
              </div>
            </div>

            {/* Link to Admin Login */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                É um administrador?
              </p>
              <Link href="/admin/login">
                <Button variant="outline" className="w-full gap-2">
                  Acessar como Administrador
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Help Text com Link para Recuperacao */}
        <Card className="border-border/30 bg-blue-50/50 animate-fade-in">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <HelpCircle className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-blue-900 mb-1">Primeira vez aqui?</p>
                <p className="text-blue-700 text-xs mb-3">
                  O codigo foi enviado para seu email quando o sindico cadastrou seu apartamento. Verifique a caixa de spam!
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Link href="/resident/forgot-code">
                    <Button variant="outline" size="sm" className="w-full sm:w-auto text-xs">
                      Esqueci meu codigo
                    </Button>
                  </Link>
                  <p className="text-xs text-blue-600 self-center">
                    ou fale com a administracao
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          © 2026 Chegou Entrega. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
}
