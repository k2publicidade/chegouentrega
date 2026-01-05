/**
 * Notification Types - Type definitions for the notification system
 * Sistema de Notificacoes - Definicoes de tipos
 */

// Re-export Prisma enums for convenience
export {
  NotificationType,
  NotificationPriority,
  RecipientType,
} from '@prisma/client';

import type {
  NotificationType,
  NotificationPriority,
  RecipientType,
  Notification as PrismaNotification,
} from '@prisma/client';

// Base notification from Prisma
export type Notification = PrismaNotification;

// Notification with metadata parsed
export interface NotificationWithMeta extends Omit<Notification, 'metadata'> {
  metadata: NotificationMetadata | null;
}

// Metadata types for different notification types
export interface DeliveryNotificationMeta {
  deliveryId: string;
  apartmentId: string;
  apartmentNumber: string;
  trackingNumber?: string;
}

export interface ApartmentNotificationMeta {
  apartmentId: string;
  apartmentNumber: string;
  block?: string;
}

export interface AdminNotificationMeta {
  adminId: string;
  adminName: string;
  condominiumId: string;
}

export interface SubscriptionNotificationMeta {
  subscriptionId: string;
  condominiumId: string;
  condominiumName: string;
  planName: string;
  daysRemaining?: number;
}

export interface InvoiceNotificationMeta {
  invoiceId: string;
  invoiceNumber: string;
  amount: number;
  condominiumId: string;
  condominiumName: string;
}

export interface SystemAnnouncementMeta {
  announcementId?: string;
  category?: string;
}

// Union type for all metadata
export type NotificationMetadata =
  | DeliveryNotificationMeta
  | ApartmentNotificationMeta
  | AdminNotificationMeta
  | SubscriptionNotificationMeta
  | InvoiceNotificationMeta
  | SystemAnnouncementMeta;

// Create notification input
export interface CreateNotificationInput {
  recipientType: RecipientType;
  recipientId: string;
  type: NotificationType;
  priority?: NotificationPriority;
  title: string;
  message: string;
  metadata?: NotificationMetadata;
  link?: string;
}

// Bulk create notifications input
export interface BulkCreateNotificationsInput {
  notifications: CreateNotificationInput[];
}

// Query filters for notifications
export interface NotificationFilters {
  recipientType?: RecipientType;
  recipientId?: string;
  type?: NotificationType;
  priority?: NotificationPriority;
  isRead?: boolean;
  startDate?: Date;
  endDate?: Date;
}

// Pagination options
export interface PaginationOptions {
  page?: number;
  limit?: number;
  cursor?: string;
}

// Paginated response
export interface PaginatedNotifications {
  notifications: NotificationWithMeta[];
  total: number;
  page: number;
  limit: number;
  hasMore: boolean;
  cursor?: string;
}

// Notification counts by status
export interface NotificationCounts {
  total: number;
  unread: number;
  read: number;
  byType: Record<NotificationType, number>;
  byPriority: Record<NotificationPriority, number>;
}

// API Response types
export interface NotificationResponse {
  success: boolean;
  notification?: NotificationWithMeta;
  error?: string;
}

export interface NotificationsListResponse {
  success: boolean;
  data?: PaginatedNotifications;
  error?: string;
}

export interface MarkAsReadResponse {
  success: boolean;
  count?: number;
  error?: string;
}

// Real-time notification event
export interface NotificationEvent {
  type: 'new' | 'read' | 'deleted';
  notification: NotificationWithMeta;
  timestamp: Date;
}

// Notification preferences (for future use)
export interface NotificationPreferences {
  emailEnabled: boolean;
  pushEnabled: boolean;
  inAppEnabled: boolean;
  deliveryArrival: boolean;
  deliveryReminder: boolean;
  subscriptionAlerts: boolean;
  invoiceAlerts: boolean;
  systemAnnouncements: boolean;
}

// Type guards for metadata
export function isDeliveryMeta(meta: NotificationMetadata | null): meta is DeliveryNotificationMeta {
  return meta !== null && 'deliveryId' in meta;
}

export function isApartmentMeta(meta: NotificationMetadata | null): meta is ApartmentNotificationMeta {
  return meta !== null && 'apartmentId' in meta && !('deliveryId' in meta);
}

export function isAdminMeta(meta: NotificationMetadata | null): meta is AdminNotificationMeta {
  return meta !== null && 'adminId' in meta;
}

export function isSubscriptionMeta(meta: NotificationMetadata | null): meta is SubscriptionNotificationMeta {
  return meta !== null && 'subscriptionId' in meta;
}

export function isInvoiceMeta(meta: NotificationMetadata | null): meta is InvoiceNotificationMeta {
  return meta !== null && 'invoiceId' in meta;
}

export function isSystemAnnouncementMeta(meta: NotificationMetadata | null): meta is SystemAnnouncementMeta {
  return meta !== null && !('deliveryId' in meta) && !('apartmentId' in meta) &&
         !('adminId' in meta) && !('subscriptionId' in meta) && !('invoiceId' in meta);
}
