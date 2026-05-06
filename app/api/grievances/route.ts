import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db/mysql';
import { verifyToken } from '@/lib/auth/jwt';
import { generateTicketId, extractTicketNumber } from '@/lib/utils/ticketGenerator';
import { z } from 'zod';
import { GrievanceType, Priority } from '@/types';

const createGrievanceSchema = z.object({
  department: z.string().min(1, 'Department is required'),
  grievanceType: z.enum([
    'IT_ISSUES',
    'WORKPLACE_ISSUES',
    'HR_ISSUES',
    'PAYROLL_ISSUES',
    'INFRASTRUCTURE_ISSUES',
    'HARASSMENT_COMPLAINTS',
    'OTHER',
  ]),
  subject: z.string().min(5, 'Subject must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']),
  attachment: z.string().optional(),
  isAnonymous: z.boolean().optional(),
});

// GET - Fetch all grievances (with filters)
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

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const department = searchParams.get('department');
    const priority = searchParams.get('priority');
    const search = searchParams.get('search');
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = (page - 1) * limit;

    // Build WHERE clause
    const conditions: string[] = [];
    const params: any[] = [];

    // If employee, only show their grievances
    if (payload.role === 'EMPLOYEE') {
      conditions.push('g.employee_id = ?');
      params.push(payload.userId);
    }

    if (status) {
      conditions.push('g.status = ?');
      params.push(status);
    }
    if (department) {
      conditions.push('g.department = ?');
      params.push(department);
    }
    if (priority) {
      conditions.push('g.priority = ?');
      params.push(priority);
    }
    if (search) {
      conditions.push('(g.ticket_id LIKE ? OR g.subject LIKE ? OR g.description LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Fetch grievances
    const grievances = await query(
      `SELECT g.*, 
              u.id as employee_id, u.name as employee_name, u.email as employee_email, 
              u.employee_id as employee_emp_id, u.department as employee_department
       FROM grievances g
       LEFT JOIN users u ON g.employee_id = u.id
       ${whereClause}
       ORDER BY g.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    // Get total count
    const [countResult] = await query<{ total: number }>(
      `SELECT COUNT(*) as total FROM grievances g ${whereClause}`,
      params
    );

    const total = countResult?.total || 0;

    // Format response
    const formattedGrievances = grievances.map((g: any) => ({
      ...g,
      employee: {
        id: g.employee_id,
        name: g.employee_name,
        email: g.employee_email,
        employeeId: g.employee_emp_id,
        department: g.employee_department,
      },
    }));

    return NextResponse.json(
      {
        success: true,
        data: {
          grievances: formattedGrievances,
          pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
          },
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch grievances error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - Create new grievance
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
    const validatedData = createGrievanceSchema.parse(body);

    // Get last ticket number
    const lastGrievance = await queryOne<{ ticket_id: string }>(
      'SELECT ticket_id FROM grievances ORDER BY ticket_id DESC LIMIT 1'
    );

    const lastTicketNumber = lastGrievance
      ? extractTicketNumber(lastGrievance.ticket_id)
      : 0;

    const ticketId = generateTicketId(lastTicketNumber);

    // Create grievance
    await query(
      `INSERT INTO grievances (ticket_id, employee_id, department, grievance_type, subject, description, priority, attachment, is_anonymous) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        ticketId,
        payload.userId,
        validatedData.department,
        validatedData.grievanceType,
        validatedData.subject,
        validatedData.description,
        validatedData.priority,
        validatedData.attachment || null,
        validatedData.isAnonymous || false,
      ]
    );

    // Get created grievance
    const grievance = await queryOne(
      `SELECT g.*, 
              u.id as employee_id, u.name as employee_name, u.email as employee_email, 
              u.employee_id as employee_emp_id, u.department as employee_department
       FROM grievances g
       LEFT JOIN users u ON g.employee_id = u.id
       WHERE g.ticket_id = ?`,
      [ticketId]
    );

    // Create notification for admins
    const admins = await query<{ id: string }>(
      'SELECT id FROM users WHERE role = ?',
      ['ADMIN']
    );

    if (admins.length > 0) {
      const notificationValues = admins
        .map(() => '(?, ?, ?, ?, ?)')
        .join(', ');
      const notificationParams = admins.flatMap((admin) => [
        admin.id,
        'New Grievance Submitted',
        `A new grievance (${ticketId}) has been submitted by ${
          validatedData.isAnonymous ? 'Anonymous' : payload.name
        }`,
        'NEW_GRIEVANCE',
        `/admin/grievances/${(grievance as any).id}`,
      ]);

      await query(
        `INSERT INTO notifications (user_id, title, message, type, link) 
         VALUES ${notificationValues}`,
        notificationParams
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Grievance submitted successfully',
        data: grievance,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { success: false, error: error.issues[0].message },
        { status: 400 }
      );
    }

    console.error('Create grievance error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
