'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  CheckCircle2,
  AlertTriangle,
  Package,
  User,
  Home,
  Building2,
  Truck,
  Ruler,
  Edit2,
  X,
  Sparkles,
  ShoppingBag,
  MapPin,
} from 'lucide-react';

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
  MEDIUM: 'Medio',
  LARGE: 'Grande',
  EXTRA_LARGE: 'Extra Grande',
};

export function ScanPreview({ result, onConfirm, onEdit, onCancel }: ScanPreviewProps) {
  const confidencePercent = Math.round(result.confidence);
  const isHighConfidence = confidencePercent >= 70;
  const hasApartmentMatch = !!result.matchedApartmentId;

  // Count how many fields were extracted
  const extractedFields = [
    result.trackingNumber,
    result.orderNumber,
    result.recipientName,
    result.apartmentNumber || result.matchedApartmentId,
    result.carrier,
    result.sizeEstimate,
    result.recipientStreet,
    result.recipientCep,
    result.senderInfo,
  ].filter(Boolean).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <Card className="w-full max-w-lg bg-white rounded-3xl overflow-hidden shadow-2xl">
        <CardContent className="p-0">
          {/* Header */}
          <div className={`p-6 ${isHighConfidence ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-amber-500 to-orange-500'} text-white`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-xl">
                  {isHighConfidence ? (
                    <CheckCircle2 className="h-6 w-6" />
                  ) : (
                    <AlertTriangle className="h-6 w-6" />
                  )}
                </div>
                <div>
                  <h2 className="text-xl font-bold">
                    {isHighConfidence ? 'Etiqueta Detectada!' : 'Verificar Dados'}
                  </h2>
                  <p className="text-white/80 text-sm">
                    {extractedFields} campo(s) extraido(s) - {confidencePercent}% confianca
                  </p>
                </div>
              </div>
              <button
                onClick={onCancel}
                className="p-2 hover:bg-white/20 rounded-xl transition-colors"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-4">
            {/* Extracted Data Cards */}
            <div className="space-y-3">
              {/* Tracking Number */}
              <div className={`flex items-center gap-4 p-4 rounded-xl ${result.trackingNumber ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
                <div className={`p-2 rounded-lg ${result.trackingNumber ? 'bg-green-100' : 'bg-gray-200'}`}>
                  <Package className={`h-5 w-5 ${result.trackingNumber ? 'text-green-600' : 'text-gray-400'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Codigo de Rastreio</p>
                  <p className={`font-mono font-bold truncate ${result.trackingNumber ? 'text-gray-900' : 'text-gray-400 italic'}`}>
                    {result.trackingNumber || 'Nao detectado'}
                  </p>
                </div>
                {result.trackingNumber && <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />}
              </div>

              {/* Apartment */}
              <div className={`flex items-center gap-4 p-4 rounded-xl ${hasApartmentMatch ? 'bg-green-50 border border-green-200' : result.apartmentNumber ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50 border border-gray-200'}`}>
                <div className={`p-2 rounded-lg ${hasApartmentMatch ? 'bg-green-100' : result.apartmentNumber ? 'bg-amber-100' : 'bg-gray-200'}`}>
                  <Home className={`h-5 w-5 ${hasApartmentMatch ? 'text-green-600' : result.apartmentNumber ? 'text-amber-600' : 'text-gray-400'}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Apartamento</p>
                  <p className={`font-bold truncate ${hasApartmentMatch ? 'text-gray-900' : result.apartmentNumber ? 'text-amber-700' : 'text-gray-400 italic'}`}>
                    {result.matchedApartmentLabel || (result.apartmentNumber ? `Apt ${result.apartmentNumber}${result.block ? ` - Bloco ${result.block}` : ''} (nao encontrado)` : 'Nao detectado')}
                  </p>
                </div>
                {hasApartmentMatch ? (
                  <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
                ) : result.apartmentNumber ? (
                  <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0" />
                ) : null}
              </div>

              {/* Recipient Name */}
              {result.recipientName && (
                <div className="flex items-center gap-4 p-4 rounded-xl bg-blue-50 border border-blue-200">
                  <div className="p-2 rounded-lg bg-blue-100">
                    <User className="h-5 w-5 text-blue-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Destinatario</p>
                    <p className="font-bold text-gray-900 truncate">{result.recipientName}</p>
                  </div>
                </div>
              )}

              {/* Order Number */}
              {result.orderNumber && (
                <div className="flex items-center gap-4 p-4 rounded-xl bg-purple-50 border border-purple-200">
                  <div className="p-2 rounded-lg bg-purple-100">
                    <ShoppingBag className="h-5 w-5 text-purple-600" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Numero do Pedido</p>
                    <p className="font-mono font-bold text-gray-900 truncate">{result.orderNumber}</p>
                  </div>
                  <CheckCircle2 className="h-5 w-5 text-purple-500 flex-shrink-0" />
                </div>
              )}

              {/* Recipient Address Section */}
              {(result.recipientStreet || result.recipientCep) && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <div className="flex items-center gap-2 mb-3">
                    <MapPin className="h-4 w-4 text-slate-600" />
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Endereco do Destinatario</p>
                  </div>
                  <div className="space-y-1.5 text-sm text-gray-700">
                    {result.recipientStreet && (
                      <p>
                        {result.recipientStreet}
                        {result.recipientStreetNumber && `, ${result.recipientStreetNumber}`}
                      </p>
                    )}
                    {result.recipientNeighborhood && <p>{result.recipientNeighborhood}</p>}
                    {result.recipientCep && <p className="font-mono">CEP: {result.recipientCep}</p>}
                    {result.recipientComplement && (
                      <p className="text-gray-500 italic">{result.recipientComplement}</p>
                    )}
                  </div>
                </div>
              )}

              {/* Sender Information */}
              {result.senderInfo && (
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="flex items-center gap-2 mb-3">
                    <Package className="h-4 w-4 text-amber-600" />
                    <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Informacoes do Remetente</p>
                  </div>
                  <div className="text-sm text-gray-700 whitespace-pre-line font-medium">
                    {result.senderInfo}
                  </div>
                </div>
              )}

              {/* Carrier & Size */}
              <div className="grid grid-cols-2 gap-3">
                {result.carrier && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-purple-50 border border-purple-200">
                    <div className="p-2 rounded-lg bg-purple-100">
                      <Truck className="h-4 w-4 text-purple-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Transportadora</p>
                      <p className="text-sm font-bold text-gray-900 truncate">{result.carrier}</p>
                    </div>
                  </div>
                )}

                {result.sizeEstimate && (
                  <div className="flex items-center gap-3 p-3 rounded-xl bg-indigo-50 border border-indigo-200">
                    <div className="p-2 rounded-lg bg-indigo-100">
                      <Ruler className="h-4 w-4 text-indigo-600" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Tamanho</p>
                      <p className="text-sm font-bold text-gray-900">{sizeLabels[result.sizeEstimate]}</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Warning for low confidence or missing apartment */}
            {(!isHighConfidence || !hasApartmentMatch) && (
              <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm text-amber-800">
                  {!isHighConfidence && (
                    <p className="mb-1">A qualidade da imagem pode ter afetado a precisao. Verifique os dados antes de confirmar.</p>
                  )}
                  {!hasApartmentMatch && result.apartmentNumber && (
                    <p>O apartamento detectado nao foi encontrado no sistema. Voce precisara seleciona-lo manualmente.</p>
                  )}
                  {!hasApartmentMatch && !result.apartmentNumber && (
                    <p>Nao foi possivel detectar o apartamento. Voce precisara seleciona-lo manualmente.</p>
                  )}
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              <Button
                onClick={onEdit}
                variant="outline"
                className="flex-1 rounded-xl h-12"
              >
                <Edit2 className="h-4 w-4 mr-2" />
                Editar
              </Button>
              <Button
                onClick={onConfirm}
                className="flex-1 bg-blue-600 hover:bg-blue-700 rounded-xl h-12"
                disabled={!result.trackingNumber}
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                {hasApartmentMatch ? 'Confirmar' : 'Continuar'}
              </Button>
            </div>

            {/* AI Badge */}
            <div className="flex items-center justify-center gap-2 text-xs text-gray-400">
              <Sparkles className="h-3 w-3" />
              <span>Processado com AI Smart Scan</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
