'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import {
    Bell,
    Package,
    Calendar,
    MessageSquare,
    Save,
    RefreshCcw,
    CheckCircle2,
    AlertCircle
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FormField } from '@/components/shared/FormField';
import { useToast } from '@/hooks/use-toast';

const settingsSchema = z.object({
    notifyResidentOnArrival: z.boolean().default(true),
    allowResidentPickup: z.boolean().default(true),
    reminderFrequency: z.coerce.number().min(1).max(30),
    maxStorageDays: z.coerce.number().min(1).max(365),
    customMessage: z.string().max(500).optional(),
});

type SettingsFormValues = z.infer<typeof settingsSchema>;

export function SettingsForm() {
    const [isLoading, setIsLoading] = useState(false);
    const [isFetching, setIsFetching] = useState(true);
    const { toast } = useToast();

    const {
        register,
        handleSubmit,
        reset,
        watch,
        setValue,
        formState: { errors, isDirty },
    } = useForm<SettingsFormValues>({
        resolver: zodResolver(settingsSchema),
        defaultValues: {
            notifyResidentOnArrival: true,
            allowResidentPickup: true,
            reminderFrequency: 3,
            maxStorageDays: 30,
            customMessage: '',
        },
    });

    const notifyResidentOnArrival = watch('notifyResidentOnArrival');
    const allowResidentPickup = watch('allowResidentPickup');

    useEffect(() => {
        async function fetchSettings() {
            try {
                const response = await fetch('/admin/api/settings');
                if (response.ok) {
                    const data = await response.json();
                    reset({
                        notifyResidentOnArrival: data.notifyResidentOnArrival,
                        allowResidentPickup: data.allowResidentPickup,
                        reminderFrequency: data.reminderFrequency,
                        maxStorageDays: data.maxStorageDays,
                        customMessage: data.customMessage || '',
                    });
                }
            } catch (error) {
                console.error('Failed to fetch settings:', error);
            } finally {
                setIsFetching(false);
            }
        }

        fetchSettings();
    }, [reset]);

    const onSubmit = async (data: SettingsFormValues) => {
        setIsLoading(true);
        try {
            const response = await fetch('/admin/api/settings', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                toast({
                    title: "Configurações salvas",
                    description: "As preferências do condomínio foram atualizadas com sucesso.",
                });
                reset(data); // Mark as not dirty
            } else {
                throw new Error('Falha ao salvar');
            }
        } catch (error) {
            toast({
                variant: "destructive",
                title: "Erro ao salvar",
                description: "Não foi possível atualizar as configurações. Tente novamente.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    if (isFetching) {
        return (
            <div className="space-y-6 animate-pulse">
                <div className="h-48 bg-muted rounded-xl" />
                <div className="h-64 bg-muted rounded-xl" />
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="grid gap-6 md:grid-cols-2">
                {/* Notificações */}
                <Card className="border-border/50 shadow-sm overflow-hidden border-t-4 border-t-primary">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-primary/10 rounded-lg text-primary">
                                <Bell className="h-5 w-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg">Notificações</CardTitle>
                                <CardDescription>Como o sistema se comunica com os moradores</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <div className="flex items-center justify-between gap-3 p-3 sm:p-4 bg-muted/30 rounded-lg border border-border/50 transition-all hover:bg-muted/50">
                            <div className="space-y-0.5">
                                <Label htmlFor="notifyArrival" className="text-base font-semibold cursor-pointer">Notificar na Chegada</Label>
                                <p className="text-sm text-muted-foreground">Enviar e-mail automático quando uma encomenda for recebida.</p>
                            </div>
                            <input
                                id="notifyArrival"
                                type="checkbox"
                                className="h-5 w-5 shrink-0 rounded border-gray-300 text-primary focus:ring-primary transition-all cursor-pointer"
                                {...register('notifyResidentOnArrival')}
                            />
                        </div>

                        <div className="flex items-center justify-between gap-3 p-3 sm:p-4 bg-muted/30 rounded-lg border border-border/50 transition-all hover:bg-muted/50">
                            <div className="space-y-0.5">
                                <Label htmlFor="allowPickup" className="text-base font-semibold cursor-pointer">Retirada pelo Morador</Label>
                                <p className="text-sm text-muted-foreground">Permitir que moradores usem o scanner para confirmar a retirada.</p>
                            </div>
                            <input
                                id="allowPickup"
                                type="checkbox"
                                className="h-5 w-5 shrink-0 rounded border-gray-300 text-primary focus:ring-primary transition-all cursor-pointer"
                                {...register('allowResidentPickup')}
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Regras de Entrega */}
                <Card className="border-border/50 shadow-sm overflow-hidden border-t-4 border-t-indigo-500">
                    <CardHeader>
                        <div className="flex items-center gap-2">
                            <div className="p-2 bg-indigo-500/10 rounded-lg text-indigo-600">
                                <Calendar className="h-5 w-5" />
                            </div>
                            <div>
                                <CardTitle className="text-lg">Regras de Entrega</CardTitle>
                                <CardDescription>Prazos e limites de armazenamento</CardDescription>
                            </div>
                        </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <FormField label="Frequência de Lembrete (dias)" error={errors.reminderFrequency?.message}>
                            <div className="relative">
                                <Input
                                    type="number"
                                    {...register('reminderFrequency')}
                                    className="pl-10"
                                />
                                <RefreshCcw className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            </div>
                        </FormField>
                        <p className="text-xs text-muted-foreground mt-1 px-1">
                            Intervalo entre e-mails de cobrança para encomendas não retiradas.
                        </p>

                        <FormField label="Tempo Máximo de Armazenamento (dias)" error={errors.maxStorageDays?.message}>
                            <div className="relative">
                                <Input
                                    type="number"
                                    {...register('maxStorageDays')}
                                    className="pl-10"
                                />
                                <Package className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                            </div>
                        </FormField>
                        <p className="text-xs text-muted-foreground mt-1 px-1">
                            Após este prazo, a encomenda será marcada como &quot;expirada&quot; no relatório.
                        </p>
                    </CardContent>
                </Card>
            </div>

            {/* Customização */}
            <Card className="border-border/50 shadow-sm overflow-hidden border-t-4 border-t-purple-500">
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <div className="p-2 bg-purple-500/10 rounded-lg text-purple-600">
                            <MessageSquare className="h-5 w-5" />
                        </div>
                        <div>
                            <CardTitle className="text-lg">Mensagem Personalizada</CardTitle>
                            <CardDescription>Adicione um aviso ou instrução fixa nos e-mails enviados aos moradores</CardDescription>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    <textarea
                        {...register('customMessage')}
                        className="flex min-h-[120px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 transition-all font-sans"
                        placeholder="Ex: Por favor, retire sua encomenda na portaria central entre as 08h e 22h."
                    />
                    {errors.customMessage && (
                        <p className="text-sm font-medium text-destructive mt-1">{errors.customMessage.message}</p>
                    )}
                </CardContent>
            </Card>

            {/* Actions */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between p-4 sm:p-6 bg-primary/5 rounded-2xl border border-primary/10 border-dashed">
                <div className="flex items-center gap-3 text-sm text-primary font-medium">
                    {isDirty ? (
                        <div className="flex items-center gap-1.5 text-amber-600 animate-pulse">
                            <AlertCircle className="h-4 w-4" />
                            Você tem alterações não salvas
                        </div>
                    ) : (
                        <div className="flex items-center gap-1.5 text-emerald-600">
                            <CheckCircle2 className="h-4 w-4" />
                            Configurações atualizadas
                        </div>
                    )}
                </div>

                <Button
                    type="submit"
                    disabled={isLoading || !isDirty}
                    className="w-full sm:w-auto whitespace-normal gap-2 shadow-lg shadow-primary/20 px-4 sm:px-8 transition-all active:scale-95"
                >
                    {isLoading ? (
                        <>
                            <RefreshCcw className="h-4 w-4 animate-spin" />
                            Salvando...
                        </>
                    ) : (
                        <>
                            <Save className="h-4 w-4" />
                            Salvar Alterações
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
