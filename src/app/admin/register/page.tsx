'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { adminRegisterSchema, type AdminRegisterInput } from '@/lib/validators';
import { registerAdmin } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Building2, ArrowRight, UserPlus, AlertTriangle } from 'lucide-react';
import Link from 'next/link';

export default function RegisterPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [incompleteRegistrationMessage, setIncompleteRegistrationMessage] = useState<string | null>(null);
    const [showRecoveryOption, setShowRecoveryOption] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<AdminRegisterInput>({
        resolver: zodResolver(adminRegisterSchema),
    });

    const onSubmit = async (data: AdminRegisterInput) => {
        setIsLoading(true);
        setError(null);
        setIncompleteRegistrationMessage(null);
        setShowRecoveryOption(false);

        const formData = new FormData();
        formData.append('condominiumName', data.condominiumName);
        formData.append('adminName', data.adminName);
        formData.append('email', data.email);
        formData.append('password', data.password);

        try {
            const result = await registerAdmin(formData);

            if ('error' in result) {
                setError(result.error);

                // Se for erro de banco de dados, mostrar opcao de recuperacao
                if (result.errorType === 'DATABASE') {
                    setShowRecoveryOption(true);
                }
            } else if ('incompleteRegistration' in result) {
                // Cadastro incompleto detectado
                setIncompleteRegistrationMessage(result.message);
            } else if ('success' in result) {
                // Redirect to login with success message
                router.push('/admin/login?registered=true');
            }
        } catch (e) {
            console.error(e);
            setError('Ocorreu um erro inesperado.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 animate-fade-in">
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
                        Configuração Inicial do Condomínio
                    </p>
                </div>

                {/* Register Card */}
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
                        {/* Mensagem de cadastro incompleto */}
                        {incompleteRegistrationMessage && (
                            <div className="bg-amber-50 text-amber-800 p-4 rounded-lg border border-amber-200 mb-4 space-y-3">
                                <div className="flex items-start gap-2">
                                    <AlertTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                                    <div>
                                        <p className="font-medium">Cadastro Incompleto Detectado</p>
                                        <p className="text-sm mt-1">{incompleteRegistrationMessage}</p>
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Link href="/admin/forgot-password">
                                        <Button variant="outline" size="sm">
                                            Recuperar Acesso
                                        </Button>
                                    </Link>
                                </div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            {error && (
                                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20 animate-slide-down flex items-start gap-2">
                                    <span className="text-base">&#9888;&#65039;</span>
                                    <span>{error}</span>
                                </div>
                            )}

                            {/* Opcao de recuperacao para erros de banco */}
                            {showRecoveryOption && (
                                <div className="text-center py-2">
                                    <p className="text-sm text-muted-foreground mb-2">
                                        Problemas no cadastro?
                                    </p>
                                    <Link href="/admin/forgot-password">
                                        <Button variant="link" size="sm" className="text-primary">
                                            Use a recuperacao de senha para completar
                                        </Button>
                                    </Link>
                                </div>
                            )}

                            <FormField
                                label="Nome do Condomínio"
                                error={errors.condominiumName?.message}
                                required
                                htmlFor="condominiumName"
                            >
                                <Input
                                    id="condominiumName"
                                    placeholder="Ex: Condomínio Jardins"
                                    {...register('condominiumName')}
                                    error={!!errors.condominiumName}
                                    disabled={isLoading}
                                    className="transition-smooth"
                                />
                            </FormField>

                            <FormField
                                label="Nome do Administrador"
                                error={errors.adminName?.message}
                                required
                                htmlFor="adminName"
                            >
                                <Input
                                    id="adminName"
                                    placeholder="Seu nome completo"
                                    {...register('adminName')}
                                    error={!!errors.adminName}
                                    disabled={isLoading}
                                    className="transition-smooth"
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
                                    placeholder="Mínimo 6 caracteres"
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
                                        Criando conta...
                                    </>
                                ) : (
                                    <>
                                        Criar Conta
                                        <ArrowRight className="h-4 w-4" />
                                    </>
                                )}
                            </Button>
                        </form>

                        <div className="mt-6 text-center text-sm">
                            <Link
                                href="/register"
                                className="text-muted-foreground hover:text-primary transition-colors flex items-center justify-center gap-1"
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
