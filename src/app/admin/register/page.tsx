'use client';

import { useState, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { adminRegisterSchema, type AdminRegisterInput } from '@/lib/validators';
import { registerAdmin } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { PlanSelector } from '@/components/onboarding/PlanSelector';
import { Building2, ArrowRight, UserPlus, AlertTriangle, Check, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';
import type { BillingPeriod } from '@/components/pricing/BillingPeriodToggle';

type Step = 'details' | 'plan' | 'creating';

interface Plan {
  id: string;
  name: string;
  description: string;
  monthlyPrice: number;
  semiannualPrice: number | null;
  annualPrice: number;
  maxApartments: number;
  maxAdmins: number;
  features: string[];
}

export default function RegisterPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [currentStep, setCurrentStep] = useState<Step>('details');
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [plans, setPlans] = useState<Plan[]>([]);
    const [selectedPlanId, setSelectedPlanId] = useState<string | undefined>();
    const [selectedBillingPeriod, setSelectedBillingPeriod] = useState<BillingPeriod>('monthly');
    const [condominiumId, setCondominiumId] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
        getValues,
    } = useForm<AdminRegisterInput>({
        resolver: zodResolver(adminRegisterSchema),
    });

    // Check for pre-selected plan from URL
    useEffect(() => {
        const planParam = searchParams?.get('plan');
        const periodParam = searchParams?.get('period') as BillingPeriod;

        if (planParam) {
          setSelectedPlanId(planParam);
        }
        if (periodParam && ['monthly', 'semiannual', 'annual'].includes(periodParam)) {
          setSelectedBillingPeriod(periodParam);
        }
    }, [searchParams]);

    // Fetch plans when reaching plan selection step
    useEffect(() => {
        if (currentStep === 'plan' && plans.length === 0) {
            fetchPlans();
        }
    }, [currentStep]);

    const fetchPlans = async () => {
        try {
            const response = await fetch('/api/plans');
            if (!response.ok) throw new Error('Failed to fetch plans');
            const data = await response.json();
            setPlans(data);

            // Pre-select Pro plan if none selected
            if (!selectedPlanId && data.length > 0) {
                const middleIndex = Math.floor(data.length / 2);
                setSelectedPlanId(data[middleIndex].id);
            }
        } catch (err) {
            console.error('Error fetching plans:', err);
            setError('Erro ao carregar planos. Por favor, recarregue a página.');
        }
    };

    const onStepOneSubmit = async (data: AdminRegisterInput) => {
        // Just move to next step
        setError(null);
        setCurrentStep('plan');
    };

    const onPlanSelect = (planId: string, billingPeriod: BillingPeriod) => {
        setSelectedPlanId(planId);
        setSelectedBillingPeriod(billingPeriod);
    };

    const handleStartTrial = async () => {
        if (!selectedPlanId) {
            setError('Por favor, selecione um plano');
            return;
        }

        setCurrentStep('creating');
        setIsLoading(true);
        setError(null);

        const formValues = getValues();
        const formData = new FormData();
        formData.append('condominiumName', formValues.condominiumName);
        formData.append('adminName', formValues.adminName);
        formData.append('email', formValues.email);
        formData.append('password', formValues.password);

        try {
            // Step 1: Register admin and create condominium
            const registerResult = await registerAdmin(formData);

            if ('error' in registerResult) {
                setError(registerResult.error);
                setCurrentStep('details');
                return;
            } else if ('incompleteRegistration' in registerResult) {
                setError(registerResult.message);
                setCurrentStep('details');
                return;
            }

            // Step 2: Create Stripe checkout session
            const checkoutResponse = await fetch('/api/admin/checkout/create', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    planId: selectedPlanId,
                    billingPeriod: selectedBillingPeriod,
                    mode: 'subscription',
                }),
            });

            if (!checkoutResponse.ok) {
                const errorData = await checkoutResponse.json();
                throw new Error(errorData.error || 'Erro ao criar checkout');
            }

            const checkoutData = await checkoutResponse.json();

            // Step 3: Redirect to Stripe Checkout
            if (checkoutData.url) {
                window.location.href = checkoutData.url;
            } else {
                throw new Error('URL de checkout não retornada');
            }
        } catch (e) {
            console.error(e);
            setError(e instanceof Error ? e.message : 'Ocorreu um erro inesperado.');
            setCurrentStep('plan');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 animate-fade-in">
            <div className="w-full max-w-4xl space-y-6">
                {/* Logo Header */}
                <div className="text-center space-y-2 animate-slide-down">
                    <div className="flex justify-center">
                        <div className="h-16 w-16 rounded-2xl bg-primary flex items-center justify-center shadow-lg">
                            <Building2 className="h-9 w-9 text-primary-foreground" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                        CondomTrack
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        {currentStep === 'details' && 'Configuração Inicial do Condomínio'}
                        {currentStep === 'plan' && 'Escolha seu Plano'}
                        {currentStep === 'creating' && 'Criando sua Conta'}
                    </p>
                </div>

                {/* Progress Steps */}
                <div className="flex items-center justify-center gap-4">
                    <div className={`flex items-center gap-2 ${currentStep === 'details' ? 'text-primary' : 'text-muted-foreground'}`}>
                        <div className={`rounded-full w-8 h-8 flex items-center justify-center ${currentStep !== 'details' ? 'bg-green-600 text-white' : 'bg-primary text-primary-foreground'}`}>
                            {currentStep !== 'details' ? <Check className="h-5 w-5" /> : '1'}
                        </div>
                        <span className="text-sm font-medium hidden sm:inline">Dados</span>
                    </div>
                    <div className="h-0.5 w-12 bg-border" />
                    <div className={`flex items-center gap-2 ${currentStep === 'plan' ? 'text-primary' : currentStep === 'creating' ? 'text-green-600' : 'text-muted-foreground'}`}>
                        <div className={`rounded-full w-8 h-8 flex items-center justify-center ${currentStep === 'creating' ? 'bg-green-600 text-white' : currentStep === 'plan' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                            {currentStep === 'creating' ? <Check className="h-5 w-5" /> : '2'}
                        </div>
                        <span className="text-sm font-medium hidden sm:inline">Plano</span>
                    </div>
                    <div className="h-0.5 w-12 bg-border" />
                    <div className={`flex items-center gap-2 ${currentStep === 'creating' ? 'text-primary' : 'text-muted-foreground'}`}>
                        <div className={`rounded-full w-8 h-8 flex items-center justify-center ${currentStep === 'creating' ? 'bg-primary text-primary-foreground' : 'bg-muted'}`}>
                            3
                        </div>
                        <span className="text-sm font-medium hidden sm:inline">Trial</span>
                    </div>
                </div>

                {/* Error Display */}
                {error && (
                    <div className="rounded-lg bg-red-50 border border-red-200 p-4 flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                        <p className="text-sm text-red-900">{error}</p>
                    </div>
                )}

                {/* Step 1: Registration Details */}
                {currentStep === 'details' && (
                    <Card className="border-border/50 shadow-xl animate-slide-up">
                        <CardHeader className="space-y-1 text-center pb-4">
                            <div className="flex items-center justify-center gap-2 mb-2">
                                <UserPlus className="h-5 w-5 text-primary" />
                                <CardTitle className="text-xl font-bold">
                                    Cadastrar Condomínio
                                </CardTitle>
                            </div>
                            <CardDescription>
                                Crie sua conta de administrador e registre seu condomínio
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSubmit(onStepOneSubmit)} className="space-y-4">
                                <FormField
                                    label="Nome do Condomínio"
                                    error={errors.condominiumName?.message}
                                    required
                                >
                                    <Input
                                        {...register('condominiumName')}
                                        placeholder="Ex: Edifício Sol Nascente"
                                        disabled={isLoading}
                                    />
                                </FormField>

                                <FormField
                                    label="Seu Nome"
                                    error={errors.adminName?.message}
                                    required
                                >
                                    <Input
                                        {...register('adminName')}
                                        placeholder="Ex: João Silva"
                                        disabled={isLoading}
                                    />
                                </FormField>

                                <FormField
                                    label="Email"
                                    error={errors.email?.message}
                                    required
                                >
                                    <Input
                                        {...register('email')}
                                        type="email"
                                        placeholder="seu@email.com"
                                        disabled={isLoading}
                                    />
                                </FormField>

                                <FormField
                                    label="Senha"
                                    error={errors.password?.message}
                                    required
                                >
                                    <Input
                                        {...register('password')}
                                        type="password"
                                        placeholder="••••••••"
                                        disabled={isLoading}
                                    />
                                </FormField>

                                <Button type="submit" className="w-full" size="lg" disabled={isLoading}>
                                    Continuar
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>

                                <p className="text-sm text-center text-muted-foreground">
                                    Já tem uma conta?{' '}
                                    <Link href="/admin/login" className="text-primary hover:underline font-medium">
                                        Fazer login
                                    </Link>
                                </p>
                            </form>
                        </CardContent>
                    </Card>
                )}

                {/* Step 2: Plan Selection */}
                {currentStep === 'plan' && (
                    <Card className="border-border/50 shadow-xl animate-slide-up">
                        <CardContent className="pt-6">
                            {plans.length > 0 ? (
                                <PlanSelector
                                    plans={plans}
                                    selectedPlanId={selectedPlanId}
                                    selectedBillingPeriod={selectedBillingPeriod}
                                    onPlanSelect={onPlanSelect}
                                />
                            ) : (
                                <div className="flex items-center justify-center py-12">
                                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                                </div>
                            )}

                            <div className="flex gap-3 mt-6">
                                <Button
                                    variant="outline"
                                    onClick={() => setCurrentStep('details')}
                                    disabled={isLoading}
                                >
                                    <ArrowLeft className="mr-2 h-4 w-4" />
                                    Voltar
                                </Button>
                                <Button
                                    className="flex-1"
                                    onClick={handleStartTrial}
                                    disabled={!selectedPlanId || isLoading}
                                    size="lg"
                                >
                                    Começar Trial Grátis (Cartão necessário)
                                    <ArrowRight className="ml-2 h-4 w-4" />
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                )}

                {/* Step 3: Creating Account */}
                {currentStep === 'creating' && (
                    <Card className="border-border/50 shadow-xl animate-slide-up">
                        <CardContent className="py-12">
                            <div className="flex flex-col items-center text-center space-y-4">
                                <div className="relative">
                                    <div className="h-16 w-16 rounded-full bg-primary/10 flex items-center justify-center">
                                        <Loader2 className="h-8 w-8 text-primary animate-spin" />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <h3 className="text-xl font-bold">Criando sua Conta...</h3>
                                    <p className="text-muted-foreground">
                                        Estamos configurando tudo para você. Isso levará apenas alguns segundos.
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <Check className="h-4 w-4 text-green-600" />
                                        <span>Conta criada</span>
                                    </div>
                                    <span>•</span>
                                    <div className="flex items-center gap-2">
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        <span>Iniciando trial...</span>
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}
