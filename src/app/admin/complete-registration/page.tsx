'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/client';
import { completeIncompleteRegistration } from '../register/actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { UserPlus, CheckCircle } from 'lucide-react';
import Image from 'next/image';

const completeRegistrationSchema = z.object({
    condominiumName: z.string().min(3, 'Nome do condominio deve ter no minimo 3 caracteres'),
    adminName: z.string().min(3, 'Seu nome deve ter no minimo 3 caracteres'),
});

type CompleteRegistrationInput = z.infer<typeof completeRegistrationSchema>;

export default function CompleteRegistrationPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [checkingAuth, setCheckingAuth] = useState(true);
    const [authUserId, setAuthUserId] = useState<string | null>(null);
    const [userEmail, setUserEmail] = useState<string>('');

    const {
        register,
        handleSubmit,
        setValue,
        formState: { errors },
    } = useForm<CompleteRegistrationInput>({
        resolver: zodResolver(completeRegistrationSchema),
    });

    useEffect(() => {
        const checkAuth = async () => {
            try {
                const supabase = createClient();
                const { data: { user } } = await supabase.auth.getUser();

                if (!user) {
                    // Nao autenticado, redirecionar para login
                    router.push('/admin/login');
                    return;
                }

                // Verificar se ja tem admin no Prisma
                const response = await fetch('/admin/api/auth/check');
                if (response.ok) {
                    const data = await response.json();
                    if (data.isAdmin) {
                        // Ja tem cadastro completo, redirecionar para dashboard
                        router.push('/admin');
                        return;
                    }
                }

                setAuthUserId(user.id);
                setUserEmail(user.email || '');

                // Pre-preencher nome se disponivel nos metadados
                if (user.user_metadata?.name) {
                    setValue('adminName', user.user_metadata.name);
                }
                if (user.user_metadata?.pendingCondominiumName) {
                    setValue('condominiumName', user.user_metadata.pendingCondominiumName);
                }

            } catch (err) {
                console.error('Auth check error:', err);
                setError('Erro ao verificar autenticacao');
            } finally {
                setCheckingAuth(false);
            }
        };

        checkAuth();
    }, [router, setValue]);

    const onSubmit = async (data: CompleteRegistrationInput) => {
        if (!authUserId || !userEmail) {
            setError('Sessao invalida. Por favor, faca login novamente.');
            return;
        }

        setIsLoading(true);
        setError(null);

        const formData = new FormData();
        formData.append('condominiumName', data.condominiumName);
        formData.append('adminName', data.adminName);
        formData.append('authUserId', authUserId);
        formData.append('email', userEmail);

        try {
            const result = await completeIncompleteRegistration(formData);

            if ('error' in result) {
                setError(result.error);
            } else if ('success' in result) {
                setSuccess(true);
                setTimeout(() => {
                    router.push('/admin');
                }, 2000);
            }
        } catch (e) {
            console.error(e);
            setError('Ocorreu um erro inesperado.');
        } finally {
            setIsLoading(false);
        }
    };

    if (checkingAuth) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
                <div className="flex flex-col items-center gap-4">
                    <div className="h-8 w-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
                    <p className="text-muted-foreground">Verificando cadastro...</p>
                </div>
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
                            <h2 className="text-xl font-bold">Cadastro Completo!</h2>
                            <p className="text-muted-foreground">
                                Seu condominio foi configurado com sucesso. Redirecionando...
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

                {/* Complete Registration Card */}
                <Card className="border-border/50 shadow-xl animate-slide-up">
                    <CardHeader className="space-y-1 text-center pb-4">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <UserPlus className="h-5 w-5 text-primary" />
                            <CardTitle className="text-xl font-bold">
                                Completar Cadastro
                            </CardTitle>
                        </div>
                        <CardDescription>
                            Preencha os dados do seu condominio para finalizar
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="bg-blue-50 text-blue-800 text-sm p-3 rounded-lg border border-blue-200 mb-4">
                            Email: <strong>{userEmail}</strong>
                        </div>

                        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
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
                                    placeholder="Seu nome completo"
                                    {...register('adminName')}
                                    error={!!errors.adminName}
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
                                        Finalizando...
                                    </>
                                ) : (
                                    'Finalizar Cadastro'
                                )}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
