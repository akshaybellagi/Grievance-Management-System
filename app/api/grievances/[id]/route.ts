import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db/mysql';
import { verifyToken } from '@/lib/auth/jwt';
import { z } from 'zod';
import { GrievanceStatus } from '@/types';

const updateGrievanceSchema = z.object({
  status: z.enum(['NEW', 'IN_PROGRESS', 'HOLD', 'RESOLVED', 'REJECTED', 'CLOSED']).optional(),
  adminResponse: z.string().optional(),
  resolutionNotes: z.string().optional(),
  internalNotes: z.string().optional(),
  assignedTo: z.string().optional(),
});

// GET - Fetch single grievance
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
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

    const grievance = await queryOne(
      `SELECT g.*, 
              u.id as employee_id, u.name as employee_name, u.email as employee_email, 
              u.employee_id as employee_emp_id, u.department as employee_department
       FROM grievances g
       LEFT JOIN users u ON g.employee_id = u.id
       WHERE g.id = ?`,
      [id]
    );

    if (!grievance) {
      return NextResponse.json(
        { success: false, error: 'Grievance not found' },
        { status: 404 }
      );
    }

    // Check access - employees can only view their own grievances
    if (payload.role === 'EMPLOYEE' && (grievance as any).employee_id !== payload.userId) {
      return NextResponse.json(
        { success: false, error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Get comments
    const comments = await query(
      `SELECT c.*, u.id as sender_id, u.name as sender_name, u.role as sender_role
       FROM comments c
       LEFT JOIN users u ON c.sender_id = u.id
       WHERE c.grievance_id = ?
       ORDER BY c.created_at ASC`,
      [id]
    );

    // Format response
    const formattedGrievance = {
      ...(grievance as any),
      employee: {
        id: (grievance as any).employee_id,
        name: (grievance as any).employee_name,
        email: (grievance as any).employee_email,
        employeeId: (grievance as any).employee_emp_id,
        department: (grievance as any).employee_department,
      },
      comments: comments.map((c: any) => ({
        ...c,
        sender: {
          id: c.sender_id,
          name: c.sender_name,
          role: c.sender_role,
        },
      })),
    };

    return NextResponse.json(
      { success: true, data: formattedGrievance },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch grievance error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// PUT - Update grievance (Admin only)
export async function PUT(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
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

    if (payload.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const validatedData = updateGrievanceSchema.parse(body);

    // Get current grievance
    const currentGrievance = await queryOne<any>(
      'SELECT * FROM grievances WHERE id = ?',
      [id]
    );

    if (!currentGrievance) {
      return NextResponse.json(
        { success: false, error: 'Grievance not found' },
        { status: 404 }
      );
    }

    // Build update query
    const updates: string[] = [];
    const params: any[] = [];

    if (validatedData.status) {
      updates.push('status = ?');
      params.push(validatedData.status);
      
      if (validatedData.status === 'RESOLVED' || validatedData.status === 'CLOSED') {
        updates.push('resolved_at = NOW()');
      }
    }
    if (validatedData.adminResponse) {
      updates.push('admin_response = ?');
      params.push(validatedData.adminResponse);
    }
    if (validatedData.resolutionNotes) {
      updates.push('resolution_notes = ?');
      params.push(validatedData.resolutionNotes);
    }
    if (validatedData.internalNotes) {
      updates.push('internal_notes = ?');
      params.push(validatedData.internalNotes);
    }
    if (validatedData.assignedTo) {
      updates.push('assigned_to = ?');
      params.push(validatedData.assignedTo);
    }

    if (updates.length === 0) {
      return NextResponse.json(
        { success: false, error: 'No fields to update' },
        { status: 400 }
      );
    }

    updates.push('updated_at = NOW()');
    params.push(id);

    // Update grievance
    await query(
      `UPDATE grievances SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    // Get updated grievance
    const grievance = await queryOne(
      `SELECT g.*, 
              u.id as employee_id, u.name as employee_name, u.email as employee_email, 
              u.employee_id as employee_emp_id, u.department as employee_department
       FROM grievances g
       LEFT JOIN users u ON g.employee_id = u.id
       WHERE g.id = ?`,
      [id]
    );

    // Create notification for employee if status changed
    if (validatedData.status && validatedData.status !== currentGrievance.status) {
      await query(
        `INSERT INTO notifications (user_id, title, message, type, link) 
         VALUES (?, ?, ?, ?, ?)`,
        [
          currentGrievance.employee_id,
          'Grievance Status Updated',
          `Your grievance (${currentGrievance.ticket_id}) status has been updated to ${validatedData.status}`,
          'STATUS_UPDATE',
          `/employee/grievances/${id}`,
        ]
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Grievance updated successfully',
        data: grievance,
      },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      );
    }

    console.error('Update grievance error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// DELETE - Delete grievance (Admin only)
export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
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

    if (payload.role !== 'ADMIN') {
      return NextResponse.json(
        { success: false, error: 'Forbidden - Admin access required' },
        { status: 403 }
      );
    }

    // Delete related records first
    await query('DELETE FROM comments WHERE grievance_id = ?', [id]);
    await query('DELETE FROM notifications WHERE link LIKE ?', [`%/grievances/${id}%`]);
    
    // Delete grievance
    await query('DELETE FROM grievances WHERE id = ?', [id]);

    return NextResponse.json(
      { success: true, message: 'Grievance deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Delete grievance error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
