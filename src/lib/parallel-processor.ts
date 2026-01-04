/**
 * Parallel Processor - Run Vision API and OCR in parallel
 * FASE 2: Parallel processing with confidence scoring
 */

import { VisionResult } from './ocr';

export interface ParallelResult {
  source: 'vision' | 'ocr';
  data: VisionResult;
  confidence: number;
  duration: number;
  error?: Error;
}

export interface DualProcessingResult {
  success: boolean;
  winner: ParallelResult | null;
  vision: ParallelResult | null;
  ocr: ParallelResult | null;
  totalDuration: number;
  strategy: 'race' | 'all'; // race = first success, all = best confidence
}

/**
 * Calculate extraction confidence score (0-100)
 * Based on how many fields were successfully extracted
 */
export function calculateConfidenceScore(result: VisionResult): number {
  const fields = [
    result.trackingNumber,
    result.orderNumber,
    result.recipientName,
    result.recipientStreet,
    result.recipientStreetNumber,
    result.recipientNeighborhood,
    result.recipientCep,
    result.recipientComplement,
    result.apartmentNumber,
    result.block,
    result.carrier,
    result.sizeEstimate,
    result.senderName,
    result.senderAddress,
    result.senderCep,
  ];

  const extractedCount = fields.filter((f) => f !== null && f !== undefined && f !== '').length;
  const confidence = Math.round((extractedCount / fields.length) * 100);

  return Math.max(0, Math.min(100, confidence)); // Clamp 0-100
}

/**
 * Process image with Vision and OCR in parallel
 * Returns first successful result (race strategy)
 */
export async function processImageParallel(
  visionProcessor: () => Promise<VisionResult>,
  ocrProcessor: () => Promise<VisionResult>
): Promise<DualProcessingResult> {
  const startTime = performance.now();
  let visionResult: ParallelResult | null = null;
  let ocrResult: ParallelResult | null = null;
  let winner: ParallelResult | null = null;

  // Create timed processors
  const timedVision = (async () => {
    const vStart = performance.now();
    try {
      const data = await visionProcessor();
      const duration = performance.now() - vStart;
      const confidence = calculateConfidenceScore(data);

      visionResult = { source: 'vision', data, confidence, duration };
      console.log(
        `[Parallel] Vision completed in ${duration.toFixed(0)}ms with ${confidence}% confidence`
      );

      return visionResult;
    } catch (error) {
      const duration = performance.now() - vStart;
      const err = error instanceof Error ? error : new Error(String(error));
      visionResult = {
        source: 'vision',
        data: {} as VisionResult,
        confidence: 0,
        duration,
        error: err,
      };

      console.warn(`[Parallel] Vision failed after ${duration.toFixed(0)}ms:`, err.message);
      throw error;
    }
  })();

  const timedOCR = (async () => {
    // Stagger OCR start by 2 seconds to let Vision have a head start
    await new Promise((resolve) => setTimeout(resolve, 2000));

    const oStart = performance.now();
    try {
      const data = await ocrProcessor();
      const duration = performance.now() - oStart;
      const confidence = calculateConfidenceScore(data);

      ocrResult = { source: 'ocr', data, confidence, duration };
      console.log(
        `[Parallel] OCR completed in ${duration.toFixed(0)}ms with ${confidence}% confidence`
      );

      return ocrResult;
    } catch (error) {
      const duration = performance.now() - oStart;
      const err = error instanceof Error ? error : new Error(String(error));
      ocrResult = {
        source: 'ocr',
        data: {} as VisionResult,
        confidence: 0,
        duration,
        error: err,
      };

      console.warn(`[Parallel] OCR failed after ${duration.toFixed(0)}ms:`, err.message);
      throw error;
    }
  })();

  try {
    // Race strategy: First successful result wins
    winner = await Promise.race([timedVision, timedOCR]);

    const totalDuration = performance.now() - startTime;
    console.log(
      `[Parallel] ${winner.source.toUpperCase()} won the race (${totalDuration.toFixed(0)}ms total)`
    );

    return {
      success: true,
      winner,
      vision: visionResult,
      ocr: ocrResult,
      totalDuration,
      strategy: 'race',
    };
  } catch (error) {
    // Both failed, return error
    const totalDuration = performance.now() - startTime;

    console.error('[Parallel] Both Vision and OCR failed, using best attempt');

    // Return the result with higher confidence, or first attempt if both failed
    let bestAttempt: ParallelResult | null = null;
    if (visionResult && ocrResult) {
      const vConf = (visionResult as ParallelResult).confidence || 0;
      const oConf = (ocrResult as ParallelResult).confidence || 0;
      bestAttempt = vConf >= oConf ? visionResult : ocrResult;
    } else {
      bestAttempt = visionResult || ocrResult;
    }

    return {
      success: false,
      winner: bestAttempt,
      vision: visionResult,
      ocr: ocrResult,
      totalDuration,
      strategy: 'race',
    };
  }
}

