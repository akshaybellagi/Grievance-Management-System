import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db/mysql';
import { verifyToken } from '@/lib/auth/jwt';

// GET - Fetch user notifications
export async function GET(request: NextRequest) {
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

    const notifications = await query(
      `SELECT * FROM notifications 
       WHERE user_id = ? 
       ORDER BY created_at DESC 
       LIMIT 50`,
      [payload.userId]
    );

    const [unreadResult] = await query<{ count: number }>(
      `SELECT COUNT(*) as count FROM notifications 
       WHERE user_id = ? AND is_read = FALSE`,
      [payload.userId]
    );

    return NextResponse.json(
      {
        success: true,
        data: {
          notifications,
          unreadCount: unreadResult?.count || 0,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch notifications error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
