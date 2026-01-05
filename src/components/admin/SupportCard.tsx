'use client';

import { Button } from '@/components/ui/button';

export function SupportCard() {
  const handleOpenChat = () => {
    window.dispatchEvent(new CustomEvent('openChatWidget'));
  };

  return (
    <div className="p-8 bg-slate-900 rounded-[2.5rem] shadow-2xl relative overflow-hidden group">
      <div className="absolute top-0 right-0 -mr-20 -mt-20 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-colors" />
      <h4 className="text-white font-black text-xl mb-4 relative z-10">Premium Support</h4>
      <p className="text-slate-400 font-bold text-xs uppercase tracking-widest leading-relaxed mb-6 relative z-10">
        Precisa de ajuda com o sistema ou integração?
      </p>
      <Button
        onClick={handleOpenChat}
        className="w-full bg-white/10 hover:bg-white/20 text-white border-white/10 rounded-xl font-bold py-6 relative z-10 tap-feedback"
      >
        Falar com Suporte
      </Button>
    </div>
  );
}
