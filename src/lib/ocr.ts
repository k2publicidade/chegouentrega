import Tesseract from 'tesseract.js';

export interface OCRResult {
  text: string;
  confidence: number;
}

export interface VisionResult {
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
  senderName: string | null;
  senderAddress: string | null;
  senderCep: string | null;
}

/**
 * Extract text from an image using Tesseract.js OCR
 * @param imageData - Base64 encoded image or image URL
 * @returns OCR result with extracted text and confidence
 */
export async function extractTextFromImage(imageData: string): Promise<OCRResult> {
  try {
    const result = await Tesseract.recognize(
      imageData,
      'por+eng', // Portuguese and English
      {
        logger: (m) => {
          if (process.env.NODE_ENV === 'development') {
            console.log(`OCR Progress: ${m.status} - ${Math.round(m.progress * 100)}%`);
          }
        },
      }
    );

    return {
      text: result.data.text,
      confidence: result.data.confidence,
    };
  } catch (error) {
    console.error('OCR Error:', error);
    throw new Error('Falha ao processar imagem');
  }
}

/**
 * Extract tracking number from OCR text
 * Supports common Brazilian carrier formats
 */
export function extractTrackingNumber(text: string): string | null {
  // Common Brazilian tracking patterns
  const patterns = [
    // Correios (BR123456789BR)
    /\b[A-Z]{2}\d{9}[A-Z]{2}\b/gi,
    // Sedex/PAC variations
    /\b[A-Z]{2}\s?\d{3}\s?\d{3}\s?\d{3}\s?[A-Z]{2}\b/gi,
    // Jadlog, Total Express, etc (numbers only)
    /\b\d{13,20}\b/g,
    // Mercado Livre format
    /\bME\d{9}[A-Z]{2}\b/gi,
    // Amazon format
    /\bTB[A-Z0-9]{10,15}\b/gi,
  ];

  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (matches && matches.length > 0) {
      // Clean up the match (remove spaces)
      return matches[0].replace(/\s/g, '').toUpperCase();
    }
  }

  return null;
}

/**
 * Extract recipient name from OCR text
 */
