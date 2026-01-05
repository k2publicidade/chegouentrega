'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Lock, CheckCircle, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

const resetPasswordSchema = z.object({
    password: z.string().min(6, 'Senha deve ter no minimo 6 caracteres'),
    confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
    message: 'As senhas nao conferem',
    path: ['confirmPassword'],
});

type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

function ResetPasswordContent() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [checkingSession, setCheckingSession] = useState(true);
    const [hasValidSession, setHasValidSession] = useState(false);
    const [needsRegistrationCompletion, setNeedsRegistrationCompletion] = useState(false);
    const [userEmail, setUserEmail] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ResetPasswordInput>({
        resolver: zodResolver(resetPasswordSchema),
    });

    // Verificar se usuario tem sessao valida do link de reset
    useEffect(() => {
        const checkSession = async () => {
            try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();

                if (user) {
                    setHasValidSession(true);
                    setUserEmail(user.email || '');

                    // Verificar se precisa completar registro (tem Supabase mas nao tem Prisma)
                    const response = await fetch('/admin/api/auth/check');
                    if (response.ok) {
                        const data = await response.json();
                        if (!data.isAdmin) {
                            // Usuario tem Supabase auth mas NAO tem admin no Prisma
                            setNeedsRegistrationCompletion(true);
                        }
                    }
                } else {
                    setError('Link expirado ou invalido. Solicite um novo link de recuperacao.');
                }
            } catch (err) {
                console.error('Session check error:', err);
                setError('Erro ao verificar sessao');
            } finally {
                setCheckingSession(false);
            }
        };

        checkSession();
    }, []);

    const onSubmit = async (data: ResetPasswordInput) => {
        setIsLoading(true);
        setError(null);

        try {
            const supabase = createClient();

            const { error: updateError } = await supabase.auth.updateUser({
                password: data.password
            });

            if (updateError) {
                setError(updateError.message);
                return;
            }

            // Senha atualizada com sucesso
            if (needsRegistrationCompletion) {
                // Redirecionar para completar cadastro
                router.push('/admin/complete-registration');
            } else {
                setSuccess(true);
                // Apos 2 segundos, redirecionar para login
                setTimeout(() => {
                    router.push('/admin/login?passwordReset=true');
                }, 2000);
            }

        } catch (e) {
            console.error(e);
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
                    <p className="text-muted-foreground">Verificando link...</p>
                </div>
            </div>
        );
    }

    if (!hasValidSession) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4">
                <Card className="w-full max-w-md">
                    <CardContent className="pt-6">
                        <div className="text-center space-y-4">
                            <div className="flex justify-center">
                                <div className="h-16 w-16 rounded-full bg-red-100 flex items-center justify-center">
                                    <AlertTriangle className="h-8 w-8 text-red-600" />
                                </div>
                            </div>
                            <h2 className="text-xl font-bold">Link Invalido</h2>
                            <p className="text-muted-foreground">{error}</p>
                            <Button
                                onClick={() => router.push('/admin/forgot-password')}
                                className="w-full mt-4"
                            >
                                Solicitar Novo Link
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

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
                            <h2 className="text-xl font-bold">Senha Alterada!</h2>
                            <p className="text-muted-foreground">
                                Sua senha foi alterada com sucesso. Redirecionando para login...
                            </p>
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

                {/* Reset Password Card */}
                <Card className="border-border/50 shadow-xl animate-slide-up">
                    <CardHeader className="space-y-1 text-center pb-4">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <Lock className="h-5 w-5 text-primary" />
                            <CardTitle className="text-xl font-bold">
                                {needsRegistrationCompletion ? 'Definir Nova Senha' : 'Redefinir Senha'}
                            </CardTitle>
                        </div>
                        <CardDescription>
                            {needsRegistrationCompletion
                                ? `Defina uma nova senha para ${userEmail} e complete seu cadastro`
                                : `Digite sua nova senha para ${userEmail}`
                            }
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        {needsRegistrationCompletion && (
                            <div className="bg-blue-50 text-blue-800 text-sm p-3 rounded-lg border border-blue-200 mb-4">
                                <strong>Cadastro Incompleto Detectado:</strong> Apos definir sua senha,
                                voce sera direcionado para completar os dados do seu condominio.
                            </div>
                        )}

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                            {error && (
                                <div className="bg-destructive/10 text-destructive text-sm p-3 rounded-lg border border-destructive/20">
                                    {error}
                                </div>
                            )}

                            <FormField
                                label="Nova Senha"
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

                            <FormField
                                label="Confirmar Nova Senha"
                                error={errors.confirmPassword?.message}
                                required
                                htmlFor="confirmPassword"
                            >
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="Digite a senha novamente"
                                    {...register('confirmPassword')}
                                    error={!!errors.confirmPassword}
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
                                        Salvando...
                                    </>
                                ) : needsRegistrationCompletion ? (
                                    'Definir Senha e Continuar'
                                ) : (
                                    'Salvar Nova Senha'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}

export default function ResetPasswordPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-8 w-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                    <p className="text-muted-foreground">Carregando...</p>
                </div>
            </div>
        }>
            <ResetPasswordContent />
        </Suspense>
    );
}
