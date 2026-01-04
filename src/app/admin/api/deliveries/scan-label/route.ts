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
import { processImageParallel, mergeResults, calculateConfidenceScore } from '@/lib/parallel-processor';
import { withVisionRetry, withOCRRetry } from '@/lib/retry-strategy';
import { COMPRESSION_TIERS, compressImage } from '@/lib/image-optimizer';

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

    // FASE 2: Parallel processing with retry strategy
    let extraction: VisionResult;
    let rawTextForLog = '';
    let processingConfidence = 0;

    try {
      console.log('[Scan] Starting FASE 2 parallel processing with retry strategy');

      // Set up parallel processors with retry
      const visionProcessor = async () => {
        try {
          const result = await withVisionRetry(async (attempt) => {
            let imageToUse = imageBase64;

            // Retry with different compression tiers
            if (attempt > 1) {
              const tier =
                attempt === 2 ? COMPRESSION_TIERS.FALLBACK : COMPRESSION_TIERS.ULTRA_LIGHT;
              console.log(`[Scan] Vision retry ${attempt - 1} with ${tier.name} compression`);
              const { compressed } = await compressImage(imageBase64, tier);
              imageToUse = compressed;
            }

            return await extractDataWithVision(imageToUse);
          });

          if (result.success && result.data) {
            processingConfidence = calculateConfidenceScore(result.data);
            console.log(
              `[Scan] Vision succeeded after ${result.attemptCount} attempts (${result.totalDuration.toFixed(0)}ms, confidence: ${processingConfidence}%)`
            );
            return result.data;
          } else {
            throw result.error || new Error('Vision processing failed');
          }
        } catch (error) {
          console.warn('[Scan] Vision processing failed completely:', error);
          throw error;
        }
      };

      const ocrProcessor = async () => {
        try {
          const result = await withOCRRetry(async (attempt) => {
            console.log(`[Scan] OCR attempt ${attempt}`);
            const ocrResult = await extractTextFromImage(imageBase64);
            const rawText = ocrResult.text;

            const addressParts = extractStreetAddress(rawText);
            const senderInfo = extractSenderInfo(rawText);

            return {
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
              matchedApartmentId: null,
              matchedApartmentLabel: null,
              confidence: 75,
              rawText,
            } as VisionResult;
          });

          if (result.success && result.data) {
            const ocrConfidence = calculateConfidenceScore(result.data);
            console.log(
              `[Scan] OCR succeeded after ${result.attemptCount} attempt (${result.totalDuration.toFixed(0)}ms, confidence: ${ocrConfidence}%)`
            );
            return result.data;
          } else {
            throw result.error || new Error('OCR processing failed');
          }
        } catch (error) {
          console.warn('[Scan] OCR processing failed:', error);
          throw error;
        }
      };

      // Run Vision and OCR in parallel (race strategy - first success wins)
      const parallelResult = await processImageParallel(visionProcessor, ocrProcessor);

      if (parallelResult.success && parallelResult.winner) {
        extraction = parallelResult.winner.data;
        processingConfidence = parallelResult.winner.confidence;
        rawTextForLog = JSON.stringify(extraction);

        console.log(
          `[Scan] Parallel processing complete: ${parallelResult.winner.source.toUpperCase()} won in ${parallelResult.totalDuration.toFixed(0)}ms`
        );
      } else {
        throw new Error('Both Vision and OCR processing failed');
      }
    } catch (error: any) {
      console.error('[Scan] Parallel processing error:', error);
      throw error;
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
      confidence: processingConfidence, // Dynamic confidence from parallel processing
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
