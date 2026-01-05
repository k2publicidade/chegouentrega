import { NextRequest, NextResponse } from 'next/server';
import { getMasterApiContext } from '@/lib/master-auth';
import {
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  createNotification,
  createSystemAnnouncement,
} from '@/lib/notifications';
import { RecipientType, NotificationType, NotificationPriority } from '@prisma/client';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// GET /master/api/notifications - List notifications for master admin
export async function GET(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '20');
    const unreadOnly = searchParams.get('unreadOnly') === 'true';
    const type = searchParams.get('type') as NotificationType | null;

    const result = await getNotifications(
      RecipientType.MASTER,
      context.userId,
      {
        ...(unreadOnly && { isRead: false }),
        ...(type && { type }),
      },
      { page, limit }
    );

    const unreadCount = await getUnreadCount(RecipientType.MASTER, context.userId);

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        unreadCount,
      },
    });
  } catch (error) {
    console.error('Master notifications GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

// POST /master/api/notifications - Create notification or system announcement
const createNotificationSchema = z.object({
  type: z.nativeEnum(NotificationType),
  priority: z.nativeEnum(NotificationPriority).optional(),
  title: z.string().min(1),
  message: z.string().min(1),
  link: z.string().optional(),
  metadata: z.record(z.any()).optional(),
  // For system announcements, optionally specify recipients
  recipients: z
    .array(
      z.object({
        type: z.nativeEnum(RecipientType),
        id: z.string(),
      })
    )
    .optional(),
  // Broadcast to all users of a type
  broadcastTo: z.nativeEnum(RecipientType).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = createNotificationSchema.parse(body);

    // If broadcasting a system announcement
    if (validated.type === NotificationType.SYSTEM_ANNOUNCEMENT && validated.broadcastTo) {
      let recipients: Array<{ type: RecipientType; id: string }> = [];

      switch (validated.broadcastTo) {
        case RecipientType.MASTER:
          const masters = await prisma.masterAdmin.findMany({
            where: { active: true },
            select: { id: true },
          });
          recipients = masters.map((m) => ({ type: RecipientType.MASTER, id: m.id }));
          break;

        case RecipientType.ADMIN:
          const admins = await prisma.administrator.findMany({
            where: { active: true },
            select: { id: true },
          });
          recipients = admins.map((a) => ({ type: RecipientType.ADMIN, id: a.id }));
          break;

        case RecipientType.RESIDENT:
          const residents = await prisma.resident.findMany({
            where: { active: true },
            select: { id: true },
          });
          recipients = residents.map((r) => ({ type: RecipientType.RESIDENT, id: r.id }));
          break;
      }

      const count = await createSystemAnnouncement(recipients, {
        title: validated.title,
        message: validated.message,
        priority: validated.priority,
        link: validated.link,
      });

      return NextResponse.json(
        {
          success: true,
          data: { created: count, broadcastTo: validated.broadcastTo },
        },
        { status: 201 }
      );
    }

    // If sending to specific recipients
    if (validated.recipients && validated.recipients.length > 0) {
      const count = await createSystemAnnouncement(validated.recipients, {
        title: validated.title,
        message: validated.message,
        priority: validated.priority,
        link: validated.link,
      });

      return NextResponse.json(
        {
          success: true,
          data: { created: count },
        },
        { status: 201 }
      );
    }

    // Create notification for self (master admin)
    const notification = await createNotification({
      recipientType: RecipientType.MASTER,
      recipientId: context.userId,
      type: validated.type,
      priority: validated.priority,
      title: validated.title,
      message: validated.message,
      link: validated.link,
      metadata: validated.metadata,
    });

    return NextResponse.json({ success: true, data: notification }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Master notifications POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create notification' },
      { status: 500 }
    );
  }
}

// PATCH /master/api/notifications - Mark all as read
export async function PATCH(request: NextRequest) {
  try {
    const context = await getMasterApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const count = await markAllAsRead(RecipientType.MASTER, context.userId);

    return NextResponse.json({
      success: true,
      data: { markedAsRead: count },
    });
  } catch (error) {
    console.error('Master notifications PATCH error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to mark notifications as read' },
      { status: 500 }
    );
  }
}
