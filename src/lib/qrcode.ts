import QRCode from 'qrcode';
import { nanoid } from 'nanoid';

export interface QRCodeData {
  code: string;
  version: number;
}

/**
 * Generate a unique QR code identifier
 * Uses nanoid for cryptographically secure random IDs
 * Format: CT-XXXXXXXX (CT prefix + 24 alphanumeric chars = easier to type manually)
 */
export async function generateUniqueQRCode(): Promise<string> {
  // Generate a 24-character unique ID with CT prefix for easier identification
  return `CT-${nanoid(24)}`;
}

/**
 * Generate QR code image as data URL
 * Uses raw code directly (no JSON wrapper) for better scanning compatibility
 */
export async function generateQRCodeImage(
  qrCodeUnique: string
): Promise<string> {
  // Use raw code directly - simpler and more compatible with all scanners
  const dataUrl = await QRCode.toDataURL(qrCodeUnique, {
    errorCorrectionLevel: 'H', // High error correction for better reading
    margin: 2, // Slightly larger margin for better detection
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
  // Use raw code directly
  const svgString = await QRCode.toString(qrCodeUnique, {
    type: 'svg',
    errorCorrectionLevel: 'H',
    margin: 2,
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
 * Supports both old format (32 chars) and new format (CT-XXXX, 27 chars total)
 */
export function isValidQRCode(qrCode: string): boolean {
  if (!qrCode) return false;

  // New format: CT-XXXXXXXXXXXXXXXXXXXXXXXX (CT- prefix + 24 chars = 27 total)
  if (/^CT-[A-Za-z0-9_-]{24}$/.test(qrCode)) {
    return true;
  }

  // Old format: 32 alphanumeric chars (for backwards compatibility)
  if (/^[A-Za-z0-9_-]{32}$/.test(qrCode)) {
    return true;
  }

  return false;
}

/**
 * Extract QR code from scanned text
 * Handles multiple formats:
 * 1. Raw code (new format: CT-XXXX or old format: 32 chars)
 * 2. JSON-encoded format {"code":"...","version":1} (legacy)
 * 3. URL-encoded or with extra whitespace
 */
export function extractQRCode(scannedText: string): string {
  if (!scannedText || typeof scannedText !== 'string') {
    return '';
  }

  // Clean up the text
  let trimmed = scannedText.trim();

  // Remove any URL prefix if someone scanned a link
  if (trimmed.includes('://')) {
    const urlParts = trimmed.split('/');
    const lastPart = urlParts[urlParts.length - 1];
    if (lastPart) {
      trimmed = lastPart;
    }
  }

  // Try to parse as JSON first (legacy format from old QR generation)
  try {
    const parsed = JSON.parse(trimmed);
    if (parsed && typeof parsed.code === 'string') {
      return parsed.code;
    }
  } catch {
    // Not JSON, continue to check other formats
  }

  // Check if it's a valid code format
  if (isValidQRCode(trimmed)) {
    return trimmed;
  }

  // Try to find a CT- prefixed code in the text
  const ctMatch = trimmed.match(/CT-[A-Za-z0-9_-]{24}/);
  if (ctMatch) {
    return ctMatch[0];
  }

  // Try to find old format code (32 alphanumeric chars)
  const oldMatch = trimmed.match(/[A-Za-z0-9_-]{32}/);
  if (oldMatch) {
    return oldMatch[0];
  }

  // Return as-is for other formats (API will validate)
  return trimmed;
}
