'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { QRScanner } from '@/components/resident/QRScanner';
import { Package, LogOut, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function ResidentScanPage() {
    const router = useRouter();
    const [isLoggingOut, setIsLoggingOut] = useState(false);
    const [residentData, setResidentData] = useState<any>(null);

    useEffect(() => {
        // Fetch resident data from session
        fetch('/api/resident/auth/session')
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setResidentData(data.data);
                } else {
                    router.push('/resident/login');
                }
            })
            .catch(() => router.push('/resident/login'));
    }, [router]);

    const handleLogout = async () => {
        setIsLoggingOut(true);
        try {
            await fetch('/api/resident/auth/logout', { method: 'POST' });
            router.push('/resident/login');
        } catch (error) {
            console.error('Logout failed:', error);
            setIsLoggingOut(false);
        }
    };

    const handleScanSuccess = (decodedText: string) => {
        // When QR is scanned, redirect to the delivery details
        // The QR code content depends on implementation, assuming it's a URL or ID
        // If it's a URL like "https://chegou.com/delivery/123", we extract ID

        // For now, let's assume the QR code contains the Delivery ID directly or a unique code
        console.log('Scanned:', decodedText);

        // You might want to validate this against an API or just redirect
        // router.push(`/resident/delivery/${decodedText}`);
        // Or call an API to confirm pickup
    };

    if (!residentData) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b px-4 py-3 flex items-center justify-between sticky top-0 z-10">
                <div className="flex items-center gap-2">
                    <Package className="h-6 w-6 text-primary" />
                    <span className="font-bold text-lg">Chegou Entrega</span>
                </div>
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleLogout}
                    disabled={isLoggingOut}
                >
                    <LogOut className="h-5 w-5 text-gray-500" />
                </Button>
            </header>

            <main className="flex-1 p-4 flex flex-col max-w-md mx-auto w-full gap-4">
                {/* Welcome Card */}
                <Card className="border-none shadow-sm bg-primary/5">
                    <CardContent className="p-4 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold">
                            {residentData.apartmentNumber}
                        </div>
                        <div>
                            <p className="font-medium text-sm">Olá, {residentData.residentName}</p>
                            <p className="text-xs text-muted-foreground">
                                Apto {residentData.apartmentNumber} • {residentData.apartmentBlock ? `Bloco ${residentData.apartmentBlock}` : ''}
                            </p>
                        </div>
                    </CardContent>
                </Card>

                {/* Scanner Section */}
                <Card className="flex-1 border-none shadow-md overflow-hidden flex flex-col">
                    <CardHeader className="pb-2 text-center">
                        <CardTitle>Escanear QR Code</CardTitle>
                        <CardDescription>
                            Aponte a câmera para o código na portaria para confirmar retirada
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="flex-1 p-0 flex flex-col relative bg-black">
                        <div className="flex-1 min-h-[300px] relative">
                            <QRScanner
                                onResult={handleScanSuccess}
                                className="absolute inset-0 h-full w-full object-cover"
                            />

                            {/* Overlay Guide */}
                            <div className="absolute inset-0 border-[40px] border-black/50 z-10 pointer-events-none">
                                <div className="w-full h-full border-2 border-white/50 relative">
                                    <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-primary"></div>
                                    <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-primary"></div>
                                    <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-primary"></div>
                                    <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-primary"></div>
                                </div>
                            </div>
                        </div>
                    </CardContent>

                    <div className="p-4 bg-white border-t">
                        <Link href="/resident/deliveries">
                            <Button variant="outline" className="w-full gap-2">
                                <Package className="h-4 w-4" />
                                Ver Minhas Entregas
                            </Button>
                        </Link>
                    </div>
                </Card>

                <p className="text-center text-xs text-muted-foreground mt-auto pb-4">
                    Problemas com a câmera? <br />
                    Peça ao porteiro para liberar manualmente.
                </p>
            </main>
        </div>
    );
}
