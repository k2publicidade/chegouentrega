"use client";

import { useState, useCallback, useEffect, useRef } from 'react';
import { useDebounce } from './useDebounce';
import { useSearchHistory } from './useSearchHistory';
import type {
  SearchResult,
  SearchOptions,
  MasterSearchResponse,
  AdminSearchResponse,
  ResidentSearchResponse,
} from '@/types/search';

type PanelType = 'master' | 'admin' | 'resident';

interface UseSearchOptions {
  /** Panel type determines which API endpoint to use */
  panel: PanelType;
  /** Debounce delay in milliseconds (default: 300) */
  debounceDelay?: number;
  /** Minimum query length to trigger search (default: 2) */
  minQueryLength?: number;
  /** Maximum number of results per type (default: 20) */
  limit?: number;
  /** Auto search on query change (default: true) */
  autoSearch?: boolean;
}

interface UseSearchReturn {
  /** Current search query */
  query: string;
  /** Set search query */
  setQuery: (query: string) => void;
  /** Debounced query value */
  debouncedQuery: string;
  /** Combined search results */
  results: SearchResult[];
  /** Results grouped by type */
  groupedResults: Record<string, SearchResult[]>;
  /** Whether search is in progress */
  isLoading: boolean;
  /** Error message if any */
  error: string | null;
  /** Total number of results */
  total: number;
  /** Search execution time in ms */
  executionTime: number;
  /** Execute search manually */
  search: (searchQuery?: string, type?: string) => Promise<void>;
  /** Clear search results */
  clearResults: () => void;
  /** Search history */
  history: ReturnType<typeof useSearchHistory>['history'];
  /** Add to search history */
  addToHistory: ReturnType<typeof useSearchHistory>['addToHistory'];
  /** Remove from search history */
  removeFromHistory: ReturnType<typeof useSearchHistory>['removeFromHistory'];
  /** Clear search history */
  clearHistory: ReturnType<typeof useSearchHistory>['clearHistory'];
}

const API_ENDPOINTS: Record<PanelType, string> = {
  master: '/master/api/search',
  admin: '/admin/api/search',
  resident: '/api/resident/search',
};

export function useSearch(options: UseSearchOptions): UseSearchReturn {
  const {
    panel,
    debounceDelay = 300,
    minQueryLength = 2,
    limit = 20,
    autoSearch = true,
  } = options;

  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [groupedResults, setGroupedResults] = useState<Record<string, SearchResult[]>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [total, setTotal] = useState(0);
  const [executionTime, setExecutionTime] = useState(0);

  const debouncedQuery = useDebounce(query, debounceDelay);
  const abortControllerRef = useRef<AbortController | null>(null);

  const { history, addToHistory, removeFromHistory, clearHistory } = useSearchHistory({
    panel,
  });

  const apiEndpoint = API_ENDPOINTS[panel];

  // Parse response based on panel type
  const parseResponse = useCallback(
    (
      data: MasterSearchResponse | AdminSearchResponse | ResidentSearchResponse
    ): { results: SearchResult[]; grouped: Record<string, SearchResult[]> } => {
      const allResults: SearchResult[] = [];
      const grouped: Record<string, SearchResult[]> = {};

      if (panel === 'master') {
        const masterData = data as MasterSearchResponse;
        if (masterData.results.condominiums?.length) {
          grouped.condominiums = masterData.results.condominiums;
          allResults.push(...masterData.results.condominiums);
        }
        if (masterData.results.plans?.length) {
          grouped.plans = masterData.results.plans;
          allResults.push(...masterData.results.plans);
        }
        if (masterData.results.invoices?.length) {
          grouped.invoices = masterData.results.invoices;
          allResults.push(...masterData.results.invoices);
        }
        if (masterData.results.users?.length) {
          grouped.users = masterData.results.users;
          allResults.push(...masterData.results.users);
        }
        if (masterData.results.audit?.length) {
          grouped.audit = masterData.results.audit;
          allResults.push(...masterData.results.audit);
        }
      } else if (panel === 'admin') {
        const adminData = data as AdminSearchResponse;
        if (adminData.results.deliveries?.length) {
          grouped.deliveries = adminData.results.deliveries;
          allResults.push(...adminData.results.deliveries);
        }
        if (adminData.results.apartments?.length) {
          grouped.apartments = adminData.results.apartments;
          allResults.push(...adminData.results.apartments);
        }
        if (adminData.results.admins?.length) {
          grouped.admins = adminData.results.admins;
          allResults.push(...adminData.results.admins);
        }
      } else {
        const residentData = data as ResidentSearchResponse;
        if (residentData.results.deliveries?.length) {
          grouped.deliveries = residentData.results.deliveries;
          allResults.push(...residentData.results.deliveries);
        }
      }

      return { results: allResults, grouped };
    },
    [panel]
  );

  // Execute search
  const search = useCallback(
    async (searchQuery?: string, type: string = 'all') => {
      const q = searchQuery ?? query;

      if (q.length < minQueryLength) {
        setResults([]);
        setGroupedResults({});
        setTotal(0);
        return;
      }

      // Cancel previous request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      abortControllerRef.current = new AbortController();

      setIsLoading(true);
      setError(null);

      const startTime = performance.now();

      try {
        const url = new URL(apiEndpoint, window.location.origin);
        url.searchParams.set('q', q);
        url.searchParams.set('type', type);
        url.searchParams.set('limit', limit.toString());

        const response = await fetch(url.toString(), {
          credentials: 'include',
          signal: abortControllerRef.current.signal,
        });

        if (!response.ok) {
          throw new Error('Search failed');
        }

        const data = await response.json();
        const endTime = performance.now();

        if (data.success) {
          const { results: parsedResults, grouped } = parseResponse(data);
          setResults(parsedResults);
          setGroupedResults(grouped);
          setTotal(data.total || parsedResults.length);
          setExecutionTime(data.executionTime || Math.round(endTime - startTime));

          // Add to history if we got results
          if (parsedResults.length > 0) {
            addToHistory(q, parsedResults.length);
          }
        } else {
          throw new Error(data.error || 'Search failed');
        }
      } catch (err) {
        if (err instanceof Error && err.name === 'AbortError') {
          // Request was cancelled, ignore
          return;
        }

        const errorMessage = err instanceof Error ? err.message : 'Search failed';
        setError(errorMessage);
        setResults([]);
        setGroupedResults({});
        console.error('[useSearch] Error:', errorMessage);
      } finally {
        setIsLoading(false);
      }
    },
    [query, minQueryLength, apiEndpoint, limit, parseResponse, addToHistory]
  );

  // Clear results
  const clearResults = useCallback(() => {
    setQuery('');
    setResults([]);
    setGroupedResults({});
    setTotal(0);
    setError(null);
    setExecutionTime(0);
  }, []);

  // Auto search when debounced query changes
  useEffect(() => {
    if (autoSearch && debouncedQuery.length >= minQueryLength) {
      search(debouncedQuery);
    } else if (debouncedQuery.length === 0) {
      clearResults();
    }
  }, [debouncedQuery, autoSearch, minQueryLength, search, clearResults]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    query,
    setQuery,
    debouncedQuery,
    results,
    groupedResults,
    isLoading,
    error,
    total,
    executionTime,
    search,
    clearResults,
    history,
    addToHistory,
    removeFromHistory,
    clearHistory,
  };
}
