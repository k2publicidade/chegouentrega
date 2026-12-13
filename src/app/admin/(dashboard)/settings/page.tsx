import { SettingsForm } from '@/components/admin/SettingsForm';
import { Settings as SettingsIcon } from 'lucide-react';

export default function SettingsPage() {
    return (
        <div className="sm:p-6 space-y-6 max-w-5xl mx-auto">
            <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-primary">
                    <SettingsIcon className="h-6 w-6" />
                    <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
                </div>
                <p className="text-muted-foreground">
                    Gerencie as preferências e regras de funcionamento do seu condomínio.
                </p>
            </div>

            <div className="mt-8">
                <SettingsForm />
            </div>
        </div>
    );
}
