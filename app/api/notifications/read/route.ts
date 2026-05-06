import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db/mysql';
import { verifyToken } from '@/lib/auth/jwt';
import { z } from 'zod';

const markReadSchema = z.object({
  notificationId: z.string().optional(),
  markAllRead: z.boolean().optional(),
});

// POST - Mark notification(s) as read
export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('token')?.value;
    if (!token) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const payload = verifyToken(token);
    if (!payload) {
      return NextResponse.json(
        { success: false, error: 'Invalid token' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validatedData = markReadSchema.parse(body);

    if (validatedData.markAllRead) {
      // Mark all notifications as read
      await query(
        `UPDATE notifications SET is_read = TRUE WHERE user_id = ?`,
        [payload.userId]
      );
    } else if (validatedData.notificationId) {
      // Mark specific notification as read
      await query(
        `UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?`,
        [validatedData.notificationId, payload.userId]
      );
    } else {
      return NextResponse.json(
        { success: false, error: 'Either notificationId or markAllRead must be provided' },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Notification(s) marked as read' },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      );
    }

    console.error('Mark notification read error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
