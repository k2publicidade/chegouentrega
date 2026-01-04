/**
 * Cache Manager - In-memory caching for scan results
 * FASE 3: UX & Cache improvements
 */

import { VisionResult } from './ocr';

export interface CacheEntry {
  data: VisionResult;
  timestamp: number;
  ttlMs: number;
  hash: string;
  hitCount: number;
}

export interface CacheStats {
  totalEntries: number;
  totalHits: number;
  totalMisses: number;
  hitRate: number;
  avgTimeMs: number;
}

/**
 * Simple image hash function (FNV-1a hash of base64 string)
 * Fast and good enough for cache key generation
 */
function hashImage(imageBase64: string): string {
  let hash = 2166136261;
  const prime = 16777619;

  // Only hash first and last 1000 chars to be fast
  const sample = imageBase64.slice(0, 1000) + imageBase64.slice(-1000);

  for (let i = 0; i < sample.length; i++) {
    hash = hash ^ sample.charCodeAt(i);
    hash = (hash * prime) >>> 0; // Keep it 32-bit
  }

  return hash.toString(16);
}

/**
 * Image similarity check using hash comparison + visual characteristics
 * Returns similarity score 0-100
 */
function calculateImageSimilarity(
  hash1: string,
  hash2: string,
  size1: number,
  size2: number
): number {
  // Hash match is perfect similarity
  if (hash1 === hash2) return 100;

  // Size difference suggests different images
  const sizeDiff = Math.abs(size1 - size2) / Math.max(size1, size2);
  if (sizeDiff > 0.5) return 0; // More than 50% size difference = different image

  // Partial hash similarity (Hamming-like)
  const xor = parseInt(hash1, 16) ^ parseInt(hash2, 16);
  const bits = xor.toString(2).split('1').length - 1;
  const maxBits = Math.max(hash1.length, hash2.length) * 4;
  const similarity = Math.max(0, ((maxBits - bits) / maxBits) * 100);

  return similarity;
}

/**
 * In-memory cache with TTL support
 */
class Cache {
  private entries: Map<string, CacheEntry> = new Map();
  private readonly defaultTtlMs: number;
  private stats = {
    hits: 0,
    misses: 0,
    totalTimeMs: 0,
  };
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(defaultTtlMs: number = 5 * 60 * 1000) {
    // 5 minutes default TTL
    this.defaultTtlMs = defaultTtlMs;
    this.startCleanup();
  }

  /**
   * Get cache entry by exact hash match
   */
  get(imageHash: string): VisionResult | null {
    const entry = this.entries.get(imageHash);

    if (!entry) {
      this.stats.misses++;
      return null;
    }

    // Check if expired
    if (Date.now() - entry.timestamp > entry.ttlMs) {
      this.entries.delete(imageHash);
      this.stats.misses++;
      return null;
    }

    // Cache hit
    entry.hitCount++;
    this.stats.hits++;
    console.log(
      `[Cache] HIT for ${imageHash} (${entry.hitCount} total hits, ${entry.data.confidence}% confidence)`
    );

    return entry.data;
  }

  /**
   * Get cache entry by similarity threshold
   * Returns entry if similarity >= 80%
   */
  getSimilar(imageBase64: string): VisionResult | null {
    const queryHash = hashImage(imageBase64);
    const querySize = imageBase64.length;

    let bestMatch: VisionResult | null = null;
    let bestSimilarity = 0;

    for (const [hash, entry] of this.entries.entries()) {
      // Skip if expired
      if (Date.now() - entry.timestamp > entry.ttlMs) {
        this.entries.delete(hash);
        continue;
      }

      const similarity = calculateImageSimilarity(queryHash, hash, querySize, entry.hash.length);

      if (similarity >= 80 && similarity > bestSimilarity) {
        bestMatch = entry.data;
        bestSimilarity = similarity;
      }
    }

    if (bestMatch) {
      this.stats.hits++;
      console.log(
        `[Cache] SIMILAR MATCH found (${bestSimilarity.toFixed(0)}% similarity, ${bestMatch.confidence}% confidence)`
      );
    } else {
      this.stats.misses++;
    }

    return bestMatch;
  }

  /**
   * Set cache entry
   */
  set(imageBase64: string, data: VisionResult, ttlMs?: number): void {
    const hash = hashImage(imageBase64);
    const entry: CacheEntry = {
      data,
      timestamp: Date.now(),
      ttlMs: ttlMs || this.defaultTtlMs,
      hash,
      hitCount: 0,
    };

    this.entries.set(hash, entry);
    console.log(
      `[Cache] STORED result for ${hash.slice(0, 8)}... (${data.confidence}% confidence, TTL: ${(entry.ttlMs / 1000).toFixed(0)}s)`
    );
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    const count = this.entries.size;
    this.entries.clear();
    console.log(`[Cache] Cleared ${count} entries`);
  }

  /**
   * Get cache statistics
   */
  getStats(): CacheStats {
    const totalRequests = this.stats.hits + this.stats.misses;
    return {
      totalEntries: this.entries.size,
      totalHits: this.stats.hits,
      totalMisses: this.stats.misses,
      hitRate: totalRequests > 0 ? (this.stats.hits / totalRequests) * 100 : 0,
      avgTimeMs: this.stats.hits > 0 ? this.stats.totalTimeMs / this.stats.hits : 0,
    };
  }

  /**
   * Start periodic cleanup of expired entries
   */
  private startCleanup(): void {
    // Run cleanup every minute
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      let removedCount = 0;

      for (const [hash, entry] of this.entries.entries()) {
        if (now - entry.timestamp > entry.ttlMs) {
          this.entries.delete(hash);
          removedCount++;
        }
      }

      if (removedCount > 0) {
        console.log(`[Cache] Cleanup removed ${removedCount} expired entries`);
      }
    }, 60000); // 1 minute
  }

  /**
   * Destroy cache and stop cleanup
   */
  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.entries.clear();
  }
}

// Global cache instance
let cacheInstance: Cache | null = null;

/**
 * Get or create global cache instance
 */
export function getCacheManager(): Cache {
  if (!cacheInstance) {
    cacheInstance = new Cache();
    console.log('[Cache] Initialized global cache manager (5 min TTL)');
  }
  return cacheInstance;
}

/**
 * Reset cache (useful for testing)
 */
export function resetCache(): void {
  if (cacheInstance) {
    cacheInstance.destroy();
    cacheInstance = null;
  }
}

/**
 * Cache wrapper for extraction functions
 * Automatically uses cache if available
 */
export async function withCache<T>(
  imageBase64: string,
  extractionFn: (image: string) => Promise<VisionResult>,
  useSimilarity: boolean = false
): Promise<VisionResult> {
  const cache = getCacheManager();

  // Try exact match first
  const exactHash = hashImage(imageBase64);
  let cached = cache.get(exactHash);

  // Try similarity match if enabled
  if (!cached && useSimilarity) {
    cached = cache.getSimilar(imageBase64);
  }

  if (cached) {
    return cached;
  }

  // Not in cache, perform extraction
  console.log('[Cache] Cache miss - performing extraction');
  const result = await extractionFn(imageBase64);

  // Store in cache
  cache.set(imageBase64, result);

  return result;
}
