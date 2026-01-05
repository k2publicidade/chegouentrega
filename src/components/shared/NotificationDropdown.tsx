"use client";

import { memo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { NotificationItem } from './NotificationItem';
import { useNotifications } from '@/hooks/useNotifications';
import type { NotificationWithMeta } from '@/types/notification';

type PanelType = 'master' | 'admin' | 'resident';

interface NotificationDropdownProps {
  /** Which panel this dropdown is for */
  panel: PanelType;
  /** Variant for styling */
  variant?: 'default' | 'dark';
  /** Optional className for the trigger button */
  triggerClassName?: string;
}

export const NotificationDropdown = memo(function NotificationDropdown({
  panel,
  variant = 'default',
  triggerClassName,
}: NotificationDropdownProps) {
  const router = useRouter();
  const {
    notifications,
    unreadCount,
    isLoading,
    hasMore,
    loadMore,
    markAsRead,
    markAllAsRead,
    deleteNotification,
  } = useNotifications({ panel, pageSize: 10 });

  const isDark = variant === 'dark';

  const handleNotificationClick = useCallback(
    async (notification: NotificationWithMeta) => {
      // Mark as read
      if (!notification.isRead) {
        await markAsRead(notification.id);
      }

      // Navigate to link if available
      if (notification.link) {
        router.push(notification.link);
      }
    },
    [markAsRead, router]
  );

  const handleMarkAllAsRead = useCallback(async () => {
    try {
      await markAllAsRead();
    } catch (error) {
      console.error('Failed to mark all as read:', error);
    }
  }, [markAllAsRead]);

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteNotification(id);
      } catch (error) {
        console.error('Failed to delete notification:', error);
      }
    },
    [deleteNotification]
  );

  const handleLoadMore = useCallback(async () => {
    try {
      await loadMore();
    } catch (error) {
      console.error('Failed to load more:', error);
    }
  }, [loadMore]);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon"
          className={cn(
            'relative',
            isDark && 'hover:bg-white/5 active:bg-white/10',
            triggerClassName
          )}
        >
          <Bell
            className={cn(
              'h-5 w-5',
              isDark ? 'text-white/70' : 'text-muted-foreground'
            )}
          />

          {/* Unread badge */}
          <AnimatePresence>
            {unreadCount > 0 && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0 }}
                className={cn(
                  'absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px]',
                  'flex items-center justify-center',
                  'bg-gradient-to-r from-blue-500 to-blue-600',
                  'text-white text-[10px] font-bold rounded-full',
                  'shadow-lg shadow-blue-500/30'
                )}
              >
                {unreadCount > 99 ? '99+' : unreadCount}
              </motion.span>
            )}
          </AnimatePresence>
        </Button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className={cn(
          'w-80 max-h-[70vh] overflow-hidden flex flex-col',
          isDark && 'bg-slate-900 border-white/10'
        )}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-3 py-2">
          <DropdownMenuLabel
            className={cn('p-0', isDark && 'text-white')}
          >
            Notificacoes
            {unreadCount > 0 && (
              <span
                className={cn(
                  'ml-2 text-xs font-normal',
                  isDark ? 'text-white/60' : 'text-muted-foreground'
                )}
              >
                ({unreadCount} nao lidas)
              </span>
            )}
          </DropdownMenuLabel>

          {unreadCount > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={handleMarkAllAsRead}
              className={cn(
                'h-7 text-xs gap-1',
                isDark && 'hover:bg-white/5 text-white/70'
              )}
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Marcar todas
            </Button>
          )}
        </div>

        <DropdownMenuSeparator className={isDark ? 'bg-white/10' : undefined} />

        {/* Notifications list */}
        <div className="flex-1 overflow-y-auto py-1 px-1">
          {isLoading && notifications.length === 0 ? (
            <div className="flex items-center justify-center py-8">
              <Loader2
                className={cn(
                  'h-5 w-5 animate-spin',
                  isDark ? 'text-white/50' : 'text-muted-foreground'
                )}
              />
            </div>
          ) : notifications.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-8 gap-2">
              <Bell
                className={cn(
                  'h-8 w-8',
                  isDark ? 'text-white/20' : 'text-muted-foreground/30'
                )}
              />
              <p
                className={cn(
                  'text-sm',
                  isDark ? 'text-white/40' : 'text-muted-foreground'
                )}
              >
                Nenhuma notificacao
              </p>
            </div>
          ) : (
            <>
              {notifications.map((notification) => (
                <NotificationItem
                  key={notification.id}
                  notification={notification}
                  onClick={handleNotificationClick}
                  onDelete={handleDelete}
                  variant={isDark ? 'dark' : 'default'}
                />
              ))}

              {/* Load more button */}
              {hasMore && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleLoadMore}
                  disabled={isLoading}
                  className={cn(
                    'w-full mt-2 text-xs',
                    isDark && 'hover:bg-white/5 text-white/70'
                  )}
                >
                  {isLoading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Carregar mais'
                  )}
                </Button>
              )}
            </>
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
});
