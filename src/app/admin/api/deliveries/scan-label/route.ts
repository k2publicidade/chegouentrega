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

    // Step 1: Extract text using OCR
    const ocrResult = await extractTextFromImage(imageBase64);
    const rawText = ocrResult.text;
    const confidence = ocrResult.confidence;

    // Step 2: Extract structured data from OCR text
    let trackingNumber = extractTrackingNumber(rawText);
    let recipientName = extractRecipientName(rawText);
    let apartmentNumber = extractApartmentNumber(rawText);
    let block = extractBlock(rawText);
    let carrier = detectCarrier(rawText, trackingNumber || undefined);
    let sizeEstimate = estimateSize(rawText);

    // Step 3: Try to enhance with OpenAI if available
    if (process.env.OPENAI_API_KEY) {
      try {
        const enhanced = await enhanceWithAI(rawText, {
          trackingNumber,
          recipientName,
          apartmentNumber,
          block,
          carrier,
        });

        // Use AI results if they provide more info
        if (enhanced.trackingNumber && !trackingNumber) {
          trackingNumber = enhanced.trackingNumber;
        }
        if (enhanced.recipientName && !recipientName) {
          recipientName = enhanced.recipientName;
        }
        if (enhanced.apartmentNumber && !apartmentNumber) {
          apartmentNumber = enhanced.apartmentNumber;
        }
        if (enhanced.block && !block) {
          block = enhanced.block;
        }
        if (enhanced.carrier && !carrier) {
          carrier = enhanced.carrier;
        }
      } catch (aiError) {
        console.error('AI enhancement failed, using OCR results:', aiError);
      }
    }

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
      confidence,
      rawText,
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

/**
 * Enhance OCR results using OpenAI
 */
async function enhanceWithAI(
  rawText: string,
  extracted: {
    trackingNumber: string | null;
    recipientName: string | null;
    apartmentNumber: string | null;
    block: string | null;
    carrier: string | null;
  }
) {
  const OpenAI = (await import('openai')).default;
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const prompt = `Analise o texto extraido de uma etiqueta de entrega e extraia as informacoes estruturadas.

Texto da etiqueta:
${rawText}

Informacoes ja extraidas (podem estar incompletas ou incorretas):
- Codigo de rastreio: ${extracted.trackingNumber || 'nao encontrado'}
- Nome do destinatario: ${extracted.recipientName || 'nao encontrado'}
- Numero do apartamento: ${extracted.apartmentNumber || 'nao encontrado'}
- Bloco/Torre: ${extracted.block || 'nao encontrado'}
- Transportadora: ${extracted.carrier || 'nao encontrado'}

Por favor, analise o texto e retorne um JSON com as informacoes corretas:
{
  "trackingNumber": "codigo de rastreio ou null",
  "recipientName": "nome do destinatario ou null",
  "apartmentNumber": "numero do apartamento ou null",
  "block": "bloco/torre ou null",
  "carrier": "nome da transportadora ou null"
}

Retorne APENAS o JSON, sem explicacoes.`;

  const completion = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'Voce e um assistente especializado em analisar etiquetas de entrega brasileiras. Extraia informacoes estruturadas do texto OCR.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    temperature: 0.1,
    max_tokens: 500,
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) {
    throw new Error('No response from OpenAI');
  }

  // Parse JSON response
  const jsonMatch = content.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Invalid JSON response from OpenAI');
  }

  return JSON.parse(jsonMatch[0]);
}