/**
 * Waiting strategy: Wait for both to complete and pick the best result
 * Used when we have more time available
 */
export async function processImageOptimal(
  visionProcessor: () => Promise<VisionResult>,
  ocrProcessor: () => Promise<VisionResult>
): Promise<DualProcessingResult> {
  const startTime = performance.now();
  let visionResult: ParallelResult | null = null;
  let ocrResult: ParallelResult | null = null;

  const timedVision = (async () => {
    const vStart = performance.now();
    try {
      const data = await visionProcessor();
      const duration = performance.now() - vStart;
      const confidence = calculateConfidenceScore(data);

      visionResult = { source: 'vision', data, confidence, duration };
      return visionResult;
    } catch (error) {
      const duration = performance.now() - vStart;
      const err = error instanceof Error ? error : new Error(String(error));
      visionResult = {
        source: 'vision',
        data: {} as VisionResult,
        confidence: 0,
        duration,
        error: err,
      };
      return visionResult;
    }
  })();

  const timedOCR = (async () => {
    const oStart = performance.now();
    try {
      const data = await ocrProcessor();
      const duration = performance.now() - oStart;
      const confidence = calculateConfidenceScore(data);

      ocrResult = { source: 'ocr', data, confidence, duration };
      return ocrResult;
    } catch (error) {
      const duration = performance.now() - oStart;
      const err = error instanceof Error ? error : new Error(String(error));
      ocrResult = {
        source: 'ocr',
        data: {} as VisionResult,
        confidence: 0,
        duration,
        error: err,
      };
      return ocrResult;
    }
  })();

  // Wait for both to complete
  await Promise.all([timedVision, timedOCR]);

  const totalDuration = performance.now() - startTime;

  // Pick the best result by confidence
  let winner: ParallelResult | null = null;
  if (visionResult && ocrResult) {
    const vConf = (visionResult as ParallelResult).confidence || 0;
    const oConf = (ocrResult as ParallelResult).confidence || 0;
    if (vConf > 0 && oConf > 0) {
      winner = vConf >= oConf ? visionResult : ocrResult;
    } else if (vConf > 0) {
      winner = visionResult;
    } else {
      winner = ocrResult;
    }
  } else {
    winner = visionResult || ocrResult;
  }

  const w = winner as ParallelResult | null;
  const success =
    w !== null &&
    (w.confidence || 0) > 0 &&
    w.data &&
    Object.keys(w.data).length > 0;

  console.log(
    `[Parallel] Optimal: ${w?.source.toUpperCase()} selected with ${w?.confidence}% confidence (${totalDuration.toFixed(0)}ms)`
  );

  return {
    success,
    winner,
    vision: visionResult,
    ocr: ocrResult,
    totalDuration,
    strategy: 'all',
  };
}

/**
 * Merge results from multiple processors
 * Prioritizes fields by confidence, uses fallback values
 */
export function mergeResults(...results: VisionResult[]): VisionResult {
  const merged: VisionResult = {
    trackingNumber: null,
    orderNumber: null,
    recipientName: null,
    recipientStreet: null,
    recipientStreetNumber: null,
    recipientNeighborhood: null,
    recipientCep: null,
    recipientComplement: null,
    apartmentNumber: null,
    block: null,
    carrier: null,
    sizeEstimate: null,
    senderName: null,
    senderAddress: null,
    senderCep: null,
    matchedApartmentId: null,
    matchedApartmentLabel: null,
    confidence: 0,
    rawText: '',
  };

  // For each field, use the first non-null value
  const fields = Object.keys(merged) as (keyof VisionResult)[];

  for (const field of fields) {
    for (const result of results) {
      const value = result[field];
      if (value !== null && value !== undefined && value !== '') {
        (merged[field] as any) = value;
        break;
      }
    }
  }

  // Update confidence as average
  merged.confidence = Math.round(
    results.reduce((sum, r) => sum + (r.confidence || 0), 0) / results.length
  );

  return merged;
}
