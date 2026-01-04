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
  extractDataWithVision,
  type VisionResult,
} from '@/lib/ocr';

interface ScanResult {
  trackingNumber: string | null;
  recipientName: string | null;
  apartmentNumber: string | null;
  block: string | null;
  carrier: string | null;
  sizeEstimate: 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE' | null;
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
      extraction = {
        trackingNumber: extractTrackingNumber(rawText),
        recipientName: extractRecipientName(rawText),
        apartmentNumber: extractApartmentNumber(rawText),
        block: extractBlock(rawText),
        carrier: detectCarrier(rawText),
        sizeEstimate: estimateSize(rawText),
      };
    }

    let {
      trackingNumber,
      recipientName,
      apartmentNumber,
      block,
      carrier,
      sizeEstimate,
    } = extraction;

    // Step 4: Try to match apartment in database
    let matchedApartmentId: string | null = null;
    let matchedApartmentLabel: string | null = null;

    if (apartmentNumber || recipientName) {
      const db = createTenantPrisma(context.condominiumId);

      // Try exact apartment number match first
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

      // If no exact match, try by resident name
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
      recipientName,
      apartmentNumber,
      block,
      carrier,
      sizeEstimate,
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
