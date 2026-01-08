import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

interface InvoiceData {
  invoiceNumber: string;
  issuedAt: Date;
  dueDate: Date;
  amount: number;
  status: string;
  planName: string;
  billingPeriod: string;
  condominium: {
    name: string;
    email: string;
  };
  lineItems?: Array<{
    description: string;
    quantity: number;
    unitPrice: number;
    amount: number;
  }>;
}

/**
 * Generates a PDF invoice
 * @param invoiceData - Invoice data to generate PDF from
 * @returns PDF as blob
 */
export async function generateInvoicePDF(invoiceData: InvoiceData): Promise<Blob> {
  const doc = new jsPDF();

  // Constants
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 20;
  let yPosition = 20;

  // Colors
  const primaryColor: [number, number, number] = [59, 130, 246]; // Blue-600
  const textColor: [number, number, number] = [51, 51, 51];
  const mutedColor: [number, number, number] = [107, 114, 128];

  // ========================================
  // HEADER
  // ========================================

  // Logo/Brand
  doc.setFontSize(24);
  doc.setTextColor(...primaryColor);
  doc.setFont('helvetica', 'bold');
  doc.text('CondomTrack', margin, yPosition);

  // Status badge (top right)
  const statusText = invoiceData.status === 'PAID' ? 'PAGO' : 'PENDENTE';
  const statusColor: [number, number, number] =
    invoiceData.status === 'PAID' ? [16, 185, 129] : [245, 158, 11];

  doc.setFillColor(...statusColor);
  doc.roundedRect(pageWidth - margin - 40, yPosition - 7, 40, 10, 2, 2, 'F');
  doc.setFontSize(10);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text(statusText, pageWidth - margin - 20, yPosition, { align: 'center' });

  yPosition += 10;

  // Company info
  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.setFont('helvetica', 'normal');
  doc.text('Sistema de Gestão de Entregas para Condomínios', margin, yPosition);
  yPosition += 5;
  doc.text('contato@condomtrack.com.br', margin, yPosition);

  yPosition += 15;

  // Divider
  doc.setDrawColor(...mutedColor);
  doc.setLineWidth(0.5);
  doc.line(margin, yPosition, pageWidth - margin, yPosition);

  yPosition += 15;

  // ========================================
  // INVOICE DETAILS
  // ========================================

  // Title
  doc.setFontSize(18);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text('FATURA', margin, yPosition);

  yPosition += 10;

  // Invoice metadata (2 columns)
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');

  const col1X = margin;
  const col2X = pageWidth / 2 + 10;

  // Left column
  doc.setTextColor(...mutedColor);
  doc.text('Número da Fatura:', col1X, yPosition);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text(invoiceData.invoiceNumber, col1X + 40, yPosition);

  // Right column
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  doc.text('Data de Emissão:', col2X, yPosition);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text(
    format(new Date(invoiceData.issuedAt), 'dd/MM/yyyy', { locale: ptBR }),
    col2X + 40,
    yPosition
  );

  yPosition += 7;

  // Left column
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  doc.text('Plano:', col1X, yPosition);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text(invoiceData.planName, col1X + 40, yPosition);

  // Right column
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  doc.text('Vencimento:', col2X, yPosition);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text(
    format(new Date(invoiceData.dueDate), 'dd/MM/yyyy', { locale: ptBR }),
    col2X + 40,
    yPosition
  );

  yPosition += 7;

  // Period
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...mutedColor);
  doc.text('Período:', col1X, yPosition);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  const periodText =
    invoiceData.billingPeriod === 'monthly'
      ? 'Mensal'
      : invoiceData.billingPeriod === 'semiannual'
      ? 'Semestral'
      : 'Anual';
  doc.text(periodText, col1X + 40, yPosition);

  yPosition += 15;

  // ========================================
  // CUSTOMER INFO
  // ========================================

  // Customer box
  doc.setFillColor(249, 250, 251); // Gray-50
  doc.roundedRect(margin, yPosition, pageWidth - 2 * margin, 20, 2, 2, 'F');

  yPosition += 7;

  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.setFont('helvetica', 'bold');
  doc.text('CLIENTE:', margin + 5, yPosition);

  yPosition += 5;

  doc.setFontSize(10);
  doc.setTextColor(...textColor);
  doc.setFont('helvetica', 'bold');
  doc.text(invoiceData.condominium.name, margin + 5, yPosition);

  yPosition += 5;

  doc.setFontSize(9);
  doc.setTextColor(...mutedColor);
  doc.setFont('helvetica', 'normal');
  doc.text(invoiceData.condominium.email, margin + 5, yPosition);

  yPosition += 15;

  // ========================================
  // LINE ITEMS TABLE
  // ========================================

  const lineItems = invoiceData.lineItems || [
    {
      description: `Assinatura ${invoiceData.planName} - ${periodText}`,
      quantity: 1,
      unitPrice: invoiceData.amount,
      amount: invoiceData.amount,
    },
  ];

  autoTable(doc, {
    startY: yPosition,
    head: [['Descrição', 'Qtd', 'Valor Unit.', 'Total']],
    body: lineItems.map((item) => [
      item.description,
      item.quantity.toString(),
      `R$ ${item.unitPrice.toFixed(2)}`,
      `R$ ${item.amount.toFixed(2)}`,
    ]),
    foot: [['', '', 'TOTAL:', `R$ ${invoiceData.amount.toFixed(2)}`]],
    theme: 'striped',
    headStyles: {
      fillColor: primaryColor,
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 10,
    },
    footStyles: {
      fillColor: [243, 244, 246], // Gray-100
      textColor: textColor,
      fontStyle: 'bold',
      fontSize: 11,
    },
    styles: {
      fontSize: 9,
      cellPadding: 5,
    },
    columnStyles: {
      0: { cellWidth: 'auto' },
      1: { cellWidth: 20, halign: 'center' },
      2: { cellWidth: 35, halign: 'right' },
      3: { cellWidth: 35, halign: 'right', fontStyle: 'bold' },
    },
    margin: { left: margin, right: margin },
  });

  // Get the final Y position after the table
  const finalY = (doc as any).lastAutoTable.finalY || yPosition + 50;

  // ========================================
  // FOOTER
  // ========================================

  const footerY = doc.internal.pageSize.getHeight() - 30;

  // Payment info box (if pending)
  if (invoiceData.status !== 'PAID') {
    doc.setFillColor(239, 246, 255); // Blue-50
    doc.roundedRect(margin, finalY + 10, pageWidth - 2 * margin, 25, 2, 2, 'F');

    doc.setFontSize(9);
    doc.setTextColor(...primaryColor);
    doc.setFont('helvetica', 'bold');
    doc.text('INFORMAÇÕES DE PAGAMENTO:', margin + 5, finalY + 17);

    doc.setFontSize(8);
    doc.setTextColor(...textColor);
    doc.setFont('helvetica', 'normal');
    doc.text(
      'Esta fatura será cobrada automaticamente no cartão de crédito cadastrado.',
      margin + 5,
      finalY + 23
    );
    doc.text(
      `Vencimento: ${format(new Date(invoiceData.dueDate), "dd 'de' MMMM 'de' yyyy", {
        locale: ptBR,
      })}`,
      margin + 5,
      finalY + 29
    );
  }

  // Footer divider
  doc.setDrawColor(...mutedColor);
  doc.setLineWidth(0.5);
  doc.line(margin, footerY, pageWidth - margin, footerY);

  // Footer text
  doc.setFontSize(8);
  doc.setTextColor(...mutedColor);
  doc.setFont('helvetica', 'normal');
  doc.text(
    'CondomTrack - Sistema de Gestão de Entregas | www.condomtrack.com.br',
    pageWidth / 2,
    footerY + 5,
    { align: 'center' }
  );
  doc.text(
    `Documento gerado em ${format(new Date(), "dd/MM/yyyy 'às' HH:mm", {
      locale: ptBR,
    })}`,
    pageWidth / 2,
    footerY + 10,
    { align: 'center' }
  );

  // Generate blob
  return doc.output('blob');
}

/**
 * Downloads a PDF invoice
 * @param invoiceData - Invoice data
 * @param filename - Optional custom filename
 */
export async function downloadInvoicePDF(
  invoiceData: InvoiceData,
  filename?: string
): Promise<void> {
  const pdfBlob = await generateInvoicePDF(invoiceData);
  const url = URL.createObjectURL(pdfBlob);
  const link = document.createElement('a');
  link.href = url;
  link.download =
    filename ||
    `fatura-${invoiceData.invoiceNumber}-${format(
      new Date(invoiceData.issuedAt),
      'yyyy-MM-dd'
    )}.pdf`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
