'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ShieldCheck, ArrowRight, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

function AdminLoginContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Verificar parametros de sucesso da URL
  const registered = searchParams.get('registered');
  const passwordReset = searchParams.get('passwordReset');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

  // Check if user is already logged in and is an admin
  useEffect(() => {
    const checkExistingSession = async () => {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();

        if (user) {
          // User is authenticated, check if they are an admin via API
          const response = await fetch('/admin/api/auth/check');
          if (response.ok) {
            const data = await response.json();
            if (data.isAdmin) {
              // User is a valid admin, redirect to dashboard
              router.push('/admin');
              router.refresh();
              return;
            }
          }
          // User is authenticated but not an admin - sign them out to prevent confusion
          await supabase.auth.signOut();
        }
      } catch (err) {
        console.error('Session check error:', err);
      } finally {
        setCheckingSession(false);
      }
    };

    checkExistingSession();
  }, [router]);

  const onSubmit = async (data: LoginInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const supabase = createClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: data.email,
        password: data.password,
      });

      if (signInError) {
        setError(signInError.message || 'Falha no login');
        return;
      }

      // Check if user is an admin
      const response = await fetch('/admin/api/auth/check');
      if (response.ok) {
        const checkData = await response.json();
        if (checkData.isAdmin) {
          // User is a valid admin, redirect to dashboard
          router.push('/admin');
          router.refresh();
          return;
        }
      }

      // User authenticated but not an admin
      await supabase.auth.signOut();
      setError('Este email não está registrado como administrador. Entre em contato com o suporte.');
    } catch (err) {
      setError('Ocorreu um erro inesperado.');
    } finally {
      setIsLoading(false);
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground">Verificando sessão...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-6 animate-fade-in">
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
              <ShieldCheck className="h-5 w-5 text-primary" />
              <CardTitle className="text-xl font-bold">
                Painel Administrativo
              </CardTitle>
            </div>
            <CardDescription>
              Entre com suas credenciais de administrador
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Mensagens de sucesso */}
            {registered === 'true' && (
              <div className="bg-green-50 text-green-800 text-sm p-3 rounded-lg border border-green-200 mb-4 flex items-start gap-2">
                <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>Cadastro realizado com sucesso! Faca login para continuar.</span>
              </div>
            )}

            {passwordReset === 'true' && (
              <div className="bg-green-50 text-green-800 text-sm p-3 rounded-lg border border-green-200 mb-4 flex items-start gap-2">
                <CheckCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                <span>Senha alterada com sucesso! Faca login com sua nova senha.</span>
              </div>
            )}

            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20 animate-slide-down flex items-start gap-2">
                  <span className="text-base">&#9888;&#65039;</span>
                  <span>{error}</span>
                </div>
              )}

              <FormField
                label="Email"
                error={errors.email?.message}
                required
                htmlFor="email"
              >
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@condominio.com"
                  {...register('email')}
                  error={!!errors.email}
                  disabled={isLoading}
                  className="transition-smooth"
                />
              </FormField>

              <FormField
                label="Senha"
                error={errors.password?.message}
                required
                htmlFor="password"
              >
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  {...register('password')}
                  error={!!errors.password}
                  disabled={isLoading}
                  className="transition-smooth"
                />
              </FormField>

              <Button
                type="submit"
                className="w-full gap-2 transition-smooth hover:gap-3"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Entrando...
                  </>
                ) : (
                  <>
                    Entrar
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </Button>
            </form>

            {/* Link para recuperacao de senha - movido para fora do form */}
            <div className="text-center mt-4">
              <Link
                href="/admin/forgot-password"
                className="inline-block py-1 px-4 text-sm text-muted-foreground hover:text-primary transition-colors cursor-pointer relative z-10"
              >
                Esqueceu sua senha?
              </Link>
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

            {/* Link to Resident Login */}
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                É um morador?
              </p>
              <Link href="/resident/login">
                <Button variant="outline" className="w-full gap-2">
                  Acessar como Morador
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          2026 Chegou Entrega. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
          <p className="text-muted-foreground">Carregando...</p>
        </div>
      </div>
    }>
      <AdminLoginContent />
    </Suspense>
  );
}
