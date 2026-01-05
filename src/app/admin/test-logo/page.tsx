import { PremiumAnimatedLogo } from "@/components/ui/PremiumAnimatedLogo";

export default function TestLogoPage() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center space-y-12 p-8">
            <div className="space-y-4 text-center">
                <h1 className="text-2xl font-bold text-slate-800">Premium Animated Logo Test</h1>
                <p className="text-slate-500">Verifying animation loop, timing, and scaling.</p>
            </div>

            <div className="grid grid-cols-1 gap-12 items-center">
                <div className="flex flex-col items-center space-y-2">
                    <span className="text-sm font-mono text-slate-400">Size: SM</span>
                    <div className="p-4 bg-white rounded-xl shadow-sm border border-slate-100">
                        <PremiumAnimatedLogo size="sm" />
                    </div>
                </div>

                <div className="flex flex-col items-center space-y-2">
                    <span className="text-sm font-mono text-slate-400">Size: MD (Default)</span>
                    <div className="p-6 bg-white rounded-xl shadow-sm border border-slate-100">
                        <PremiumAnimatedLogo size="md" />
                    </div>
                </div>

                <div className="flex flex-col items-center space-y-2">
                    <span className="text-sm font-mono text-slate-400">Size: LG</span>
                    <div className="p-8 bg-white rounded-xl shadow-sm border border-slate-100">
                        <PremiumAnimatedLogo size="lg" />
                    </div>
                </div>

                <div className="flex flex-col items-center space-y-2">
                    <span className="text-sm font-mono text-slate-400">Size: XL</span>
                    <div className="p-10 bg-white rounded-xl shadow-sm border border-slate-100">
                        <PremiumAnimatedLogo size="xl" />
                    </div>
                </div>
            </div>
        </div>
    );
}
