import { NextRequest, NextResponse } from 'next/server';
import { createTenantPrisma } from '@/lib/prisma';
import { getAdminContext } from '@/lib/auth-context';
import {
  extractTextFromImage,
  extractTrackingNumber,
  extractRecipientName,
  extractApartmentNumber,
  extractBlock,
  detectCarrier,
  estimateSize,
  extractCEP,
  extractStreetAddress,
  extractOrderNumber,
  extractSenderInfo,
  extractDataWithVision,
  type VisionResult,
} from '@/lib/ocr';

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

export async function POST(request: NextRequest) {
  try {
    const context = await getAdminContext();

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Nao autenticado' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { imageBase64 } = body;

    if (!imageBase64) {
      return NextResponse.json(
        { success: false, error: 'Imagem nao fornecida' },
        { status: 400 }
      );
    }

    // Use Vision-based extraction (OpenRouter)
    let extraction: VisionResult;
    let rawTextForLog = '';
    try {
      extraction = await extractDataWithVision(imageBase64);
      rawTextForLog = JSON.stringify(extraction);
    } catch (visionError) {
      console.error('Vision extraction failed, falling back to basic OCR:', visionError);
      // Fallback to basic OCR if Vision fails
      const ocrResult = await extractTextFromImage(imageBase64);
      const rawText = ocrResult.text;
      rawTextForLog = rawText;

      const addressParts = extractStreetAddress(rawText);
      const senderInfo = extractSenderInfo(rawText);

      extraction = {
        trackingNumber: extractTrackingNumber(rawText),
        orderNumber: extractOrderNumber(rawText),
        recipientName: extractRecipientName(rawText),
        recipientStreet: addressParts.street,
        recipientStreetNumber: addressParts.number,
        recipientNeighborhood: addressParts.neighborhood,
        recipientCep: extractCEP(rawText),
        recipientComplement: addressParts.complement,
        apartmentNumber: extractApartmentNumber(rawText),
        block: extractBlock(rawText),
        carrier: detectCarrier(rawText),
        sizeEstimate: estimateSize(rawText),
        senderName: senderInfo.senderName,
        senderAddress: senderInfo.senderAddress,
        senderCep: senderInfo.senderCep,
      };
    }

    let {
      trackingNumber,
      orderNumber,
      recipientName,
      recipientStreet,
      recipientStreetNumber,
      recipientNeighborhood,
      recipientCep,
      recipientComplement,
      apartmentNumber,
      block,
      carrier,
      sizeEstimate,
      senderName,
      senderAddress,
      senderCep,
    } = extraction;

    // Format sender info for notes field
    let senderInfo: string | null = null;
    if (senderName || senderAddress || senderCep) {
      const parts: string[] = [];
      if (senderName) parts.push(`Remetente: ${senderName}`);
      if (senderAddress) parts.push(`Endereço: ${senderAddress}`);
      if (senderCep) parts.push(`CEP: ${senderCep}`);
      senderInfo = parts.join('\n');
    }

    // Step 4: Try to match apartment in database
    let matchedApartmentId: string | null = null;
    let matchedApartmentLabel: string | null = null;

    if (apartmentNumber || recipientName || recipientCep) {
      const db = createTenantPrisma(context.condominiumId);

      // Priority 1: Try exact apartment number match
      if (apartmentNumber) {
        const apartments = await db.apartment.findMany({
          where: {
            active: true,
            OR: [
              { number: apartmentNumber },
              { number: { contains: apartmentNumber } },
            ],
            ...(block ? { block: { equals: block, mode: 'insensitive' as const } } : {}),
          },
          take: 5,
        });

        if (apartments.length === 1) {
          matchedApartmentId = apartments[0].id;
          matchedApartmentLabel = apartments[0].block
            ? `Bloco ${apartments[0].block} - Apt ${apartments[0].number}`
            : `Apt ${apartments[0].number}`;
        }
      }

      // Priority 2: If no apartment match, try by CEP
      if (!matchedApartmentId && recipientCep) {
        const normalizedCep = recipientCep.replace(/\D/g, '');
        const apartments = await db.apartment.findMany({
          where: {
            active: true,
            cep: { contains: normalizedCep },
          },
          take: 5,
        });

        if (apartments.length === 1) {
          matchedApartmentId = apartments[0].id;
          matchedApartmentLabel = apartments[0].block
            ? `Bloco ${apartments[0].block} - Apt ${apartments[0].number}`
            : `Apt ${apartments[0].number}`;
        }
      }

      // Priority 3: If no match yet, try by resident name
      if (!matchedApartmentId && recipientName) {
        const apartments = await db.apartment.findMany({
          where: {
            active: true,
            residentName: { contains: recipientName, mode: 'insensitive' as const },
          },
          take: 5,
        });

        if (apartments.length === 1) {
          matchedApartmentId = apartments[0].id;
          matchedApartmentLabel = apartments[0].block
            ? `Bloco ${apartments[0].block} - Apt ${apartments[0].number}`
            : `Apt ${apartments[0].number}`;
        }
      }
    }

    const result: ScanResult = {
      trackingNumber,
      orderNumber,
      recipientName,
      recipientStreet,
      recipientStreetNumber,
      recipientNeighborhood,
      recipientCep,
      recipientComplement,
      apartmentNumber,
      block,
      carrier,
      sizeEstimate,
      senderInfo,
      matchedApartmentId,
      matchedApartmentLabel,
      confidence: 100, // AI Vision is high confidence
      rawText: rawTextForLog,
    };

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error: any) {
    console.error('Scan label error:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Erro ao processar etiqueta' },
      { status: 500 }
    );
  }
}
