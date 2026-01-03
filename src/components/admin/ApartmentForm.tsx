'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { apartmentSchema, type ApartmentInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface ApartmentFormProps {
  apartmentId?: string;
  initialValues?: Partial<ApartmentInput>;
  onSuccess?: () => void;
}

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Copy, Check } from 'lucide-react';

export function ApartmentForm({ apartmentId, initialValues, onSuccess }: ApartmentFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // State for Access Code Modal
  const [accessCode, setAccessCode] = useState<string | null>(null);
  const [showAccessCode, setShowAccessCode] = useState(false);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ApartmentInput>({
    resolver: zodResolver(apartmentSchema),
    defaultValues: initialValues,
  });

  const onSubmit = async (data: ApartmentInput) => {
    setIsLoading(true);
    setError(null);

    try {
      const url = apartmentId
        ? `/admin/api/apartments/${apartmentId}`
        : '/admin/api/apartments';

      const method = apartmentId ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!result.success) {
        setError(result.error || 'Erro ao salvar apartamento');
        return;
      }

      // If we have an access code (new apartment), show it
      if (result.data.accessCode && !apartmentId) {
        setAccessCode(result.data.accessCode);
        setShowAccessCode(true);
        return; // Don't redirect yet
      }

      finishSubmission();
    } catch (err) {
      setError('Erro ao processar requisição');
    } finally {
      setIsLoading(false);
    }
  };

  const finishSubmission = () => {
    if (onSuccess) {
      onSuccess();
    } else {
      router.push('/admin/apartments');
      router.refresh();
    }
  };

  const handleCopyCode = () => {
    if (accessCode) {
      navigator.clipboard.writeText(accessCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>
            {apartmentId ? 'Editar Apartamento' : 'Novo Apartamento'}
          </CardTitle>
          <CardDescription>
            {apartmentId
              ? 'Atualize as informações do apartamento'
              : 'Adicione um novo apartamento ao condomínio'}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {error && (
              <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-md border border-destructive/20">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                label="Número do Apartamento"
                error={errors.number?.message}
                required
                htmlFor="number"
              >
                <Input
                  id="number"
                  placeholder="101"
                  {...register('number')}
                  error={!!errors.number}
                  disabled={isLoading}
                />
              </FormField>

              <FormField
                label="Bloco"
                error={errors.block?.message}
                htmlFor="block"
              >
                <Input
                  id="block"
                  placeholder="A"
                  {...register('block')}
                  error={!!errors.block}
                  disabled={isLoading}
                />
              </FormField>
            </div>

            <FormField
              label="Nome do Morador"
              error={errors.residentName?.message}
              htmlFor="residentName"
            >
              <Input
                id="residentName"
                placeholder="João Silva"
                {...register('residentName')}
                error={!!errors.residentName}
                disabled={isLoading}
              />
            </FormField>

            <FormField
              label="Email do Morador"
              error={errors.residentEmail?.message}
              htmlFor="residentEmail"
            >
              <Input
                id="residentEmail"
                type="email"
                placeholder="joao@email.com"
                {...register('residentEmail')}
                error={!!errors.residentEmail}
                disabled={isLoading}
              />
              <p className="text-xs text-muted-foreground mt-1.5 flex items-start gap-1.5">
                <span>💡</span>
                <span>
                  <strong>Recomendado:</strong> Com o email cadastrado, o morador receberá notificações automáticas sempre que uma entrega chegar!
                </span>
              </p>
            </FormField>

            <FormField
              label="Telefone do Morador"
              error={errors.residentPhone?.message}
              htmlFor="residentPhone"
            >
              <Input
                id="residentPhone"
                type="tel"
                placeholder="(11) 98765-4321"
                {...register('residentPhone')}
                error={!!errors.residentPhone}
                disabled={isLoading}
              />
            </FormField>

            <div className="flex gap-4">
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Salvando...' : apartmentId ? 'Atualizar' : 'Cadastrar'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/admin/apartments')}
                disabled={isLoading}
              >
                Cancelar
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Dialog open={showAccessCode} onOpenChange={(open) => {
        if (!open) finishSubmission();
      }}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-2xl">✅ Apartamento Cadastrado!</DialogTitle>
            <DialogDescription className="text-base pt-2">
              O código de acesso foi gerado com sucesso e um email foi enviado automaticamente para o morador.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            {/* Access Code Display */}
            <div className="grid gap-3">
              <div className="flex items-center justify-center p-8 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl border-2 border-blue-200 shadow-inner">
                <span className="text-5xl font-mono font-bold tracking-[0.5em] text-primary">
                  {accessCode}
                </span>
              </div>
              <p className="text-sm text-muted-foreground text-center font-medium">
                Código de Acesso (6 dígitos)
              </p>
            </div>

            {/* Info Box */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 space-y-2">
              <div className="flex items-start gap-2">
                <span className="text-lg">📧</span>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-green-900">Email Enviado Automaticamente</p>
                  <p className="text-xs text-green-700 mt-1">
                    O morador receberá um email com o código de acesso e instruções para fazer login no portal.
                  </p>
                </div>
              </div>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-2">
              <p className="text-sm font-semibold text-blue-900">Como funciona:</p>
              <ul className="text-xs text-blue-700 space-y-1 ml-4 list-disc">
                <li>O morador usa seu email + código de acesso para fazer login</li>
                <li>Quando uma entrega chegar, ele receberá notificação por email</li>
                <li>Ele pode escanear o QR Code da encomenda para liberar a retirada</li>
              </ul>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-col gap-2">
            <Button
              type="button"
              className="w-full"
              size="lg"
              onClick={handleCopyCode}
              variant={copied ? "default" : "secondary"}
            >
              {copied ? (
                <>
                  <Check className="mr-2 h-5 w-5" />
                  Código Copiado!
                </>
              ) : (
                <>
                  <Copy className="mr-2 h-5 w-5" />
                  Copiar Código de Acesso
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="default"
              className="w-full"
              size="lg"
              onClick={() => finishSubmission()}
            >
              Concluir Cadastro
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
