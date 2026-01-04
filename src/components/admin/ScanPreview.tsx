'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  CheckCircle2,
  AlertTriangle,
  Package,
  User,
  Home,
  Truck,
  Ruler,
  Edit2,
  X,
  Sparkles,
  ShoppingBag,
  MapPin,
  ChevronDown,
  Building2,
} from 'lucide-react';
import { useState } from 'react';

interface ScanResult {
  trackingNumber: string | null;
  orderNumber: string | null;
  recipientName: string | null;
  recipientStreet: string | null;
  recipientStreetNumber: string | null;
  recipientNeighborhood: string | null;
  recipientCep: string | null;
  recipientComplement: string | null;
  apartmentNumber: string | null;
  block: string | null;
  carrier: string | null;
  sizeEstimate: 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE' | null;
  senderInfo: string | null;
  matchedApartmentId: string | null;
  matchedApartmentLabel: string | null;
  confidence: number;
  rawText: string;
}

interface ScanPreviewProps {
  result: ScanResult;
  onConfirm: () => void;
  onEdit: () => void;
  onCancel: () => void;
}

const sizeLabels: Record<string, string> = {
  SMALL: 'Pequeno',
  MEDIUM: 'Médio',
  LARGE: 'Grande',
  EXTRA_LARGE: 'Extra Grande',
};

