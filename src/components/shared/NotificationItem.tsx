"use client";

import { memo } from 'react';
import { cn } from '@/lib/utils';
import { formatTimeAgo, getNotificationIcon, getNotificationColor } from '@/lib/notifications';
import type { NotificationWithMeta } from '@/types/notification';
import {
  Package,
  PackageCheck,
  Bell,
  Building,
  UserPlus,
  Clock,
  AlertCircle,
  CheckCircle,
  XCircle,
  Megaphone,
  Trash2,
} from 'lucide-react';
import type { NotificationType, NotificationPriority } from '@prisma/client';

const iconMap: Record<string, React.ElementType> = {
  'package': Package,
  'package-check': PackageCheck,
  'bell': Bell,
  'building': Building,
  'user-plus': UserPlus,
  'clock': Clock,
  'alert-circle': AlertCircle,
  'check-circle': CheckCircle,
  'x-circle': XCircle,
  'megaphone': Megaphone,
};

interface NotificationItemProps {
  notification: NotificationWithMeta;
  onClick?: (notification: NotificationWithMeta) => void;
  onDelete?: (id: string) => void;
  variant?: 'default' | 'compact' | 'dark';
}

export const NotificationItem = memo(function NotificationItem({
  notification,
  onClick,
  onDelete,
  variant = 'default',
}: NotificationItemProps) {
  const iconName = getNotificationIcon(notification.type);
  const Icon = iconMap[iconName] || Bell;
  const priorityColor = getNotificationColor(notification.priority);

  const handleClick = () => {
    if (onClick) {
      onClick(notification);
    }
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(notification.id);
    }
  };

  const isDark = variant === 'dark';

  return (
    <div
      onClick={handleClick}
      className={cn(
        'group relative flex items-start gap-3 p-3 rounded-lg transition-colors cursor-pointer',
        variant === 'compact' && 'p-2 gap-2',
        isDark
          ? cn(
              'hover:bg-white/5',
              !notification.isRead && 'bg-white/5'
            )
          : cn(
              'hover:bg-accent',
              !notification.isRead && 'bg-accent/50'
            )
      )}
    >
      {/* Priority indicator */}
      {!notification.isRead && (
        <div
          className={cn(
            'absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full',
            notification.priority === 'URGENT' && 'bg-red-500',
            notification.priority === 'HIGH' && 'bg-orange-500',
            notification.priority === 'MEDIUM' && 'bg-blue-500',
            notification.priority === 'LOW' && 'bg-gray-400'
          )}
        />
      )}

      {/* Icon */}
      <div
        className={cn(
          'flex-shrink-0 p-2 rounded-lg',
          variant === 'compact' && 'p-1.5',
          isDark ? 'bg-white/10' : 'bg-muted'
        )}
      >
        <Icon
          className={cn(
            'h-4 w-4',
            variant === 'compact' && 'h-3.5 w-3.5',
            priorityColor
          )}
        />
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <h4
            className={cn(
              'text-sm font-medium line-clamp-1',
              isDark ? 'text-white' : 'text-foreground',
              !notification.isRead && 'font-semibold'
            )}
          >
            {notification.title}
          </h4>

          {/* Delete button */}
          {onDelete && (
            <button
              onClick={handleDelete}
              className={cn(
                'opacity-0 group-hover:opacity-100 p-1 rounded transition-opacity',
                isDark
                  ? 'hover:bg-white/10 text-white/60 hover:text-white'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <p
          className={cn(
            'text-xs mt-0.5 line-clamp-2',
            isDark ? 'text-white/60' : 'text-muted-foreground'
          )}
        >
          {notification.message}
        </p>

        <span
          className={cn(
            'text-[10px] mt-1 block',
            isDark ? 'text-white/40' : 'text-muted-foreground/70'
          )}
        >
          {formatTimeAgo(new Date(notification.createdAt))}
        </span>
      </div>

      {/* Unread dot */}
      {!notification.isRead && (
        <div className="absolute top-3 right-3">
          <div className={cn(
            'h-2 w-2 rounded-full',
            notification.priority === 'URGENT' ? 'bg-red-500' :
            notification.priority === 'HIGH' ? 'bg-orange-500' :
            'bg-blue-500'
          )} />
        </div>
      )}
    </div>
  );
});
