import { NextRequest, NextResponse } from 'next/server';
import { getAdminApiContext } from '@/lib/auth-api-context';
import {
  getNotificationById,
  markAsRead,
  deleteNotification,
} from '@/lib/notifications';
import { RecipientType } from '@prisma/client';

interface RouteParams {
  params: Promise<{ id: string }>;
}

// GET /admin/api/notifications/[id] - Get single notification
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    const notification = await getNotificationById(
      id,
      RecipientType.ADMIN,
      context.userId
    );

    if (!notification) {
      return NextResponse.json(
        { success: false, error: 'Notification not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: notification,
    });
  } catch (error) {
    console.error('Admin notification GET error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch notification' },
      { status: 500 }
    );
  }
}

// PATCH /admin/api/notifications/[id] - Mark as read
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    const notification = await markAsRead(
      id,
      RecipientType.ADMIN,
      context.userId
    );

    if (!notification) {
      return NextResponse.json(
        { success: false, error: 'Notification not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: notification,
    });
  } catch (error) {
    console.error('Admin notification PATCH error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to mark notification as read' },
      { status: 500 }
    );
  }
}

// DELETE /admin/api/notifications/[id] - Delete notification
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const context = await getAdminApiContext(request);

    if (!context) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const { id } = await params;

    const deleted = await deleteNotification(
      id,
      RecipientType.ADMIN,
      context.userId
    );

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: 'Notification not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { deleted: true },
    });
  } catch (error) {
    console.error('Admin notification DELETE error:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete notification' },
      { status: 500 }
    );
  }
}
