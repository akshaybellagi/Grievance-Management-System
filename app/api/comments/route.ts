import { NextRequest, NextResponse } from 'next/server';
import { query } from '@/lib/db/mysql';
import { verifyToken } from '@/lib/auth/jwt';
import { z } from 'zod';

const createCommentSchema = z.object({
  grievanceId: z.string().min(1, 'Grievance ID is required'),
  message: z.string().min(1, 'Message is required'),
  isInternal: z.boolean().optional(),
});

// POST - Create new comment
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
    const validatedData = createCommentSchema.parse(body);

    // Verify grievance exists and user has access
    const [grievance] = await query<any>(
      `SELECT * FROM grievances WHERE id = ?`,
      [validatedData.grievanceId]
    );

    if (!grievance) {
      return NextResponse.json(
        { success: false, error: 'Grievance not found' },
        { status: 404 }
      );
    }

    // Check access
    if (payload.role === 'EMPLOYEE' && grievance.employee_id !== payload.userId) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Create comment
    await query(
      `INSERT INTO comments (grievance_id, sender_id, message, is_internal) 
       VALUES (?, ?, ?, ?)`,
      [
        validatedData.grievanceId,
        payload.userId,
        validatedData.message,
        validatedData.isInternal || false,
      ]
    );

    // Create notification for the other party
    const notifyUserId = payload.role === 'ADMIN' 
      ? grievance.employee_id 
      : null; // Notify all admins

    if (notifyUserId) {
      await query(
        `INSERT INTO notifications (user_id, title, message, type, link) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          notifyUserId,
          'New Comment on Grievance',
          `${payload.name} commented on grievance ${grievance.ticket_id}`,
          'NEW_COMMENT',
          `/${payload.role === 'ADMIN' ? 'employee' : 'admin'}/grievances/${validatedData.grievanceId}`,
        ]
      );
    } else if (payload.role === 'EMPLOYEE') {
      // Notify all admins
      const admins = await query<{ id: string }>(
        'SELECT id FROM users WHERE role = ?',
        ['ADMIN']
      );

      if (admins.length > 0) {
        const notificationValues = admins.map(() => '(?, ?, ?, ?, ?)').join(', ');
        const notificationParams = admins.flatMap((admin) => [
          admin.id,
          'New Comment on Grievance',
          `${payload.name} commented on grievance ${grievance.ticket_id}`,
          'NEW_COMMENT',
          `/admin/grievances/${validatedData.grievanceId}`,
        ]);

        await query(
          `INSERT INTO notifications (user_id, title, message, type, link) 
           VALUES ${notificationValues}`,
          notificationParams
        );
      }
    }

    return NextResponse.json(
      { success: true, message: 'Comment added successfully' },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      );
    }

    console.error('Create comment error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