export function ScanPreview({ result, onConfirm, onEdit, onCancel }: ScanPreviewProps) {
  const confidencePercent = Math.round(result.confidence);
  const isHighConfidence = confidencePercent >= 70;
  const hasApartmentMatch = !!result.matchedApartmentId;
  const [showSender, setShowSender] = useState(false);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-end md:items-center justify-center p-0 md:p-4 animate-in fade-in duration-200">
      {/* Container: Bottom Sheet on Mobile, Modal on Desktop */}
      <div className="w-full md:max-w-lg bg-white rounded-t-[2rem] md:rounded-[2rem] max-h-[95vh] md:max-h-[85vh] flex flex-col shadow-2xl animate-in slide-in-from-bottom duration-300">

        {/* Header - Fixed */}
        <div className={`relative p-6 pb-8 ${isHighConfidence ? 'bg-gradient-to-br from-green-600 to-emerald-600' : 'bg-gradient-to-br from-amber-500 to-orange-600'} text-white rounded-t-[2rem] overflow-hidden flex-shrink-0`}>
          {/* Decorative Background Elements */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-xl" />
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-black/10 rounded-full -ml-8 -mb-8 blur-lg" />

          <div className="relative flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-white/20 rounded-xl backdrop-blur-md shadow-sm">
                {isHighConfidence ? (
                  <CheckCircle2 className="h-7 w-7 text-white" />
                ) : (
                  <AlertTriangle className="h-7 w-7 text-white" />
                )}
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  {isHighConfidence ? 'Sucesso!' : 'Atenção'}
                </h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="px-2 py-0.5 bg-black/20 rounded-full text-xs font-medium backdrop-blur-sm border border-white/10">
                    {confidencePercent}% precisão
                  </span>
                  <span className="text-white/80 text-sm">
                    Verifique os dados
                  </span>
                </div>
              </div>
            </div>
            <button
              onClick={onCancel}
              className="p-2 hover:bg-white/20 rounded-full transition-colors"
            >
              <X className="h-6 w-6 text-white/90" />
            </button>
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-6 space-y-5 -mt-4 bg-white rounded-t-[1.5rem] relative z-10">

          {/* AI Badge */}
          <div className="flex justify-center -mt-2 mb-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100/50 shadow-sm">
              <Sparkles className="h-3.5 w-3.5 text-blue-600" />
              <span className="text-xs font-semibold text-blue-700">Smart Scan Detectou</span>
            </div>
          </div>

          {/* Alert for critical missing info */}
          {(!hasApartmentMatch || !result.trackingNumber) && (
            <div className={`p-4 rounded-2xl border ${!result.trackingNumber ? 'bg-red-50 border-red-100 text-red-800' : 'bg-amber-50 border-amber-100 text-amber-800'}`}>
              <div className="flex gap-3">
                <AlertTriangle className="h-5 w-5 flex-shrink-0" />
                <div className="text-sm font-medium">
                  {!result.trackingNumber
                    ? 'Código de rastreio não identificado.'
                    : 'Apartamento não encontrado automaticamente.'}
                </div>
              </div>
            </div>
          )}

          {/* Primary Info Card: Apartment & Tracking */}
          <div className="grid grid-cols-1 gap-4">
            {/* Apartment */}
            <div className={`p-4 rounded-2xl border-2 ${hasApartmentMatch ? 'bg-green-50/50 border-green-100' : 'bg-gray-50 border-dashed border-gray-200'} transition-all`}>
              <div className="flex justify-between items-start mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1">
                  <Building2 className="h-3 w-3" /> Apartamento
                </span>
                {hasApartmentMatch && <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />}
              </div>
              <div className="flex items-baseline gap-2">
                {hasApartmentMatch ? (
                  <span className="text-2xl font-bold text-gray-900">{result.matchedApartmentLabel}</span>
                ) : (
                  <span className="text-lg font-medium text-gray-500 italic">Não identificado</span>
                )}
              </div>
              {result.apartmentNumber && !hasApartmentMatch && (
                <p className="text-xs text-amber-600 mt-1 font-medium">Detectado: {result.apartmentNumber} {result.block ? `- Bloco ${result.block}` : ''}</p>
              )}
            </div>

            {/* Tracking */}
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 relative group">
              <div className="absolute top-3 right-3 opacity-10 group-hover:opacity-20 transition-opacity">
                <Package className="h-12 w-12 text-slate-900" />
              </div>
              <span className="text-xs font-bold uppercase tracking-wider text-gray-400 block mb-1">Código de Rastreio</span>
              <span className={`text-xl font-mono font-bold tracking-tight break-all ${result.trackingNumber ? 'text-slate-900' : 'text-gray-400'}`}>
                {result.trackingNumber || '---'}
              </span>
            </div>
          </div>

          <div className="h-px bg-gray-100 w-full" />

          {/* Recipient Details */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
              <User className="h-4 w-4 text-blue-500" /> Destinatário
            </h3>
            <div className="bg-blue-50/50 border border-blue-100 rounded-2xl p-4 space-y-3">
              <div>
                <span className="text-xs text-blue-400 font-bold uppercase block mb-0.5">Nome</span>
                <span className="text-base font-semibold text-gray-900 block leading-tight">
                  {result.recipientName || <span className="text-gray-400 italic font-normal">Nome não identificado</span>}
                </span>
              </div>

              {(result.recipientStreet || result.recipientCep) && (
                <div className="pt-2 border-t border-blue-100/50">
                  <span className="text-xs text-blue-400 font-bold uppercase block mb-1">Endereço na Etiqueta</span>
                  <div className="text-sm text-gray-600 leading-relaxed">
                    {result.recipientStreet && (
                      <span className="block">{result.recipientStreet}{result.recipientStreetNumber ? `, ${result.recipientStreetNumber}` : ''}</span>
                    )}
                    {result.recipientNeighborhood && <span className="block text-gray-500">{result.recipientNeighborhood}</span>}
                    {result.recipientCep && <span className="block font-mono text-xs mt-1 bg-white/50 w-fit px-1.5 py-0.5 rounded text-blue-700 border border-blue-100">{result.recipientCep}</span>}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Secondary Info Grid */}
          <div className="grid grid-cols-2 gap-3">
            {/* Order Number */}
            <div className="p-3.5 rounded-2xl bg-purple-50/50 border border-purple-100">
              <div className="flex items-center gap-2 mb-1.5">
                <ShoppingBag className="h-3.5 w-3.5 text-purple-600" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-400">Pedido</span>
              </div>
              <div className="font-mono font-bold text-sm text-gray-900 truncate">
                {result.orderNumber || <span className="text-gray-400 font-sans font-normal italic">-</span>}
              </div>
            </div>

            {/* Carrier */}
            <div className="p-3.5 rounded-2xl bg-orange-50/50 border border-orange-100">
              <div className="flex items-center gap-2 mb-1.5">
                <Truck className="h-3.5 w-3.5 text-orange-600" />
                <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400">Transportadora</span>
              </div>
              <div className="font-bold text-sm text-gray-900 truncate">
                {result.carrier || <span className="text-gray-400 font-normal italic">-</span>}
              </div>
            </div>
          </div>

          {/* Sender - Collapsible */}
          {result.senderInfo && (
            <div className="border border-gray-100 rounded-2xl overflow-hidden">
              <button
                onClick={() => setShowSender(!showSender)}
                className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 transition-colors text-left"
              >
                <span className="text-xs font-bold uppercase text-gray-500 flex items-center gap-2">
                  <Package className="h-3.5 w-3.5" /> Remetente
                </span>
                <ChevronDown className={`h-4 w-4 text-gray-400 transition-transform ${showSender ? 'rotate-180' : ''}`} />
              </button>
              {showSender && (
                <div className="p-4 bg-white text-sm text-gray-600 border-t border-gray-100">
                  <p className="whitespace-pre-line">{result.senderInfo}</p>
                </div>
              )}
            </div>
          )}

          {/* Spacer for bottom safe area/buttons */}
          <div className="h-6" />
        </div>

        {/* Footer - Fixed */}
        <div className="p-4 pt-4 md:p-6 bg-white border-t border-gray-100 flex gap-3 flex-shrink-0 pb-safe md:pb-6 rounded-b-[2rem]">
          <Button
            onClick={onEdit}
            variant="outline"
            className="flex-1 h-12 md:h-14 text-base rounded-xl border-gray-200 hover:bg-gray-50 text-gray-700 font-medium"
          >
            <Edit2 className="h-4 w-4 mr-2" />
            Editar
          </Button>
          <Button
            onClick={onConfirm}
            className={`flex-[2] h-12 md:h-14 text-base rounded-xl font-bold shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all
              ${!result.trackingNumber
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white'}`}
            disabled={!result.trackingNumber}
          >
            <CheckCircle2 className="h-5 w-5 mr-2" />
            {hasApartmentMatch ? 'Confirmar' : 'Continuar Manual'}
          </Button>
        </div>

      </div>
    </div>
  );
}
