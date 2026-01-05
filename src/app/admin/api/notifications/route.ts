import { NextRequest, NextResponse } from 'next/server';
import { getAdminApiContext } from '@/lib/auth-api-context';
import {
  getNotifications,
  getUnreadCount,
  markAllAsRead,
  createNotification,
} from '@/lib/notifications';
import { RecipientType, NotificationType, NotificationPriority } from '@prisma/client';
import { z } from 'zod';

// GET /admin/api/notifications - List notifications for admin
export async function GET(request: NextRequest) {
  try {
    const context = await getAdminApiContext(request);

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
      RecipientType.ADMIN,
      context.userId,
      {
        ...(unreadOnly && { isRead: false }),
        ...(type && { type }),
      },
      { page, limit }
    );

    const unreadCount = await getUnreadCount(RecipientType.ADMIN, context.userId);

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        unreadCount,
      },
    });
  } catch (error) {
    console.error('Admin notifications GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

// POST /admin/api/notifications - Create notification (for testing or system use)
const createNotificationSchema = z.object({
  type: z.nativeEnum(NotificationType),
  priority: z.nativeEnum(NotificationPriority).optional(),
  title: z.string().min(1),
  message: z.string().min(1),
  link: z.string().optional(),
  metadata: z.record(z.any()).optional(),
});

export async function POST(request: NextRequest) {
  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validated = createNotificationSchema.parse(body);

    const notification = await createNotification({
      recipientType: RecipientType.ADMIN,
      recipientId: context.userId,
      type: validated.type,
      priority: validated.priority,
      title: validated.title,
      message: validated.message,
      link: validated.link,
      metadata: validated.metadata,
    });

    return NextResponse.json(
      { success: true, data: notification },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.errors[0].message },
        { status: 400 }
      );
    }

    console.error('Admin notifications POST error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create notification' },
      { status: 500 }
    );
  }
}

// PATCH /admin/api/notifications - Mark all as read
export async function PATCH(request: NextRequest) {
  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const count = await markAllAsRead(RecipientType.ADMIN, context.userId);

    return NextResponse.json({
      success: true,
      data: { markedAsRead: count },
    });
  } catch (error) {
    console.error('Admin notifications PATCH error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to mark notifications as read' },
      { status: 500 }
    );
  }
}
