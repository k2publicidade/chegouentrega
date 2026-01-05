"use client";

import { useState, useEffect, useCallback } from 'react';
import type { SearchHistoryItem } from '@/types/search';

const MAX_HISTORY_ITEMS = 10;
const STORAGE_KEY_PREFIX = 'search_history_';

interface UseSearchHistoryOptions {
  /** Panel identifier for scoped history */
  panel: 'master' | 'admin' | 'resident';
  /** Maximum number of history items (default: 10) */
  maxItems?: number;
}

interface UseSearchHistoryReturn {
  /** List of recent search queries */
  history: SearchHistoryItem[];
  /** Add a search query to history */
  addToHistory: (query: string, resultCount: number) => void;
  /** Remove a specific query from history */
  removeFromHistory: (query: string) => void;
  /** Clear all history */
  clearHistory: () => void;
  /** Check if a query exists in history */
  isInHistory: (query: string) => boolean;
}

export function useSearchHistory(options: UseSearchHistoryOptions): UseSearchHistoryReturn {
  const { panel, maxItems = MAX_HISTORY_ITEMS } = options;
  const storageKey = `${STORAGE_KEY_PREFIX}${panel}`;

  const [history, setHistory] = useState<SearchHistoryItem[]>([]);

  // Load history from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored) as SearchHistoryItem[];
        // Filter out old entries (older than 30 days)
        const thirtyDaysAgo = Date.now() - 30 * 24 * 60 * 60 * 1000;
        const filtered = parsed.filter((item) => item.timestamp > thirtyDaysAgo);
        setHistory(filtered);

        // Update storage if we filtered any items
        if (filtered.length !== parsed.length) {
          localStorage.setItem(storageKey, JSON.stringify(filtered));
        }
      }
    } catch (error) {
      console.error('[useSearchHistory] Failed to load history:', error);
    }
  }, [storageKey]);

  // Save history to localStorage
  const saveHistory = useCallback(
    (newHistory: SearchHistoryItem[]) => {
      try {
        localStorage.setItem(storageKey, JSON.stringify(newHistory));
      } catch (error) {
        console.error('[useSearchHistory] Failed to save history:', error);
      }
    },
    [storageKey]
  );

  // Add a query to history
  const addToHistory = useCallback(
    (query: string, resultCount: number) => {
      const trimmedQuery = query.trim().toLowerCase();
      if (trimmedQuery.length < 2) return;

      setHistory((prev) => {
        // Remove duplicate if exists
        const filtered = prev.filter(
          (item) => item.query.toLowerCase() !== trimmedQuery
        );

        // Create new item
        const newItem: SearchHistoryItem = {
          query: query.trim(),
          timestamp: Date.now(),
          resultCount,
        };

        // Add to beginning and limit to maxItems
        const newHistory = [newItem, ...filtered].slice(0, maxItems);
        saveHistory(newHistory);
        return newHistory;
      });
    },
    [maxItems, saveHistory]
  );

  // Remove a specific query from history
  const removeFromHistory = useCallback(
    (query: string) => {
      setHistory((prev) => {
        const newHistory = prev.filter(
          (item) => item.query.toLowerCase() !== query.toLowerCase()
        );
        saveHistory(newHistory);
        return newHistory;
      });
    },
    [saveHistory]
  );

  // Clear all history
  const clearHistory = useCallback(() => {
    setHistory([]);
    try {
      localStorage.removeItem(storageKey);
    } catch (error) {
      console.error('[useSearchHistory] Failed to clear history:', error);
    }
  }, [storageKey]);

  // Check if a query exists in history
  const isInHistory = useCallback(
    (query: string) => {
      return history.some(
        (item) => item.query.toLowerCase() === query.toLowerCase()
      );
    },
    [history]
  );

  return {
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
    isInHistory,
  };
}