export function extractRecipientName(text: string): string | null {
  // Common patterns for recipient
  const patterns = [
    /(?:destinatario|para|recipient|nome)[:\s]+([A-Za-z\s]{3,50})/i,
    /(?:^|\n)([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/m,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return null;
}

/**
 * Extract apartment number from OCR text
 */
export function extractApartmentNumber(text: string): string | null {
  // Common patterns for apartment
  const patterns = [
    /(?:apt|apto|apartamento|ap)[.\s:]*(\d{1,4}[A-Za-z]?)/i,
    /(?:unidade|un)[.\s:]*(\d{1,4}[A-Za-z]?)/i,
    /\bn[.\s:]*(\d{1,4})\b/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }

  return null;
}

/**
 * Extract block/tower from OCR text
 */
export function extractBlock(text: string): string | null {
  const patterns = [
    /(?:bloco|bl|torre|tower)[.\s:]*([A-Za-z0-9]{1,5})/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim().toUpperCase();
    }
  }

  return null;
}

/**
 * Detect carrier from OCR text or tracking number
 */
export function detectCarrier(text: string, trackingNumber?: string): string | null {
  const lowerText = text.toLowerCase();
  const tracking = trackingNumber?.toUpperCase() || '';

  // Check text for carrier names
  if (lowerText.includes('correios') || lowerText.includes('sedex') || lowerText.includes('pac')) {
    return 'Correios';
  }
  if (lowerText.includes('jadlog')) return 'Jadlog';
  if (lowerText.includes('total express') || lowerText.includes('totalexpress')) return 'Total Express';
  if (lowerText.includes('azul cargo')) return 'Azul Cargo';
  if (lowerText.includes('fedex')) return 'FedEx';
  if (lowerText.includes('dhl')) return 'DHL';
  if (lowerText.includes('ups')) return 'UPS';
  if (lowerText.includes('mercado livre') || lowerText.includes('mercado envios')) return 'Mercado Envios';
  if (lowerText.includes('amazon') || lowerText.includes('amzn')) return 'Amazon';
  if (lowerText.includes('loggi')) return 'Loggi';
  if (lowerText.includes('kanguru')) return 'Kanguru';

  // Check tracking number format
  if (/^[A-Z]{2}\d{9}[A-Z]{2}$/.test(tracking)) return 'Correios';
  if (/^ME\d{9}[A-Z]{2}$/.test(tracking)) return 'Mercado Envios';
  if (/^TB[A-Z0-9]+$/.test(tracking)) return 'Amazon';

  return null;
}

/**
 * Estimate package size based on text or context
 */
export function estimateSize(text: string): 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE' | null {
  const lowerText = text.toLowerCase();

  // Size keywords
  if (lowerText.includes('envelope') || lowerText.includes('carta') || lowerText.includes('documento')) {
    return 'SMALL';
  }
  if (lowerText.includes('caixa pequena') || lowerText.includes('small')) {
    return 'SMALL';
  }
  if (lowerText.includes('caixa media') || lowerText.includes('medium') || lowerText.includes('medio')) {
    return 'MEDIUM';
  }
  if (lowerText.includes('caixa grande') || lowerText.includes('large') || lowerText.includes('grande')) {
    return 'LARGE';
  }
  if (lowerText.includes('extra grande') || lowerText.includes('extra large') || lowerText.includes('xl')) {
    return 'EXTRA_LARGE';
  }

  return null;
}

/**
 * Extract CEP (Brazilian postal code) from OCR text
 * Handles formats: 12345-678 or 12345678
 */
export function extractCEP(text: string): string | null {
  const patterns = [
    /\b\d{5}-\d{3}\b/g,  // 12345-678
    /\b\d{5}\d{3}\b/g,   // 12345678
    /(?:CEP|cep)[:\s]*(\d{5}-?\d{3})/i,
  ];

  for (const pattern of patterns) {
    const matches = text.match(pattern);
    if (matches && matches.length > 0) {
      const cep = matches[0].replace(/\D/g, '');
      if (cep.length === 8) {
        return `${cep.slice(0, 5)}-${cep.slice(5)}`;
      }
    }
  }
  return null;
}

/**
 * Extract street address from OCR text
 */
export function extractStreetAddress(text: string): {
  street: string | null;
  number: string | null;
  neighborhood: string | null;
  complement: string | null;
} {
  // Common patterns for Brazilian addresses
  const streetPattern = /(?:Rua|Av|Avenida|R\.|Av\.)\s+([A-Za-zÀ-ú\s]+?)(?:,|\s+n[°º]?\s*(\d+[A-Za-z]?))/i;
  const neighborhoodPattern = /(?:Bairro|B\.|Setor)[:\s]+([A-Za-zÀ-ú\s]+?)(?:\n|,|$)/i;
  const complementPattern = /(?:Complemento|Compl\.|Apto|Apt|Bloco|Torre|Sala)[:\s]+([A-Za-z0-9\s\-]+?)(?:\n|,|$)/i;

  const streetMatch = text.match(streetPattern);
  const neighborhoodMatch = text.match(neighborhoodPattern);
  const complementMatch = text.match(complementPattern);

  return {
    street: streetMatch?.[1]?.trim() || null,
    number: streetMatch?.[2]?.trim() || null,
    neighborhood: neighborhoodMatch?.[1]?.trim() || null,
    complement: complementMatch?.[1]?.trim() || null,
  };
}

/**
 * Extract order number from OCR text (marketplace order ID, different from tracking)
 */
export function extractOrderNumber(text: string): string | null {
  const patterns = [
    /(?:Pedido|Order|Nº Pedido|N° Pedido)[:\s#]*(\d{5,15})/i,
    /(?:^|\s)#(\d{5,15})\b/,
    /\bORDER[:\s#]*([A-Z0-9\-]{5,20})\b/i,
    /\bPEDIDO[:\s#]*([A-Z0-9\-]{5,15})\b/i,
  ];

  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      return match[1].trim();
    }
  }
  return null;
}

/**
 * Extract sender information from OCR text
 */
export function extractSenderInfo(text: string): {
  senderName: string | null;
  senderAddress: string | null;
  senderCep: string | null;
} {
  const senderNamePattern = /(?:Remetente|Sender|De|From)[:\s]+([A-Za-zÀ-ú\s]{3,50})(?:\n|,|$)/i;
  // For sender address, look after "Remetente" section
  const senderSectionMatch = text.match(/(?:Remetente|Sender|De|From)[:\s\n]+([\s\S]{0,200}?)(?:Destinatário|Recipient|CEP|$)/i);

  const senderNameMatch = text.match(senderNamePattern);
  const senderName = senderNameMatch?.[1]?.trim() || null;
  const senderSection = senderSectionMatch?.[1] || '';

  // Extract CEP from sender section
  const senderCep = senderSection ? extractCEP(senderSection) : null;

  // Clean up sender address (remove name and CEP)
  let senderAddress = senderSection
    .replace(senderName || '', '')
    .replace(senderCep || '', '')
    .replace(/[,:\n]+/g, ' ')
    .trim();

  return {
    senderName,
    senderAddress: senderAddress ? senderAddress.substring(0, 150) : null,
    senderCep,
  };
}

/**
 * Extract structured information from an image using OpenRouter (Gemini 2.0 Flash)
 */
export async function extractDataWithVision(imageBase64: string): Promise<VisionResult> {
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    throw new Error('OPENROUTER_API_KEY não configurado');
  }

  console.log('[Vision] Iniciando extração com Gemini 2.0 Flash via OpenRouter...');

  const prompt = `Você é um especialista em logística brasileira. Analise a imagem da etiqueta de transporte fornecida e extraia as informações estruturadas.

IMPORTANTE: Diferencie entre NÚMERO DE PEDIDO e CÓDIGO DE RASTREAMENTO:
- Número de Pedido: Código do marketplace (ex: #12345, Pedido: 987654)
- Código de Rastreamento: Código dos Correios/transportadora (ex: BR123456789BR)

DESTINATÁRIO (Recipient):
1. Nome completo do destinatário
2. Endereço completo:
   - Rua/Avenida
   - Número
   - Bairro
   - CEP (formato: 12345-678 ou 12345678)
   - Complemento (apartamento, bloco, torre - se estiver no endereço)
3. Número do apartamento específico (extrair do complemento ou campo separado)
4. Bloco ou Torre (se houver)

ENCOMENDA (Package):
5. Número de Pedido do marketplace (diferente do rastreamento)
6. Código de rastreamento dos Correios/transportadora
7. Transportadora (Correios, Loggi, Mercado Livre, etc)
8. Estimativa de tamanho (SMALL, MEDIUM, LARGE, EXTRA_LARGE)

REMETENTE (Sender):
9. Nome do remetente
10. Endereço do remetente (rua, número, bairro, cidade, estado)
11. CEP do remetente

Retorne APENAS um objeto JSON válido no seguinte formato:
{
  "trackingNumber": "string ou null",
  "orderNumber": "string ou null",
  "recipientName": "string ou null",
  "recipientStreet": "string ou null",
  "recipientStreetNumber": "string ou null",
  "recipientNeighborhood": "string ou null",
  "recipientCep": "string ou null",
  "recipientComplement": "string ou null",
  "apartmentNumber": "string ou null",
  "block": "string ou null",
  "carrier": "string ou null",
  "sizeEstimate": "SMALL" | "MEDIUM" | "LARGE" | "EXTRA_LARGE" | null,
  "senderName": "string ou null",
  "senderAddress": "string ou null",
  "senderCep": "string ou null"
}`;

  try {
    const formattedImage = imageBase64.startsWith('data:') ? imageBase64 : `data:image/jpeg;base64,${imageBase64}`;

    console.log(`[Vision] Enviando imagem (${Math.round(formattedImage.length / 1024)} KB) para OpenRouter...`);

    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': 'https://chegouentrega.com.br',
        'X-Title': 'Chegou Entrega',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.0-flash-exp:free',
        messages: [
          {
            role: 'user',
            content: [
              { type: 'text', text: prompt },
              {
                type: 'image_url',
                image_url: {
                  url: formattedImage,
                },
              },
            ],
          },
        ],
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('[Vision] Erro na resposta do OpenRouter:', response.status, errorData);
      throw new Error(`OpenRouter error: ${response.status}`);
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      console.error('[Vision] Resposta vazia do OpenRouter:', data);
      throw new Error('Sem resposta do OpenRouter');
    }

    console.log('[Vision] Resposta recebida com sucesso. Processando JSON...');

    // Clean JSON response (remove markdown if present)
    const jsonStr = content.replace(/^```json\n?/, '').replace(/\n?```$/, '').trim();

    try {
      const result = JSON.parse(jsonStr) as VisionResult;
      console.log('[Vision] JSON processado com sucesso:', {
        tracking: result.trackingNumber,
        apt: result.apartmentNumber,
        carrier: result.carrier
      });
      return result;
    } catch (parseError) {
      console.error('[Vision] Erro ao processar JSON:', parseError, 'Content:', content);
      // Try to extract JSON with regex if direct parse fails
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as VisionResult;
      }
      throw parseError;
    }
  } catch (error) {
    console.error('[Vision] Erro catastrófico na extração:', error);
    throw new Error('Falha ao analisar imagem com IA');
  }
}
