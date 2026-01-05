/**
 * Notifications Helper Functions
 * Sistema de Notificacoes - Funcoes utilitarias
 */

import { prisma } from './prisma';
import type { Prisma } from '@prisma/client';
import {
  NotificationType,
  NotificationPriority,
  RecipientType,
} from '@prisma/client';
import type {
  CreateNotificationInput,
  NotificationFilters,
  PaginationOptions,
  PaginatedNotifications,
  NotificationCounts,
  NotificationWithMeta,
  NotificationMetadata,
} from '@/types/notification';

// ============================================
// CREATE OPERATIONS
// ============================================

/**
 * Create a single notification
 */
export async function createNotification(
  input: CreateNotificationInput
): Promise<NotificationWithMeta> {
  const notification = await prisma.notification.create({
    data: {
      recipientType: input.recipientType,
      recipientId: input.recipientId,
      type: input.type,
      priority: input.priority ?? NotificationPriority.MEDIUM,
      title: input.title,
      message: input.message,
      metadata: input.metadata as Prisma.InputJsonValue,
      link: input.link,
    },
  });

  return parseNotificationMetadata(notification);
}

/**
 * Create multiple notifications at once
 */
export async function createNotifications(
  inputs: CreateNotificationInput[]
): Promise<number> {
  const result = await prisma.notification.createMany({
    data: inputs.map((input) => ({
      recipientType: input.recipientType,
      recipientId: input.recipientId,
      type: input.type,
      priority: input.priority ?? NotificationPriority.MEDIUM,
      title: input.title,
      message: input.message,
      metadata: input.metadata as Prisma.InputJsonValue,
      link: input.link,
    })),
  });

  return result.count;
}

// ============================================
// READ OPERATIONS
// ============================================

/**
 * Get notifications for a specific recipient with pagination
 */
export async function getNotifications(
  recipientType: RecipientType,
  recipientId: string,
  filters?: NotificationFilters,
  pagination?: PaginationOptions
): Promise<PaginatedNotifications> {
  const page = pagination?.page ?? 1;
  const limit = pagination?.limit ?? 20;
  const skip = (page - 1) * limit;

  const where: Prisma.NotificationWhereInput = {
    recipientType,
    recipientId,
    deletedAt: null,
    ...(filters?.type && { type: filters.type }),
    ...(filters?.priority && { priority: filters.priority }),
    ...(filters?.isRead !== undefined && { isRead: filters.isRead }),
    ...(filters?.startDate && { createdAt: { gte: filters.startDate } }),
    ...(filters?.endDate && { createdAt: { lte: filters.endDate } }),
  };

  const [notifications, total] = await Promise.all([
    prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.notification.count({ where }),
  ]);

  return {
    notifications: notifications.map(parseNotificationMetadata),
    total,
    page,
    limit,
    hasMore: skip + notifications.length < total,
    cursor: notifications.length > 0 ? notifications[notifications.length - 1].id : undefined,
  };
}

/**
 * Get unread notifications count
 */
export async function getUnreadCount(
  recipientType: RecipientType,
  recipientId: string
): Promise<number> {
  return prisma.notification.count({
    where: {
      recipientType,
      recipientId,
      isRead: false,
      deletedAt: null,
    },
  });
}

/**
 * Get notification by ID
 */
export async function getNotificationById(
  id: string,
  recipientType: RecipientType,
  recipientId: string
): Promise<NotificationWithMeta | null> {
  const notification = await prisma.notification.findFirst({
    where: {
      id,
      recipientType,
      recipientId,
      deletedAt: null,
    },
  });

  if (!notification) return null;
  return parseNotificationMetadata(notification);
}

/**
 * Get notification counts by type and priority
 */
