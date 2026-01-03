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
                        <div className="h-20 w-20 rounded-2xl bg-primary flex items-center justify-center shadow-xl transform hover:scale-105 transition-transform duration-300">
                            <Building2 className="h-10 w-10 text-primary-foreground" />
                        </div>
                    </div>
                    <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
                        Chegou Entrega
                    </h1>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Escolha como você deseja utilizar nossa plataforma
                    </p>
                </div>

                {/* Selection Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mt-12 px-4 animate-slide-up">

                    {/* Admin / Condominium Option */}
                    <Link href="/admin/register" className="group">
                        <Card className="h-full border-2 border-transparent hover:border-primary/20 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 bg-white/80 backdrop-blur-sm">
                            <CardHeader className="text-center pt-8 pb-4">
                                <div className="mx-auto h-24 w-24 rounded-full bg-blue-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <Building2 className="h-12 w-12 text-blue-600" />
                                </div>
                                <CardTitle className="text-2xl font-bold text-gray-900 group-hover:text-primary transition-colors">
                                    Condomínio
                                </CardTitle>
                                <CardDescription className="text-base mt-2">
                                    Sou síndico ou administrador
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="text-center space-y-6 pb-8">
                                <p className="text-muted-foreground leading-relaxed">
                                    Gerencie entregas, portaria e moradores com eficiência.
                                    Tenha controle total das encomendas do seu condomínio.
                                </p>
                                <ul className="text-sm text-left space-y-2 text-gray-600 bg-gray-50 p-4 rounded-lg mx-auto max-w-[280px]">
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
                                <Button className="w-full gap-2 group-hover:bg-primary/90" size="lg">
                                    Cadastrar Condomínio
                                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                                </Button>
                            </CardContent>
                        </Card>
                    </Link>

                    {/* Resident Option */}
                    <Link href="/resident/register" className="group">
                        <Card className="h-full border-2 border-transparent hover:border-purple-500/20 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 bg-white/80 backdrop-blur-sm">
                            <CardHeader className="text-center pt-8 pb-4">
                                <div className="mx-auto h-24 w-24 rounded-full bg-purple-100 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                                    <User className="h-12 w-12 text-purple-600" />
                                </div>
                                <CardTitle className="text-2xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors">
                                    Morador
                                </CardTitle>
                                <CardDescription className="text-base mt-2">
                                    Quero receber minhas encomendas
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="text-center space-y-6 pb-8">
                                <p className="text-muted-foreground leading-relaxed">
                                    Receba notificações em tempo real, gerencie retiradas
                                    e tenha histórico completo das suas entregas.
                                </p>
                                <ul className="text-sm text-left space-y-2 text-gray-600 bg-gray-50 p-4 rounded-lg mx-auto max-w-[280px]">
                                    <li className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                                        Notificações via WhatsApp/Email
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                                        Código QR para Retirada
                                    </li>
                                    <li className="flex items-center gap-2">
                                        <span className="h-1.5 w-1.5 rounded-full bg-purple-500" />
                                        Histórico de Entregas
                                    </li>
                                </ul>
                                <Button className="w-full gap-2 bg-purple-600 hover:bg-purple-700" size="lg">
                                    Sou Morador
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
