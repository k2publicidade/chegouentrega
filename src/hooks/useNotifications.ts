"use client";

import { useState, useCallback, useEffect } from 'react';
import { usePolling } from './usePolling';
import type {
  NotificationWithMeta,
  PaginatedNotifications,
} from '@/types/notification';

type PanelType = 'master' | 'admin' | 'resident';

interface UseNotificationsOptions {
  /** Panel type determines which API endpoint to use */
  panel: PanelType;
  /** Polling interval in milliseconds (default: 30000 - 30 seconds) */
  pollingInterval?: number;
  /** Initial page size (default: 10) */
  pageSize?: number;
  /** Auto fetch on mount (default: true) */
  autoFetch?: boolean;
}

interface UseNotificationsReturn {
  /** List of notifications */
  notifications: NotificationWithMeta[];
  /** Number of unread notifications */
  unreadCount: number;
  /** Whether data is loading */
  isLoading: boolean;
  /** Error if any */
  error: string | null;
  /** Total number of notifications */
  total: number;
  /** Whether there are more notifications to load */
  hasMore: boolean;
  /** Whether polling is active */
  isPolling: boolean;
  /** Fetch notifications manually */
  refresh: () => Promise<void>;
  /** Load more notifications (pagination) */
  loadMore: () => Promise<void>;
  /** Mark a notification as read */
  markAsRead: (id: string) => Promise<void>;
  /** Mark all notifications as read */
  markAllAsRead: () => Promise<void>;
  /** Delete a notification */
  deleteNotification: (id: string) => Promise<void>;
}

const API_ENDPOINTS: Record<PanelType, string> = {
  master: '/master/api/notifications',
  admin: '/admin/api/notifications',
  resident: '/api/resident/notifications',
};

export function useNotifications(options: UseNotificationsOptions): UseNotificationsReturn {
  const {
    panel,
    pollingInterval = 30000,
    pageSize = 10,
    autoFetch = true,
  } = options;

  const [notifications, setNotifications] = useState<NotificationWithMeta[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  const apiEndpoint = API_ENDPOINTS[panel];

  const fetchNotifications = useCallback(async (pageNum: number = 1, append: boolean = false) => {
    try {
      const url = new URL(apiEndpoint, window.location.origin);
      url.searchParams.set('page', pageNum.toString());
      url.searchParams.set('limit', pageSize.toString());

      const response = await fetch(url.toString(), {
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch notifications');
      }

      const result = await response.json();

      if (result.success && result.data) {
        const data = result.data as PaginatedNotifications & { unreadCount: number };

        if (append) {
          setNotifications((prev) => [...prev, ...data.notifications]);
        } else {
          setNotifications(data.notifications);
        }

        setUnreadCount(data.unreadCount);
        setTotal(data.total);
        setHasMore(data.hasMore);
        setPage(pageNum);
        setError(null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
      console.error('[useNotifications] Error:', errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [apiEndpoint, pageSize]);

  // Polling for new notifications
  const { isPolling, pollNow } = usePolling(
    () => fetchNotifications(1, false),
    pollingInterval,
    { pauseWhenHidden: true }
  );

  // Initial fetch
  useEffect(() => {
    if (autoFetch) {
      fetchNotifications(1, false);
    }
  }, [autoFetch, fetchNotifications]);

  const refresh = useCallback(async () => {
    setIsLoading(true);
    await fetchNotifications(1, false);
  }, [fetchNotifications]);

  const loadMore = useCallback(async () => {
    if (!hasMore || isLoading) return;
    setIsLoading(true);
    await fetchNotifications(page + 1, true);
  }, [fetchNotifications, hasMore, isLoading, page]);

  const markAsRead = useCallback(async (id: string) => {
    try {
      const response = await fetch(`${apiEndpoint}/${id}`, {
        method: 'PATCH',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to mark notification as read');
      }

      // Update local state
      setNotifications((prev) =>
        prev.map((n) =>
          n.id === id ? { ...n, isRead: true, readAt: new Date() } : n
        )
      );
      setUnreadCount((prev) => Math.max(0, prev - 1));
    } catch (err) {
      console.error('[useNotifications] Mark as read error:', err);
      throw err;
    }
  }, [apiEndpoint]);

  const markAllAsRead = useCallback(async () => {
    try {
      const response = await fetch(apiEndpoint, {
        method: 'PATCH',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to mark all notifications as read');
      }

      // Update local state
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, isRead: true, readAt: n.readAt || new Date() }))
      );
      setUnreadCount(0);
    } catch (err) {
      console.error('[useNotifications] Mark all as read error:', err);
      throw err;
    }
  }, [apiEndpoint]);

  const deleteNotification = useCallback(async (id: string) => {
    try {
      const response = await fetch(`${apiEndpoint}/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to delete notification');
      }

      // Update local state
      const notification = notifications.find((n) => n.id === id);
      setNotifications((prev) => prev.filter((n) => n.id !== id));
      setTotal((prev) => prev - 1);

      if (notification && !notification.isRead) {
        setUnreadCount((prev) => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('[useNotifications] Delete error:', err);
      throw err;
    }
  }, [apiEndpoint, notifications]);

  return {
    notifications,
    unreadCount,
    isLoading,
    error,
    total,
    hasMore,
    isPolling,
    refresh,
    loadMore,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  };
}
