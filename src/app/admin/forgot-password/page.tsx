'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { forgotPasswordSchema, type ForgotPasswordInput } from '@/lib/validators';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { FormField } from '@/components/shared/FormField';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Mail, ArrowLeft, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function ForgotPasswordPage() {
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [success, setSuccess] = useState(false);
    const [emailSent, setEmailSent] = useState('');

    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm<ForgotPasswordInput>({
        resolver: zodResolver(forgotPasswordSchema),
    });

    const onSubmit = async (data: ForgotPasswordInput) => {
        setIsLoading(true);
        setError(null);

        try {
            const supabase = createClient();

            const { error: resetError } = await supabase.auth.resetPasswordForEmail(
                data.email,
                {
                    redirectTo: `${window.location.origin}/admin/reset-password`,
                }
            );

            if (resetError) {
                // Por seguranca, nao revelamos se email existe ou nao
                console.error('Reset password error:', resetError);
            }

            // Sempre mostrar sucesso para nao revelar se email existe
            setSuccess(true);
            setEmailSent(data.email);

        } catch (e) {
            console.error(e);
            setError('Ocorreu um erro inesperado. Tente novamente.');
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
                            <h2 className="text-xl font-bold">Email Enviado!</h2>
                            <p className="text-muted-foreground">
                                Se o email <strong>{emailSent}</strong> estiver cadastrado,
                                voce recebera um link para redefinir sua senha.
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Verifique tambem sua caixa de spam.
                            </p>
                            <div className="pt-4">
                                <Link href="/admin/login">
                                    <Button variant="outline" className="w-full">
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

                {/* Forgot Password Card */}
                <Card className="border-border/50 shadow-xl animate-slide-up">
                    <CardHeader className="space-y-1 text-center pb-4">
                        <div className="flex items-center justify-center gap-2 mb-2">
                            <Mail className="h-5 w-5 text-primary" />
                            <CardTitle className="text-xl font-bold">
                                Recuperar Senha
                            </CardTitle>
                        </div>
                        <CardDescription>
                            Digite seu email para receber um link de recuperacao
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
                                    'Enviar Link de Recuperacao'
                                )}
                            </Button>
                        </form>

                        <div className="mt-6 text-center">
                            <Link
                                href="/admin/login"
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
