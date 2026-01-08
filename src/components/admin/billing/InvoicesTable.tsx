'use client';

import { useState } from 'react';
import { InvoiceListItem } from '@/types/billing';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FileText, Download, Receipt, Loader2 } from 'lucide-react';
import { formatDateBR } from '@/lib/utils';
import { downloadInvoicePDF } from '@/lib/pdf-generator';

interface InvoicesTableProps {
  invoices: InvoiceListItem[];
}

export function InvoicesTable({ invoices }: InvoicesTableProps) {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
      PAID: { label: 'Paga', variant: 'default' },
      PENDING: { label: 'Pendente', variant: 'secondary' },
      FAILED: { label: 'Falhou', variant: 'destructive' },
      CANCELLED: { label: 'Cancelada', variant: 'outline' },
    };

    const config = variants[status] || { label: status, variant: 'outline' as const };
    return <Badge variant={config.variant} className="text-xs">{config.label}</Badge>;
  };

  const handleDownloadInvoice = async (invoice: InvoiceListItem) => {
    try {
      setDownloadingId(invoice.id);

      // Fetch full invoice data from API
      const response = await fetch(`/api/admin/billing/invoices/${invoice.id}`);
      if (!response.ok) throw new Error('Erro ao buscar dados da fatura');

      const invoiceData = await response.json();

      // Generate and download PDF
      await downloadInvoicePDF({
        invoiceNumber: invoiceData.stripeInvoiceId || invoice.id.substring(0, 8).toUpperCase(),
        issuedAt: new Date(invoiceData.issuedAt),
        dueDate: new Date(invoiceData.dueDate || invoiceData.issuedAt),
        amount: invoiceData.amount,
        status: invoiceData.status,
        planName: invoiceData.subscription?.plan?.name || 'Plano',
        billingPeriod: invoiceData.subscription?.billingPeriod || 'monthly',
        condominium: {
          name: invoiceData.subscription?.condominium?.name || 'Condomínio',
          email: invoiceData.subscription?.condominium?.adminEmail || '',
        },
      });
    } catch (error) {
      console.error('Erro ao baixar fatura:', error);
      alert('Erro ao gerar PDF da fatura. Por favor, tente novamente.');
    } finally {
      setDownloadingId(null);
    }
  };

  if (invoices.length === 0) {
    return (
      <div className="bg-white border border-slate-100 shadow-premium rounded-[2.5rem] overflow-hidden">
        <div className="p-6 md:p-8 border-b border-slate-50 bg-slate-50/30">
          <h2 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-3">
            <Receipt className="h-6 w-6 text-blue-600" />
            Histórico de Faturas
          </h2>
        </div>
        <div className="p-8 text-center">
          <FileText className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <p className="text-slate-500 font-semibold">Nenhuma fatura encontrada</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-100 shadow-premium rounded-[2.5rem] overflow-hidden">
      {/* Header */}
      <div className="p-6 md:p-8 border-b border-slate-50 bg-slate-50/30">
        <h2 className="text-xl md:text-2xl font-black text-slate-900 flex items-center gap-3">
          <Receipt className="h-6 w-6 text-blue-600" />
          Histórico de Faturas
        </h2>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-slate-50/50 border-b border-slate-100">
            <tr>
              <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">
                Data
              </th>
              <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">
                Descrição
              </th>
              <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">
                Valor
              </th>
              <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-left text-xs font-black text-slate-500 uppercase tracking-wider">
                Ações
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="hover:bg-slate-50/30 transition-colors">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-bold text-slate-900">
                    {formatDateBR(invoice.issuedAt)}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm font-semibold text-slate-700">
                    Assinatura Mensal
                  </div>
                  {invoice.stripeInvoiceId && (
                    <div className="text-xs text-slate-400 font-mono mt-1">
                      {invoice.stripeInvoiceId}
                    </div>
                  )}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-black text-slate-900">
                    {new Intl.NumberFormat('pt-BR', {
                      style: 'currency',
                      currency: 'BRL'
                    }).format(invoice.amount)}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  {getStatusBadge(invoice.status)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDownloadInvoice(invoice)}
                    disabled={downloadingId === invoice.id}
                    className="rounded-xl"
                  >
                    {downloadingId === invoice.id ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Gerando...
                      </>
                    ) : (
                      <>
                        <Download className="h-4 w-4 mr-2" />
                        Baixar PDF
                      </>
                    )}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
