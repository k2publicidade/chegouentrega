/**
 * Smart Scan Types - Type definitions for processing states and results
 * FASE 3: Real-time progress feedback
 */

export type ProcessingState =
  | 'idle'
  | 'compressing'
  | 'uploading'
  | 'analyzing-vision'
  | 'analyzing-ocr'
  | 'success'
  | 'error';

export interface ProcessingProgress {
  state: ProcessingState;
  percent: number;
  message: string;
  visionAttempt: number;
  ocrAttempt: number;
  elapsedMs: number;
}

export interface CompressionTier {
  maxWidth: number;
  quality: number;
  name: 'standard' | 'ultra-light' | 'fallback';
}

export interface RetryConfig {
  maxRetries: number;
  initialDelayMs: number;
  maxDelayMs: number;
  strategy: 'exponential' | 'linear' | 'fibonacci';
  backoffMultiplier: number;
}

export interface ParallelResult {
  source: 'vision' | 'ocr';
  confidence: number;
  duration: number;
  error?: Error;
}

export interface ScanMetrics {
  compressionRatio: number;
  totalDurationMs: number;
  visionDurationMs: number;
  ocrDurationMs: number;
  winner: 'vision' | 'ocr' | 'none';
  finalConfidence: number;
  retryCount: number;
}
