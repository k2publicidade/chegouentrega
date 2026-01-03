'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { residentRegisterSchema, type ResidentRegisterInput } from '@/lib/validators';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { User, ArrowRight, Home } from 'lucide-react';
import Link from 'next/link';

export default function ResidentRegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResidentRegisterInput>({
        resolver: zodResolver(residentRegisterSchema),
    });

    const onSubmit = async (data: ResidentRegisterInput) => {
        setIsLoading(true);
        setError(null);

        try {
            // TODO: Implement actual registration logic when API is ready
            console.log("Registering resident:", data);
            await new Promise(resolve => setTimeout(resolve, 1500)); // Mock delay

            // Mock success
            router.push('/resident/login?registered=true');
        } catch (e) {
            setError('Ocorreu um erro inesperado.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-red-50 p-4 animate-fade-in">
            <div className="w-full max-w-md space-y-6">
                {/* Logo Header */}
                <div className="text-center space-y-2 animate-slide-down">
                    <div className="flex justify-center">
                        <div className="h-16 w-16 rounded-2xl bg-purple-600 flex items-center justify-center shadow-lg">
                            <User className="h-9 w-9 text-white" />
                        </div>
                    </div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                        Chegou Entrega
                    </h1>
                    <p className="text-sm text-muted-foreground">
                        Cadastro de Morador
                    </p>
                </div>

                {/* Register Card */}
                <Card className="border-border/50 shadow-xl animate-slide-up">
                    <CardHeader className="space-y-1 text-center pb-4">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <Home className="h-5 w-5 text-purple-600" />
                            <CardTitle className="text-xl font-bold">
                                Criar Conta
                            </CardTitle>
                        </div>
                        <CardDescription>
                            Preencha seus dados para receber notificações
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
                                label="Nome Completo"
                                error={errors.name?.message}
                                required
                                htmlFor="name"
                            >
                                <Input
                                    id="name"
                                    placeholder="Seu nome completo"
                                    {...register('name')}
                                    error={!!errors.name}
                                    disabled={isLoading}
                                    className="transition-smooth focus:border-purple-500 focus:ring-purple-500"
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
                                    placeholder="seu@email.com"
                                    {...register('email')}
                                    error={!!errors.email}
                                    disabled={isLoading}
                                    className="transition-smooth focus:border-purple-500 focus:ring-purple-500"
                                />
                            </FormField>

                            <FormField
                                label="Telefone (WhatsApp)"
                                error={errors.phone?.message}
                                required
                                htmlFor="phone"
                            >
                                <Input
                                    id="phone"
                                    placeholder="(11) 99999-9999"
                                    {...register('phone')}
                                    error={!!errors.phone}
                                    disabled={isLoading}
                                    className="transition-smooth focus:border-purple-500 focus:ring-purple-500"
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
                                    placeholder="Mínimo 6 caracteres"
                                    {...register('password')}
                                    error={!!errors.password}
                                    disabled={isLoading}
                                    className="transition-smooth focus:border-purple-500 focus:ring-purple-500"
                                />
                            </FormField>

                            {/* Condominium Selection - Placeholder for MVP */}
                            <div className="space-y-2 pt-2 border-t text-sm">
                                <p className="font-medium text-gray-700">Onde você mora?</p>
                                <p className="text-xs text-muted-foreground">
                                    No momento, a vinculação com o condomínio é feita após o cadastro ou por convite do síndico.
                                </p>
                            </div>

                            <Button
                                type="submit"
                                className="w-full gap-2 transition-smooth hover:gap-3 bg-purple-600 hover:bg-purple-700"
                                disabled={isLoading}
                            >
                                {isLoading ? (
                                    <>
                                        <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Criando...
                                    </>
                                ) : (
                                    <>
                                        Cadastrar
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </form>

                        <div className="mt-6 text-center text-sm">
                            <Link
                                href="/register"
                                className="text-muted-foreground hover:text-purple-600 transition-colors flex items-center justify-center gap-1"
                            >
                                ← Voltar para seleção
                            </Link>
                        </div>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
