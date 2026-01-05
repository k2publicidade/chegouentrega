import { NextRequest, NextResponse } from 'next/server';
import { getResidentApiContext } from '@/lib/auth-api-context';
import {
  getNotifications,
  getUnreadCount,
  markAllAsRead,
} from '@/lib/notifications';
import { RecipientType, NotificationType } from '@prisma/client';

// GET /api/resident/notifications - List notifications for resident
export async function GET(request: NextRequest) {
  try {
    const context = await getResidentApiContext(request);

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
      RecipientType.RESIDENT,
      context.userId,
      {
        ...(unreadOnly && { isRead: false }),
        ...(type && { type }),
      },
      { page, limit }
    );

    const unreadCount = await getUnreadCount(RecipientType.RESIDENT, context.userId);

    return NextResponse.json({
      success: true,
      data: {
        ...result,
        unreadCount,
      },
    });
  } catch (error) {
    console.error('Resident notifications GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch notifications' },
      { status: 500 }
    );
  }
}

// PATCH /api/resident/notifications - Mark all as read
export async function PATCH(request: NextRequest) {
  try {
    const context = await getResidentApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const count = await markAllAsRead(RecipientType.RESIDENT, context.userId);

    return NextResponse.json({
      success: true,
      data: { markedAsRead: count },
    });
  } catch (error) {
    console.error('Resident notifications PATCH error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to mark notifications as read' },
      { status: 500 }
    );
  }
}
