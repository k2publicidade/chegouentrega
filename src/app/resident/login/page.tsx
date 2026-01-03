'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loginSchema, type LoginInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, User, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export default function ResidentLoginPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginInput>({
    resolver: zodResolver(loginSchema),
  });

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

      // Force refresh to update middleware state
      router.push('/resident');
      router.refresh();
    } catch (err) {
      setError('Ocorreu um erro inesperado.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-50 p-4 animate-fade-in">
      <div className="w-full max-w-md space-y-6">
        {/* Logo Header */}
        <div className="text-center space-y-2 animate-slide-down">
          <div className="flex justify-center">
            <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
              <Building2 className="h-9 w-9 text-primary-foreground" />
            </div>
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Chegou Entrega
          </h1>
          <p className="text-sm text-muted-foreground">
            Sistema de Gerenciamento de Entregas
          </p>
        </div>

        {/* Login Card */}
        <Card className="border-border/50 shadow-xl animate-slide-up">
          <CardHeader className="space-y-1 text-center pb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <User className="h-5 w-5 text-primary" />
              <CardTitle className="text-xl font-bold">
                Portal do Morador
              </CardTitle>
            </div>
            <CardDescription>
              Acesse suas entregas e notificações
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20 animate-slide-down flex items-start gap-2">
                  <span className="text-base">⚠️</span>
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
                  placeholder="seu@email.com"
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

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          © 2026 Chegou Entrega. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
}
