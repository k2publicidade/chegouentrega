'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface QRCodeDisplayProps {
  qrCodeImage: string; // Data URL
  qrCodeUnique: string;
  deliveryInfo: {
    trackingNumber: string;
    apartmentNumber: string;
  };
}

export function QRCodeDisplay({ qrCodeImage, qrCodeUnique, deliveryInfo }: QRCodeDisplayProps) {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = qrCodeImage;
    link.download = `qrcode-${deliveryInfo.trackingNumber}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>QR Code - ${deliveryInfo.trackingNumber}</title>
            <style>
              body {
                margin: 0;
                padding: 20px;
                display: flex;
                flex-direction: column;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                font-family: Arial, sans-serif;
              }
              .qr-container {
                text-align: center;
              }
              img {
                max-width: 300px;
                height: auto;
              }
              .info {
                margin-top: 20px;
              }
              .info p {
                margin: 5px 0;
                font-size: 14px;
              }
              @media print {
                body {
                  padding: 0;
                }
              }
            </style>
          </head>
          <body>
            <div class="qr-container">
              <img src="${qrCodeImage}" alt="QR Code" />
              <div class="info">
                <p><strong>Código de Rastreio:</strong> ${deliveryInfo.trackingNumber}</p>
                <p><strong>Apartamento:</strong> ${deliveryInfo.apartmentNumber}</p>
              </div>
            </div>
          </body>
        </html>
      `);
      printWindow.document.close();
      printWindow.focus();
      setTimeout(() => {
        printWindow.print();
        printWindow.close();
      }, 250);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrCodeUnique);
      alert('Código QR copiado para a área de transferência!');
    } catch (err) {
      alert('Erro ao copiar código');
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>QR Code da Entrega</CardTitle>
        <CardDescription>
          Use este QR code para rastreamento e confirmação de retirada
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* QR Code Image */}
        <div className="flex justify-center">
          <div className="w-full max-w-[292px] border-2 border-border rounded-lg p-4 bg-white">
            <img
              src={qrCodeImage}
              alt="QR Code"
              className="w-full h-auto aspect-square"
            />
          </div>
        </div>

        {/* Delivery Info */}
        <div className="text-center space-y-1 [overflow-wrap:anywhere]">
          <p className="text-sm text-muted-foreground">
            <strong>Rastreio:</strong> {deliveryInfo.trackingNumber}
          </p>
          <p className="text-sm text-muted-foreground">
            <strong>Apartamento:</strong> {deliveryInfo.apartmentNumber}
          </p>
        </div>

        {/* Actions */}
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,8.5rem),1fr))] gap-2">
          <Button onClick={handleDownload} variant="outline" className="flex-1">
            📥 Baixar PNG
          </Button>
          <Button onClick={handlePrint} variant="outline" className="flex-1">
            🖨️ Imprimir
          </Button>
          <Button onClick={handleCopy} variant="outline" className="flex-1">
            📋 Copiar Código
          </Button>
        </div>

        {/* QR Code String (for debugging) */}
        <div className="text-xs text-muted-foreground font-mono break-all bg-muted p-2 rounded">
          {qrCodeUnique}
        </div>
      </CardContent>
    </Card>
  );
}
