import { AnimatedLogo } from "@/components/ui/AnimatedLogo";

export default function LogoTestPage() {
    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50 space-y-12 p-8">
            <div className="text-center space-y-4">
                <h1 className="text-2xl font-bold text-gray-900">Teste de Animação da Logo</h1>
                <p className="text-gray-600">Abaixo estão exemplos da logo animada em diferentes tamanhos.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 items-center">
                {/* Small */}
                <div className="flex flex-col items-center space-y-4">
                    <span className="text-sm font-medium text-gray-500">Pequeno (w-32)</span>
                    <div className="w-32 h-32 border border-gray-200 rounded-lg p-4 bg-white shadow-sm flex items-center justify-center">
                        <AnimatedLogo />
                    </div>
                </div>

                {/* Medium */}
                <div className="flex flex-col items-center space-y-4">
                    <span className="text-sm font-medium text-gray-500">Médio (w-64)</span>
                    <div className="w-64 h-64 border border-gray-200 rounded-lg p-6 bg-white shadow-sm flex items-center justify-center">
                        <AnimatedLogo />
                    </div>
                </div>

                {/* Large */}
                <div className="flex flex-col items-center space-y-4">
                    <span className="text-sm font-medium text-gray-500">Grande (w-96)</span>
                    <div className="w-96 h-96 border border-gray-200 rounded-lg p-8 bg-white shadow-sm flex items-center justify-center">
                        <AnimatedLogo />
                    </div>
                </div>
            </div>
        </div>
    );
}
