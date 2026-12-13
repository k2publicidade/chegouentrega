'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { apartmentSchema, type ApartmentInput } from '@/lib/validators';
import { formatPhoneNumber, formatCEP, fetchAddressFromCEP, extractNumbers } from '@/lib/address';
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
  const [emailAccepted, setEmailAccepted] = useState(false);
  const [showAccessCode, setShowAccessCode] = useState(false);
  const [copied, setCopied] = useState(false);

  // State for CEP lookup
  const [cepLoading, setCepLoading] = useState(false);
  const [cepError, setCepError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    setValue,
  } = useForm<ApartmentInput>({
    resolver: zodResolver(apartmentSchema),
    defaultValues: initialValues,
  });

  // Watch CEP field changes for auto-fill
  const cepValue = useWatch({ control, name: 'cep' });

  // Auto-fill address when CEP is complete
  useEffect(() => {
    const fetchAddress = async () => {
      if (!cepValue) {
        setCepError(null);
        return;
      }

      const cleanCEP = extractNumbers(cepValue);

      // Only fetch when CEP has exactly 8 digits
      if (cleanCEP.length !== 8) {
        setCepError(null);
        return;
      }

      setCepLoading(true);
      setCepError(null);

      try {
        const addressData = await fetchAddressFromCEP(cepValue);

        if (!addressData) {
          setCepError('CEP não encontrado. Verifique o valor digitado.');
          return;
        }

        // Auto-fill address fields
        setValue('street', addressData.street, { shouldValidate: true });
        setValue('neighborhood', addressData.neighborhood, { shouldValidate: true });
        if (!apartmentId) {
          // Only set city/state if creating new (they might differ on edit)
          // For now, we don't have city/state fields, but neighborhood is being filled
        }
      } catch (err) {
        setCepError('Erro ao buscar endereço. Tente novamente.');
        console.error('CEP lookup error:', err);
      } finally {
        setCepLoading(false);
      }
    };

    fetchAddress();
  }, [cepValue, setValue, apartmentId]);

  // Handle phone number masking
  const handlePhoneChange = (value: string) => {
    const masked = formatPhoneNumber(value);
    setValue('residentPhone', masked, { shouldValidate: false });
  };

  // Handle CEP masking
  const handleCepChange = (value: string) => {
    const masked = formatCEP(value);
    setValue('cep', masked, { shouldValidate: false });
  };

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
      if (result.data.accessCode && (!apartmentId || result.codeChanged)) {
        setEmailAccepted(result.emailAccepted === true);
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
              description="Formato: (XX) XXXXX-XXXX - A máscara será aplicada automaticamente"
            >
              <Input
                id="residentPhone"
                type="tel"
                placeholder="(11) 98765-4321"
                {...register('residentPhone')}
                onChange={(e) => handlePhoneChange(e.target.value)}
                error={!!errors.residentPhone}
                disabled={isLoading}
              />
            </FormField>

            {/* Address Section */}
            <div className="space-y-4 pt-4 border-t">
              <div>
                <h3 className="text-sm font-bold text-gray-700">Endereço do Apartamento</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Opcional: Preencha para melhorar a precisão do Smart Scan
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <FormField
                  label="Rua/Avenida"
                  error={errors.street?.message}
                  htmlFor="street"
                  className="md:col-span-2"
                >
                  <Input
                    id="street"
                    placeholder="Rua das Flores"
                    {...register('street')}
                    error={!!errors.street}
                    disabled={isLoading}
                  />
                </FormField>

                <FormField
                  label="Número"
                  error={errors.streetNumber?.message}
                  htmlFor="streetNumber"
                >
                  <Input
                    id="streetNumber"
                    placeholder="123"
                    {...register('streetNumber')}
                    error={!!errors.streetNumber}
                    disabled={isLoading}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  label="Bairro"
                  error={errors.neighborhood?.message}
                  htmlFor="neighborhood"
                >
                  <Input
                    id="neighborhood"
                    placeholder="Centro"
                    {...register('neighborhood')}
                    error={!!errors.neighborhood}
                    disabled={isLoading}
                  />
                </FormField>

                <FormField
                  label="CEP"
                  error={errors.cep?.message || cepError || undefined}
                  htmlFor="cep"
                  description={cepLoading ? '🔍 Buscando endereço...' : 'Formato: XXXXX-XXX - A máscara será aplicada automaticamente'}
                >
                  <div className="relative">
                    <Input
                      id="cep"
                      placeholder="12345-678"
                      {...register('cep')}
                      onChange={(e) => handleCepChange(e.target.value)}
                      error={!!errors.cep || !!cepError}
                      disabled={isLoading}
                      maxLength={9}
                    />
                    {cepLoading && (
                      <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                        <div className="animate-spin h-4 w-4 border-2 border-slate-300 border-t-blue-600 rounded-full" />
                      </div>
                    )}
                  </div>
                </FormField>
              </div>

              <FormField
                label="Complemento"
                error={errors.complement?.message}
                htmlFor="complement"
              >
                <Input
                  id="complement"
                  placeholder="Próximo ao mercado"
                  {...register('complement')}
                  error={!!errors.complement}
                  disabled={isLoading}
                />
              </FormField>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row [&>button]:min-h-11">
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
        <DialogContent className="w-[calc(100%-1.5rem)] max-h-[90dvh] grid-cols-1 overflow-y-auto overscroll-contain rounded-xl p-4 sm:p-6 sm:max-w-lg">
          <DialogHeader className="pr-8 text-left">
            <DialogTitle className="text-2xl">{apartmentId ? 'Acesso atualizado' : 'Apartamento cadastrado'}</DialogTitle>
            <DialogDescription className="text-base pt-2">
              Este código é pessoal. Compartilhe apenas com o morador responsável.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Access Code Display - Premium Ticket Style */}
            <div className="relative group">
              <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative flex flex-col items-center justify-center p-6 md:p-8 bg-white border border-blue-100 rounded-2xl shadow-uplift overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-400 via-indigo-500 to-blue-400" />

                <p className="text-xs font-black uppercase tracking-widest text-slate-400 mb-2">Código de Acesso</p>
                <span className="text-3xl sm:text-4xl md:text-5xl font-black font-mono tracking-[0.2em] md:tracking-[0.3em] text-slate-900 leading-tight text-center w-full break-all">
                  {accessCode}
                </span>

                <div className="mt-4 flex items-center gap-2 text-xs font-bold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                  Ativo e Pronto para Uso
                </div>
              </div>
            </div>

            {/* Info Grid - Stacked on Mobile */}
            <div className="grid gap-3">
              <div className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 flex gap-4 items-start">
                <div className="h-10 w-10 bg-emerald-100 rounded-xl flex items-center justify-center shrink-0">
                  <span className="text-xl">📧</span>
                </div>
                <div>
                  <p className="text-sm font-black text-emerald-900">{emailAccepted ? 'Convite enviado' : 'Entregue o código ao morador'}</p>
                  <p className="text-xs font-medium text-emerald-700/80 leading-relaxed mt-1">
                    {emailAccepted ? 'Se o e-mail não chegar, confira o endereço cadastrado e a pasta de spam.' : 'O envio por e-mail não foi confirmado. Oriente o morador a usar o código no portal.'}
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex gap-4 items-start">
                <div className="h-10 w-10 bg-slate-100 rounded-xl flex items-center justify-center shrink-0">
                  <span className="text-xl">💡</span>
                </div>
                <div>
                  <p className="text-sm font-black text-slate-900">Próximos Passos</p>
                  <p className="text-xs font-medium text-slate-500 leading-relaxed mt-1">
                    Assim que o morador fizer o primeiro login, ele poderá visualizar entregas e liberar a portaria via QR Code.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="flex-col sm:flex-col sm:space-x-0 gap-2 [&>button]:h-auto [&>button]:min-h-11 [&>button]:whitespace-normal">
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
