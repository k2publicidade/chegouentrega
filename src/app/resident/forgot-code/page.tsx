'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, ArrowLeft, CheckCircle, Phone } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const forgotCodeSchema = z.object({
  email: z.string().email('Digite um email valido'),
});

type ForgotCodeInput = z.infer<typeof forgotCodeSchema>;

export default function ForgotCodePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [emailSent, setEmailSent] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotCodeInput>({
    resolver: zodResolver(forgotCodeSchema),
  });

  const onSubmit = async (data: ForgotCodeInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/resident/forgot-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: data.email }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || 'Erro ao processar solicitacao');
        return;
      }

      setSuccess(true);
      setEmailSent(data.email);
    } catch (e) {
      console.error(e);
      setError('Erro de conexao. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="flex justify-center">
                <div className="h-16 w-16 rounded-full bg-green-100 flex items-center justify-center">
                  <CheckCircle className="h-8 w-8 text-green-600" />
                </div>
              </div>
              <h2 className="text-xl font-bold">Verifique seu Email!</h2>
              <p className="text-muted-foreground">
                Se o email <strong>{emailSent}</strong> estiver cadastrado no sistema,
                voce recebera um novo codigo de acesso.
              </p>
              <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800 text-left">
                <p className="font-medium mb-2">Dicas:</p>
                <ul className="list-disc list-inside space-y-1">
                  <li>Verifique sua caixa de spam</li>
                  <li>O email pode levar alguns minutos</li>
                  <li>O codigo anterior sera substituido</li>
                </ul>
              </div>
              <div className="pt-4">
                <Link href="/resident/login">
                  <Button className="w-full">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Voltar para Login
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 animate-fade-in">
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

        {/* Forgot Code Card */}
        <Card className="border-border/50 shadow-xl animate-slide-up">
          <CardHeader className="space-y-1 text-center pb-4">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Mail className="h-5 w-5 text-primary" />
              <CardTitle className="text-xl font-bold">
                Recuperar Codigo
              </CardTitle>
            </div>
            <CardDescription>
              Digite o email cadastrado no seu apartamento
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              {error && (
                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20">
                  {error}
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
                />
              </FormField>

              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Enviando...
                  </>
                ) : (
                  'Enviar Novo Codigo'
                )}
              </Button>
            </form>

            {/* Alternativa: Contato com Portaria */}
            <div className="mt-6 p-4 bg-muted/50 rounded-lg">
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-muted-foreground mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-foreground">Prefere falar com a portaria?</p>
                  <p className="text-muted-foreground mt-1">
                    Entre em contato com a administracao do seu condominio
                    para solicitar um novo codigo de acesso.
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 text-center">
              <Link
                href="/resident/login"
                className="text-sm text-muted-foreground hover:text-primary flex items-center justify-center gap-1"
              >
                <ArrowLeft className="h-4 w-4" />
                Voltar para Login
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
