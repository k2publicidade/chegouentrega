'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import {
  Building2,
  User,
  ArrowRight,
  ArrowLeft,
  CheckCircle,
  Mail,
  Clock,
  Bell,
  QrCode,
  Copy,
  Check,
  AlertTriangle,
  Sparkles,
} from 'lucide-react';
import { registerAdmin } from '@/app/admin/register/actions';

// Schema para o formulário do admin
const adminFormSchema = z.object({
  condominiumName: z.string().min(3, 'Nome do condominio deve ter no minimo 3 caracteres'),
  adminName: z.string().min(3, 'Seu nome deve ter no minimo 3 caracteres'),
  email: z.string().email('Email invalido'),
  password: z.string().min(6, 'Senha deve ter no minimo 6 caracteres'),
});

type AdminFormInput = z.infer<typeof adminFormSchema>;

type Role = 'admin' | 'resident' | null;
type Step = 'role' | 'details' | 'confirmation';

// Template de email para morador enviar ao síndico
const EMAIL_TEMPLATE = `Olá,

Gostaria de sugerir o sistema "Chegou Entrega" para gerenciar as encomendas do nosso condomínio.

Principais benefícios:
✓ Notificações automáticas quando chega entrega
✓ QR Code para retirada segura
✓ Histórico completo de entregas
✓ Grátis para testar

Link para cadastro: ${typeof window !== 'undefined' ? window.location.origin : ''}/register

Atenciosamente,
[Seu nome]`;

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<Step>('role');
  const [role, setRole] = useState<Role>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [incompleteMessage, setIncompleteMessage] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [registrationResult, setRegistrationResult] = useState<{
    planName: string;
    trialEndDate: string;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
  } = useForm<AdminFormInput>({
    resolver: zodResolver(adminFormSchema),
  });

  const formValues = watch();

  // Calcula qual step estamos visualmente (1, 2 ou 3)
  const getStepNumber = () => {
    if (step === 'role') return 1;
    if (step === 'details') return 2;
    return 3;
  };

  const handleRoleSelect = (selectedRole: Role) => {
    setRole(selectedRole);
    setStep('details');
  };

  const handleBack = () => {
    if (step === 'details') {
      setStep('role');
      setRole(null);
      setError(null);
    }
  };

  const handleAdminSubmit = async (data: AdminFormInput) => {
    setIsLoading(true);
    setError(null);
    setIncompleteMessage(null);

    const formData = new FormData();
    formData.append('condominiumName', data.condominiumName);
    formData.append('adminName', data.adminName);
    formData.append('email', data.email);
    formData.append('password', data.password);

    try {
      const result = await registerAdmin(formData);

      // DIAGNÓSTICO: Log do resultado completo
      console.log('[REGISTER DEBUG] Result from registerAdmin:', JSON.stringify(result, null, 2));
      console.log('[REGISTER DEBUG] Result type:', typeof result);
      console.log('[REGISTER DEBUG] Has error?', 'error' in result);
      console.log('[REGISTER DEBUG] Has incompleteRegistration?', 'incompleteRegistration' in result);
      console.log('[REGISTER DEBUG] Has success?', 'success' in result);

      if ('error' in result) {
        console.log('[REGISTER DEBUG] Setting error:', result.error);
        setError(result.error);
      } else if ('incompleteRegistration' in result) {
        console.log('[REGISTER DEBUG] Setting incomplete message:', result.message);
        setIncompleteMessage(result.message);
      } else if ('success' in result) {
        console.log('[REGISTER DEBUG] Success! Moving to confirmation');
        setRegistrationResult({
          planName: result.planName,
          trialEndDate: result.trialEndDate,
        });
        setStep('confirmation');
      } else {
        // FALLBACK: Se nenhuma condição for atendida
        console.error('[REGISTER DEBUG] UNEXPECTED: Result does not match any expected type:', result);
        setError('Erro inesperado no processamento. Por favor, tente novamente.');
      }
    } catch (e) {
      console.error('[REGISTER DEBUG] Exception caught:', e);
      setError('Ocorreu um erro inesperado.');
    } finally {
      setIsLoading(false);
    }
  };

  const copyEmailTemplate = () => {
    navigator.clipboard.writeText(EMAIL_TEMPLATE);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Progress Bar Component
  const ProgressBar = () => (
    <div className="flex items-center justify-center gap-2 mb-8">
      {[1, 2, 3].map((num) => (
        <div key={num} className="flex items-center">
          <div
            className={`
              w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all
              ${getStepNumber() >= num
                ? 'bg-primary text-white'
                : 'bg-gray-200 text-gray-500'
              }
            `}
          >
            {getStepNumber() > num ? <Check className="h-4 w-4" /> : num}
          </div>
          {num < 3 && (
            <div
              className={`w-12 h-1 mx-1 rounded transition-all ${
                getStepNumber() > num ? 'bg-primary' : 'bg-gray-200'
              }`}
            />
          )}
        </div>
      ))}
      <span className="ml-2 text-sm text-muted-foreground">
        {getStepNumber()} de 3
      </span>
    </div>
  );

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 animate-fade-in">
      <div className="w-full max-w-2xl space-y-6">
        {/* Logo Header */}
        <div className="text-center space-y-2 animate-slide-down">
          <div className="flex justify-center mb-4">
            <Image
              src="/logo.webp"
              alt="Chegou Entrega"
              width={140}
              height={35}
              priority
              quality={90}
              className="max-w-[140px] h-auto w-auto"
            />
          </div>
        </div>

        {/* Progress Bar */}
        <ProgressBar />

        {/* STEP 1: Role Selection */}
        {step === 'role' && (
          <div className="space-y-4 animate-slide-up">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">Quem e voce?</h2>
              <p className="text-muted-foreground mt-1">Escolha seu perfil para continuar</p>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {/* Admin Card */}
              <button
                onClick={() => handleRoleSelect('admin')}
                className="group text-left"
              >
                <Card className="h-full border-2 border-transparent hover:border-primary/30 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center">
                      <div className="h-20 w-20 rounded-full bg-blue-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <Building2 className="h-10 w-10 text-blue-600" />
                      </div>
                      <h3 className="text-xl font-bold mb-2 group-hover:text-primary transition-colors">
                        Sindico / Admin
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Vou gerenciar as entregas do condominio
                      </p>
                      <ul className="text-xs text-left space-y-1 text-gray-600 w-full">
                        <li className="flex items-center gap-2">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Cadastrar apartamentos
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Registrar entregas
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          Enviar notificacoes
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </button>

              {/* Resident Card */}
              <button
                onClick={() => handleRoleSelect('resident')}
                className="group text-left"
              >
                <Card className="h-full border-2 border-transparent hover:border-emerald-300 transition-all duration-300 hover:shadow-xl hover:-translate-y-1 cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex flex-col items-center text-center">
                      <div className="h-20 w-20 rounded-full bg-emerald-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                        <User className="h-10 w-10 text-emerald-600" />
                      </div>
                      <h3 className="text-xl font-bold mb-2 group-hover:text-emerald-600 transition-colors">
                        Morador
                      </h3>
                      <p className="text-sm text-muted-foreground mb-4">
                        Vou receber minhas entregas
                      </p>
                      <ul className="text-xs text-left space-y-1 text-gray-600 w-full">
                        <li className="flex items-center gap-2">
                          <Bell className="h-3 w-3 text-emerald-500" />
                          Notificacoes de entrega
                        </li>
                        <li className="flex items-center gap-2">
                          <QrCode className="h-3 w-3 text-emerald-500" />
                          QR Code para retirada
                        </li>
                        <li className="flex items-center gap-2">
                          <Clock className="h-3 w-3 text-emerald-500" />
                          Historico completo
                        </li>
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              </button>
            </div>

            {/* Login Links */}
            <div className="text-center pt-4 text-sm text-muted-foreground">
              <p>Ja possui conta?{' '}
                <Link href="/admin/login" className="text-primary hover:underline">Login Admin</Link>
                {' '}ou{' '}
                <Link href="/resident/login" className="text-primary hover:underline">Login Morador</Link>
              </p>
            </div>
          </div>
        )}

        {/* STEP 2A: Admin Details */}
        {step === 'details' && role === 'admin' && (
          <Card className="animate-slide-up">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-xl">Dados do Condominio</CardTitle>
              <CardDescription>Configure em menos de 60 segundos</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Benefícios */}
              <div className="flex flex-wrap gap-2 justify-center mb-6">
                <span className="bg-green-100 text-green-800 text-xs px-3 py-1 rounded-full flex items-center gap-1">
                  <Sparkles className="h-3 w-3" /> Gratis por 30 dias
                </span>
                <span className="bg-blue-100 text-blue-800 text-xs px-3 py-1 rounded-full">
                  Sem cartao de credito
                </span>
              </div>

              {incompleteMessage && (
                <div className="bg-amber-50 text-amber-800 p-4 rounded-lg border border-amber-200 mb-4">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium">Cadastro Incompleto</p>
                      <p className="text-sm mt-1">{incompleteMessage}</p>
                      <Link href="/admin/forgot-password">
                        <Button variant="outline" size="sm" className="mt-2">
                          Recuperar Acesso
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              )}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSubmit(handleAdminSubmit)(e);
                }}
                className="space-y-4"
              >
                {error && (
                  <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20">
                    {error}
                  </div>
                )}

                <FormField
                  label="Nome do Condominio"
                  error={errors.condominiumName?.message}
                  required
                  htmlFor="condominiumName"
                >
                  <Input
                    id="condominiumName"
                    placeholder="Ex: Condominio Jardins"
                    {...register('condominiumName')}
                    error={!!errors.condominiumName}
                    disabled={isLoading}
                  />
                </FormField>

                <FormField
                  label="Seu Nome"
                  error={errors.adminName?.message}
                  required
                  htmlFor="adminName"
                >
                  <Input
                    id="adminName"
                    placeholder="Nome completo"
                    {...register('adminName')}
                    error={!!errors.adminName}
                    disabled={isLoading}
                  />
                </FormField>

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
                    placeholder="Minimo 6 caracteres"
                    {...register('password')}
                    error={!!errors.password}
                    disabled={isLoading}
                  />
                </FormField>

                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleBack}
                    disabled={isLoading}
                    className="flex-1"
                  >
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Voltar
                  </Button>
                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="flex-[2]"
                  >
                    {isLoading ? (
                      <>
                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                        Criando...
                      </>
                    ) : (
                      <>
                        Criar Conta
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* STEP 2B: Resident Info */}
        {step === 'details' && role === 'resident' && (
          <Card className="animate-slide-up">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-xl">Como funciona para moradores</CardTitle>
              <CardDescription>Entenda o processo em 4 passos</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Steps visuais */}
              <div className="grid gap-4">
                {[
                  { icon: Building2, text: 'Seu sindico cadastra o condominio', color: 'blue' },
                  { icon: User, text: 'Ele adiciona seu apartamento', color: 'indigo' },
                  { icon: Mail, text: 'Voce recebe o codigo por email', color: 'purple' },
                  { icon: Bell, text: 'Acessa e recebe notificacoes!', color: 'green' },
                ].map((item, idx) => (
                  <div key={idx} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                    <div className={`h-10 w-10 rounded-full bg-${item.color}-100 flex items-center justify-center flex-shrink-0`}>
                      <span className="text-lg font-bold text-gray-600">{idx + 1}</span>
                    </div>
                    <p className="text-sm text-gray-700">{item.text}</p>
                  </div>
                ))}
              </div>

              {/* Opções */}
              <div className="space-y-3 pt-4">
                <Link href="/resident/login">
                  <Button className="w-full gap-2" size="lg">
                    <Mail className="h-4 w-4" />
                    Ja tenho codigo de acesso
                  </Button>
                </Link>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t"></div>
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-muted-foreground">ou</span>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full gap-2"
                  size="lg"
                  onClick={copyEmailTemplate}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-green-500" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      Copiar email para enviar ao sindico
                    </>
                  )}
                </Button>

                <p className="text-xs text-center text-muted-foreground">
                  Envie o email copiado para seu sindico sugerindo o sistema
                </p>
              </div>

              <Button
                variant="ghost"
                onClick={handleBack}
                className="w-full"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            </CardContent>
          </Card>
        )}

        {/* STEP 3: Confirmation (Admin only) */}
        {step === 'confirmation' && registrationResult && (
          <Card className="animate-slide-up">
            <CardContent className="pt-8 pb-8">
              <div className="text-center space-y-6">
                <div className="flex justify-center">
                  <div className="h-20 w-20 rounded-full bg-green-100 flex items-center justify-center">
                    <CheckCircle className="h-10 w-10 text-green-600" />
                  </div>
                </div>

                <div>
                  <h2 className="text-2xl font-bold text-gray-900">🎉 Conta criada com sucesso!</h2>
                  <p className="text-muted-foreground mt-2">
                    Seu condominio <strong>{formValues.condominiumName}</strong> esta pronto
                  </p>
                </div>

                {/* Trial Info - DESTAQUE */}
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 border-2 border-green-200 rounded-xl p-6 max-w-md mx-auto">
                  <div className="flex items-center justify-center gap-2 mb-3">
                    <Sparkles className="h-5 w-5 text-green-600" />
                    <h3 className="font-bold text-green-900">Trial Gratuito Ativado!</h3>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-green-800">
                      <strong>Plano {registrationResult.planName}</strong> ativo por 7 dias
                    </p>
                    <p className="text-xs text-green-700">
                      Termina em:{' '}
                      <strong>
                        {new Date(registrationResult.trialEndDate).toLocaleDateString('pt-BR', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </strong>
                    </p>
                    <p className="text-xs text-green-600 mt-2">
                      ✅ Sem cartao de credito necessario
                      <br />
                      ✅ Cancele a qualquer momento
                      <br />
                      ✅ Acesso completo a todos os recursos
                    </p>
                  </div>
                </div>

                {/* Checklist de próximos passos */}
                <div className="bg-gray-50 rounded-lg p-6 text-left max-w-md mx-auto">
                  <h3 className="font-semibold mb-4">Proximos passos:</h3>
                  <ul className="space-y-3">
                    <li className="flex items-start gap-3">
                      <div className="h-6 w-6 rounded border-2 border-gray-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-gray-400">1</span>
                      </div>
                      <span className="text-sm">Adicionar primeiro apartamento</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="h-6 w-6 rounded border-2 border-gray-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-gray-400">2</span>
                      </div>
                      <span className="text-sm">Registrar primeira entrega</span>
                    </li>
                    <li className="flex items-start gap-3">
                      <div className="h-6 w-6 rounded border-2 border-gray-300 flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-xs text-gray-400">3</span>
                      </div>
                      <span className="text-sm">Explorar recursos do trial</span>
                    </li>
                  </ul>
                </div>

                {/* Social Proof */}
                <div className="bg-blue-50 rounded-lg p-4 max-w-md mx-auto">
                  <p className="text-sm text-blue-800 italic">
                    &quot;Reduzimos 80% do tempo gasto na portaria com gestao de entregas&quot;
                  </p>
                  <p className="text-xs text-blue-600 mt-2">— Joao Silva, Sindico em SP</p>
                </div>

                <Link href="/admin?firstLogin=true">
                  <Button size="lg" className="gap-2">
                    Acessar Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          © 2026 Chegou Entrega. Todos os direitos reservados.
        </p>
      </div>
    </div>
  );
}