export async function getNotificationCounts(
  recipientType: RecipientType,
  recipientId: string
): Promise<NotificationCounts> {
  const [total, unread, byType, byPriority] = await Promise.all([
    prisma.notification.count({
      where: { recipientType, recipientId, deletedAt: null },
    }),
    prisma.notification.count({
      where: { recipientType, recipientId, isRead: false, deletedAt: null },
    }),
    prisma.notification.groupBy({
      by: ['type'],
      where: { recipientType, recipientId, deletedAt: null },
      _count: true,
    }),
    prisma.notification.groupBy({
      by: ['priority'],
      where: { recipientType, recipientId, deletedAt: null },
      _count: true,
    }),
  ]);

  // Convert groupBy results to Record
  const typeMap = byType.reduce((acc, item) => {
    acc[item.type] = item._count;
    return acc;
  }, {} as Record<NotificationType, number>);

  const priorityMap = byPriority.reduce((acc, item) => {
    acc[item.priority] = item._count;
    return acc;
  }, {} as Record<NotificationPriority, number>);

  return {
    total,
    unread,
    read: total - unread,
    byType: typeMap,
    byPriority: priorityMap,
  };
}

// ============================================
// UPDATE OPERATIONS
// ============================================

/**
 * Mark a notification as read
 */
export async function markAsRead(
  id: string,
  recipientType: RecipientType,
  recipientId: string
): Promise<NotificationWithMeta | null> {
  const notification = await prisma.notification.updateMany({
    where: {
      id,
      recipientType,
      recipientId,
      deletedAt: null,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  if (notification.count === 0) return null;

  return getNotificationById(id, recipientType, recipientId);
}

/**
 * Mark multiple notifications as read
 */
export async function markManyAsRead(
  ids: string[],
  recipientType: RecipientType,
  recipientId: string
): Promise<number> {
  const result = await prisma.notification.updateMany({
    where: {
      id: { in: ids },
      recipientType,
      recipientId,
      deletedAt: null,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  return result.count;
}

/**
 * Mark all notifications as read for a recipient
 */
export async function markAllAsRead(
  recipientType: RecipientType,
  recipientId: string
): Promise<number> {
  const result = await prisma.notification.updateMany({
    where: {
      recipientType,
      recipientId,
      isRead: false,
      deletedAt: null,
    },
    data: {
      isRead: true,
      readAt: new Date(),
    },
  });

  return result.count;
}

// ============================================
// DELETE OPERATIONS (Soft Delete)
// ============================================

/**
 * Soft delete a notification
 */
export async function deleteNotification(
  id: string,
  recipientType: RecipientType,
  recipientId: string
): Promise<boolean> {
  const result = await prisma.notification.updateMany({
    where: {
      id,
      recipientType,
      recipientId,
      deletedAt: null,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  return result.count > 0;
}

/**
 * Soft delete multiple notifications
 */
export async function deleteNotifications(
  ids: string[],
  recipientType: RecipientType,
  recipientId: string
): Promise<number> {
  const result = await prisma.notification.updateMany({
    where: {
      id: { in: ids },
      recipientType,
      recipientId,
      deletedAt: null,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  return result.count;
}

/**
 * Delete all read notifications older than X days
 */
export async function cleanupOldNotifications(
  recipientType: RecipientType,
  recipientId: string,
  olderThanDays: number = 30
): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - olderThanDays);

  const result = await prisma.notification.updateMany({
    where: {
      recipientType,
      recipientId,
      isRead: true,
      createdAt: { lt: cutoffDate },
      deletedAt: null,
    },
    data: {
      deletedAt: new Date(),
    },
  });

  return result.count;
}

// ============================================
// NOTIFICATION CREATION HELPERS
// ============================================

/**
 * Create delivery arrival notification for resident
 */
export async function notifyDeliveryArrived(
  recipientId: string,
  deliveryData: {
    deliveryId: string;
    apartmentId: string;
    apartmentNumber: string;
    trackingNumber?: string;
  }
): Promise<NotificationWithMeta> {
  return createNotification({
    recipientType: RecipientType.RESIDENT,
    recipientId,
    type: NotificationType.DELIVERY_ARRIVED,
    priority: NotificationPriority.HIGH,
    title: 'Nova entrega chegou!',
    message: `Uma nova encomenda chegou para o apartamento ${deliveryData.apartmentNumber}${deliveryData.trackingNumber ? ` (Rastreio: ${deliveryData.trackingNumber})` : ''}.`,
    metadata: deliveryData,
    link: `/resident/deliveries/${deliveryData.deliveryId}`,
  });
}

/**
 * Create delivery picked up notification
 */
export async function notifyDeliveryPickedUp(
  recipientId: string,
  recipientType: RecipientType,
  deliveryData: {
    deliveryId: string;
    apartmentId: string;
    apartmentNumber: string;
    trackingNumber?: string;
  }
): Promise<NotificationWithMeta> {
  return createNotification({
    recipientType,
    recipientId,
    type: NotificationType.DELIVERY_PICKED_UP,
    priority: NotificationPriority.MEDIUM,
    title: 'Entrega retirada',
    message: `A encomenda do apartamento ${deliveryData.apartmentNumber} foi retirada com sucesso.`,
    metadata: deliveryData,
    link: `/admin/deliveries/${deliveryData.deliveryId}`,
  });
}

/**
 * Create delivery reminder notification
 */
export async function notifyDeliveryReminder(
  recipientId: string,
  deliveryData: {
    deliveryId: string;
    apartmentId: string;
    apartmentNumber: string;
    daysWaiting: number;
  }
): Promise<NotificationWithMeta> {
  return createNotification({
    recipientType: RecipientType.RESIDENT,
    recipientId,
    type: NotificationType.DELIVERY_REMINDER,
    priority: deliveryData.daysWaiting > 7 ? NotificationPriority.HIGH : NotificationPriority.MEDIUM,
    title: 'Lembrete: Entrega pendente',
    message: `Voce tem uma encomenda aguardando retirada ha ${deliveryData.daysWaiting} dias.`,
    metadata: deliveryData,
    link: `/resident/deliveries/${deliveryData.deliveryId}`,
  });
}

/**
 * Create subscription expiring notification
 */
export async function notifySubscriptionExpiring(
  recipientId: string,
  recipientType: RecipientType,
  subscriptionData: {
    subscriptionId: string;
    condominiumId: string;
    condominiumName: string;
    planName: string;
    daysRemaining: number;
  }
): Promise<NotificationWithMeta> {
  const priority = subscriptionData.daysRemaining <= 3
    ? NotificationPriority.URGENT
    : subscriptionData.daysRemaining <= 7
      ? NotificationPriority.HIGH
      : NotificationPriority.MEDIUM;

  return createNotification({
    recipientType,
    recipientId,
    type: NotificationType.SUBSCRIPTION_EXPIRING,
    priority,
    title: 'Assinatura expirando',
    message: `A assinatura do plano ${subscriptionData.planName} para ${subscriptionData.condominiumName} expira em ${subscriptionData.daysRemaining} dia${subscriptionData.daysRemaining !== 1 ? 's' : ''}.`,
    metadata: subscriptionData,
    link: recipientType === RecipientType.MASTER
      ? `/master/condominiums/${subscriptionData.condominiumId}`
      : '/admin/settings/subscription',
  });
}

/**
 * Create invoice paid notification
 */
export async function notifyInvoicePaid(
  recipientId: string,
  recipientType: RecipientType,
  invoiceData: {
    invoiceId: string;
    invoiceNumber: string;
    amount: number;
    condominiumId: string;
    condominiumName: string;
  }
): Promise<NotificationWithMeta> {
  return createNotification({
    recipientType,
    recipientId,
    type: NotificationType.INVOICE_PAID,
    priority: NotificationPriority.LOW,
    title: 'Fatura paga',
    message: `A fatura ${invoiceData.invoiceNumber} no valor de R$ ${invoiceData.amount.toFixed(2)} foi paga com sucesso.`,
    metadata: invoiceData,
    link: recipientType === RecipientType.MASTER
      ? `/master/invoices/${invoiceData.invoiceId}`
      : '/admin/settings/invoices',
  });
}

/**
 * Create invoice payment failed notification
 */
export async function notifyInvoiceFailed(
  recipientId: string,
  recipientType: RecipientType,
  invoiceData: {
    invoiceId: string;
    invoiceNumber: string;
    amount: number;
    condominiumId: string;
    condominiumName: string;
  }
): Promise<NotificationWithMeta> {
  return createNotification({
    recipientType,
    recipientId,
    type: NotificationType.INVOICE_FAILED,
    priority: NotificationPriority.URGENT,
    title: 'Pagamento falhou',
    message: `O pagamento da fatura ${invoiceData.invoiceNumber} no valor de R$ ${invoiceData.amount.toFixed(2)} falhou. Por favor, verifique seu metodo de pagamento.`,
    metadata: invoiceData,
    link: recipientType === RecipientType.MASTER
      ? `/master/invoices/${invoiceData.invoiceId}`
      : '/admin/settings/invoices',
  });
}

/**
 * Create system announcement notification
 */
export async function createSystemAnnouncement(
  recipients: Array<{ type: RecipientType; id: string }>,
  announcement: {
    title: string;
    message: string;
    priority?: NotificationPriority;
    link?: string;
  }
): Promise<number> {
  return createNotifications(
    recipients.map((recipient) => ({
      recipientType: recipient.type,
      recipientId: recipient.id,
      type: NotificationType.SYSTEM_ANNOUNCEMENT,
      priority: announcement.priority ?? NotificationPriority.MEDIUM,
      title: announcement.title,
      message: announcement.message,
      link: announcement.link,
    }))
  );
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Parse notification metadata from JSON
 */
function parseNotificationMetadata(notification: {
  id: string;
  recipientType: RecipientType;
  recipientId: string;
  type: NotificationType;
  priority: NotificationPriority;
  title: string;
  message: string;
  metadata: Prisma.JsonValue;
  link: string | null;
  isRead: boolean;
  readAt: Date | null;
  createdAt: Date;
  deletedAt: Date | null;
}): NotificationWithMeta {
  return {
    ...notification,
    metadata: notification.metadata as NotificationMetadata | null,
  };
}

/**
 * Get notification icon based on type
 */
export function getNotificationIcon(type: NotificationType): string {
  const icons: Record<NotificationType, string> = {
    [NotificationType.DELIVERY_ARRIVED]: 'package',
    [NotificationType.DELIVERY_PICKED_UP]: 'package-check',
    [NotificationType.DELIVERY_REMINDER]: 'bell',
    [NotificationType.APARTMENT_CREATED]: 'building',
    [NotificationType.ADMIN_CREATED]: 'user-plus',
    [NotificationType.SUBSCRIPTION_EXPIRING]: 'clock',
    [NotificationType.SUBSCRIPTION_EXPIRED]: 'alert-circle',
    [NotificationType.INVOICE_PAID]: 'check-circle',
    [NotificationType.INVOICE_FAILED]: 'x-circle',
    [NotificationType.SYSTEM_ANNOUNCEMENT]: 'megaphone',
  };
  return icons[type] ?? 'bell';
}

/**
 * Get notification color based on priority
 */
export function getNotificationColor(priority: NotificationPriority): string {
  const colors: Record<NotificationPriority, string> = {
    [NotificationPriority.LOW]: 'text-gray-500',
    [NotificationPriority.MEDIUM]: 'text-blue-500',
    [NotificationPriority.HIGH]: 'text-orange-500',
    [NotificationPriority.URGENT]: 'text-red-500',
  };
  return colors[priority];
}

/**
 * Format notification time ago
 */
export function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffInSeconds < 60) return 'agora';
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} min atras`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h atras`;
  if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} dias atras`;

  return date.toLocaleDateString('pt-BR');
}
