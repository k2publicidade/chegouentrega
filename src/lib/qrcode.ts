import QRCode from 'qrcode';
import { nanoid } from 'nanoid';

export interface QRCodeData {
  code: string;
  version: number;
}

/**
 * Generate a unique QR code identifier
 * Uses nanoid for cryptographically secure random IDs
 */
export async function generateUniqueQRCode(): Promise<string> {
  // Generate a 32-character unique ID
  return nanoid(32);
}

/**
 * Generate QR code image as data URL
 */
export async function generateQRCodeImage(
  qrCodeUnique: string
): Promise<string> {
  const qrData: QRCodeData = {
    code: qrCodeUnique,
    version: 1,
  };

  const qrString = JSON.stringify(qrData);

  const dataUrl = await QRCode.toDataURL(qrString, {
    errorCorrectionLevel: 'H',
    margin: 1,
    width: 300,
    color: {
      dark: '#000000',
      light: '#FFFFFF'
    }
  });

  return dataUrl;
}

/**
 * Generate QR code as SVG string
 * Better for printing/scaling
 */
export async function generateQRCodeSVG(
  qrCodeUnique: string
): Promise<string> {
  const qrData: QRCodeData = {
    code: qrCodeUnique,
    version: 1,
  };

  const qrString = JSON.stringify(qrData);

  const svgString = await QRCode.toString(qrString, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin: 1,
    width: 300,
  });

  return svgString;
}

/**
 * Parse QR code data from scanned string
 * Returns null if invalid format
 */
export function parseQRCodeData(qrString: string): QRCodeData | null {
  try {
    const data = JSON.parse(qrString);

    if (!data.code || typeof data.code !== 'string') {
      return null;
    }

    if (!data.version || typeof data.version !== 'number') {
      return null;
    }

    return {
      code: data.code,
      version: data.version
    };
  } catch {
    return null;
  }
}

/**
 * Validate QR code format
 */
export function isValidQRCode(qrCode: string): boolean {
  // Check if it's a valid nanoid (alphanumeric, 32 chars)
  return /^[A-Za-z0-9_-]{32}$/.test(qrCode);
}

/**
 * Extract QR code from scanned text
 * Handles both JSON-encoded format {"code":"...","version":1} and raw codes
 */
export function extractQRCode(scannedText: string): string {
  if (!scannedText || typeof scannedText !== 'string') {
    return '';
  }

  const trimmed = scannedText.trim();

  // Try to parse as JSON first (format from our QR generation)
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed.code === 'string') {
      return parsed.code;
    }
  } catch {
    // Not JSON, continue to check other formats
  }

  // Check if it's already a valid raw code
  if (isValidQRCode(trimmed)) {
    return trimmed;
  }

  // Return as-is for other formats (API will validate)
  return trimmed;
}
