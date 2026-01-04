/**
 * Image Optimizer - Multi-tier compression for Smart Scan labels
 * Optimizes images for faster processing while maintaining extraction quality
 */

export interface CompressionTier {
  maxWidth: number;
  quality: number;
  name: 'standard' | 'ultra-light' | 'fallback';
}

export const COMPRESSION_TIERS = {
  STANDARD: { maxWidth: 1600, quality: 0.7, name: 'standard' as const },
  ULTRA_LIGHT: { maxWidth: 800, quality: 0.6, name: 'ultra-light' as const },
  FALLBACK: { maxWidth: 1200, quality: 0.65, name: 'fallback' as const },
} as const;

export interface CompressionMetrics {
  originalSize: number;
  compressedSize: number;
  ratio: number;
  tier: CompressionTier;
  duration: number;
}

/**
 * Compress image to specified tier
 * Returns both the compressed base64 and compression metrics
 */
export async function compressImage(
  base64: string,
  tier: CompressionTier = COMPRESSION_TIERS.STANDARD
): Promise<{ compressed: string; metrics: CompressionMetrics }> {
  return new Promise((resolve, reject) => {
    const startTime = performance.now();
    const originalSize = base64.length;

    const img = new Image();
    img.src = base64;

    img.onerror = () => {
      reject(new Error('Failed to load image'));
    };

    img.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Scale down if wider than max width
        if (width > tier.maxWidth) {
          height = Math.round((height * tier.maxWidth) / width);
          width = tier.maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        if (!ctx) {
          throw new Error('Failed to get canvas context');
        }

        ctx.drawImage(img, 0, 0, width, height);

        const compressed = canvas.toDataURL('image/jpeg', tier.quality);
        const compressedSize = compressed.length;
        const duration = performance.now() - startTime;

        const metrics: CompressionMetrics = {
          originalSize,
          compressedSize,
          ratio: (compressedSize / originalSize) * 100,
          tier,
          duration,
        };

        console.log(
          `[Smart Scan] Image compressed with ${tier.name} tier: ${(metrics.ratio).toFixed(1)}% of original (${(metrics.duration).toFixed(0)}ms)`
        );

        resolve({ compressed, metrics });
      } catch (error) {
        reject(error);
      }
    };
  });
}

/**
 * Select optimal compression tier based on image size
 * Smaller images = more aggressive compression
 */
export function selectOptimalTier(imageSizeBytes: number): CompressionTier {
  // If image is already small, use ultra-light (fastest processing)
  if (imageSizeBytes < 150000) {
    return COMPRESSION_TIERS.ULTRA_LIGHT;
  }

  // For medium images, use fallback
  if (imageSizeBytes < 400000) {
    return COMPRESSION_TIERS.FALLBACK;
  }

  // For large images, use standard
  return COMPRESSION_TIERS.STANDARD;
}

/**
 * Batch compress with multiple tiers for retry strategy
 * Used when initial compression fails extraction
 */
export async function compressImageWithFallback(
  base64: string,
  preferredTier: CompressionTier = COMPRESSION_TIERS.STANDARD
): Promise<{
  compressed: string;
  metrics: CompressionMetrics;
  tried: CompressionTier[];
}> {
  const tried: CompressionTier[] = [];

  try {
    tried.push(preferredTier);
    const result = await compressImage(base64, preferredTier);
    return { ...result, tried };
  } catch (error) {
    console.warn(`[Smart Scan] Compression failed with ${preferredTier.name}, trying fallback`, error);
  }

  try {
    tried.push(COMPRESSION_TIERS.FALLBACK);
    const result = await compressImage(base64, COMPRESSION_TIERS.FALLBACK);
    return { ...result, tried };
  } catch (error) {
    console.warn(`[Smart Scan] Compression failed with fallback, trying ultra-light`, error);
  }

  // Last resort: ultra-light
  tried.push(COMPRESSION_TIERS.ULTRA_LIGHT);
  const result = await compressImage(base64, COMPRESSION_TIERS.ULTRA_LIGHT);
  return { ...result, tried };
}

/**
 * Get human-readable size string
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
}
