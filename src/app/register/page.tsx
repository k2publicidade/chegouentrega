'use client';

import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, User, ArrowRight } from 'lucide-react';

export default function RegisterPage() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 p-4 animate-fade-in">
            <div className="w-full max-w-4xl space-y-8">

                {/* Header */}
                <div className="text-center space-y-4 animate-slide-down">
                    <div className="flex justify-center mb-6">
                        <img
                            src="https://i.imgur.com/TO8zwZd.png"
                            alt="Chegou Entrega"
                            className="max-w-[160px] h-auto object-contain"
                        />
                    </div>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Escolha como você deseja utilizar nossa plataforma
                    </p>
                </div>

                {/* Main Registration Card */}
                <div className="max-w-2xl mx-auto px-4 animate-slide-up">
                    <Link href="/admin/register" className="group block">
                        <Card className="border-2 border-transparent hover:border-primary/20 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 bg-white/80 backdrop-blur-sm">
                            <CardHeader className="text-center pt-8 pb-4">
                                <div className="mx-auto h-24 w-24 rounded-full bg-blue-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <Building2 className="h-12 w-12 text-blue-600" />
                                </div>
                                <CardTitle className="text-2xl font-bold text-gray-900 group-hover:text-primary transition-colors">
                                    Cadastrar Condomínio
                                </CardTitle>
                                <CardDescription className="text-base mt-2">
                                    Sou síndico ou administrador
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="text-center space-y-6 pb-8">
                                <p className="text-muted-foreground leading-relaxed max-w-lg mx-auto">
                                    Gerencie entregas, portaria e moradores com eficiência.
                                    Tenha controle total das encomendas do seu condomínio.
                                </p>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-xl mx-auto">
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <ul className="text-sm text-left space-y-2 text-gray-600">
                                            <li className="flex items-center gap-2">
                                                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                                                Gestão de Encomendas
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                                                Notificações Automáticas
                                            </li>
                                            <li className="flex items-center gap-2">
                                                <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
                                                Controle de Portaria
                                            </li>
                                        </ul>
                                    </div>
                                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                                        <p className="text-sm font-semibold text-purple-900 mb-2">Para Moradores:</p>
                                        <p className="text-xs text-purple-700 leading-relaxed">
                                            Você receberá um código de acesso por email quando seu síndico cadastrar seu apartamento.
                                            Use-o para acessar o portal do morador!
                                        </p>
                                    </div>
                                </div>
                                <Button className="w-full max-w-md gap-2 group-hover:bg-primary/90" size="lg">
                                    Começar Agora
                                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </CardContent>
                        </Card>
                    </Link>
                </div>

                {/* Footer */}
                <div className="text-center pt-8 text-sm text-muted-foreground pb-8">
                    <p className="mb-2">Já possui uma conta?</p>
                    <div className="flex justify-center gap-4">
                        <Link href="/admin/login" className="text-primary hover:underline hover:text-primary/80 transition-colors font-medium">
                            Login Admin
                        </Link>
                        <span className="text-gray-300">|</span>
                        <Link href="/resident/login" className="text-primary hover:underline hover:text-primary/80 transition-colors font-medium">
                            Login Morador
                        </Link>
                    </div>
                    <p className="mt-8">
                        © 2026 Chegou Entrega. Todos os direitos reservados.
                    </p>
                </div>

            </div>
        </div>
    );
}
