import { NextRequest, NextResponse } from 'next/server';
import { query, queryOne } from '@/lib/db/mysql';
import { verifyToken } from '@/lib/auth/jwt';

// GET - Fetch dashboard statistics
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

    const isAdmin = payload.role === 'ADMIN';
    const whereClause = isAdmin ? '' : 'WHERE employee_id = ?';
    const whereParams = isAdmin ? [] : [payload.userId];

    // Fetch statistics
    const [totalResult] = await query<{ count: number }>(
      `SELECT COUNT(*) as count FROM grievances ${whereClause}`,
      whereParams
    );
    const total = totalResult?.count || 0;

    const [newResult] = await query<{ count: number }>(
      `SELECT COUNT(*) as count FROM grievances ${whereClause} ${whereClause ? 'AND' : 'WHERE'} status = 'NEW'`,
      whereClause ? [...whereParams, 'NEW'] : ['NEW']
    );
    const newCount = newResult?.count || 0;

    const [inProgressResult] = await query<{ count: number }>(
      `SELECT COUNT(*) as count FROM grievances ${whereClause} ${whereClause ? 'AND' : 'WHERE'} status = 'IN_PROGRESS'`,
      whereClause ? [...whereParams, 'IN_PROGRESS'] : ['IN_PROGRESS']
    );
    const inProgressCount = inProgressResult?.count || 0;

    const [resolvedResult] = await query<{ count: number }>(
      `SELECT COUNT(*) as count FROM grievances ${whereClause} ${whereClause ? 'AND' : 'WHERE'} status = 'RESOLVED'`,
      whereClause ? [...whereParams, 'RESOLVED'] : ['RESOLVED']
    );
    const resolved = resolvedResult?.count || 0;

    const [rejectedResult] = await query<{ count: number }>(
      `SELECT COUNT(*) as count FROM grievances ${whereClause} ${whereClause ? 'AND' : 'WHERE'} status = 'REJECTED'`,
      whereClause ? [...whereParams, 'REJECTED'] : ['REJECTED']
    );
    const rejected = rejectedResult?.count || 0;

    const pending = newCount + inProgressCount;

    // Get recent grievances
    const recentGrievances = await query(
      `SELECT g.*, u.name as employee_name, u.employee_id as employee_emp_id, u.department as employee_department
       FROM grievances g
       LEFT JOIN users u ON g.employee_id = u.id
       ${whereClause}
       ORDER BY g.created_at DESC
       LIMIT 5`,
      whereParams
    );

    // Admin-specific stats
    let departmentWise = [];
    let statusWise = [];
    let activeUsers = 0;
    let thisMonth = 0;

    if (isAdmin) {
      // Department-wise count
      departmentWise = await query(
        `SELECT department, COUNT(*) as count 
         FROM grievances 
         GROUP BY department 
         ORDER BY count DESC`
      );

      // Status-wise count
      statusWise = await query(
        `SELECT status, COUNT(*) as count 
         FROM grievances 
         GROUP BY status`
      );

      // Active users (users with grievances)
      const [activeUsersResult] = await query<{ count: number }>(
        `SELECT COUNT(DISTINCT employee_id) as count FROM grievances`
      );
      activeUsers = activeUsersResult?.count || 0;

      // This month's grievances
      const [thisMonthResult] = await query<{ count: number }>(
        `SELECT COUNT(*) as count FROM grievances 
         WHERE MONTH(created_at) = MONTH(CURRENT_DATE()) 
         AND YEAR(created_at) = YEAR(CURRENT_DATE())`
      );
      thisMonth = thisMonthResult?.count || 0;
    }

    return NextResponse.json(
      {
        success: true,
        data: {
          total,
          pending,
          resolved,
          rejected,
          new: newCount,
          inProgress: inProgressCount,
          activeUsers: isAdmin ? activeUsers : undefined,
          thisMonth: isAdmin ? thisMonth : undefined,
          departmentWise: isAdmin ? departmentWise : undefined,
          statusWise: isAdmin ? statusWise : undefined,
          recentActivity: recentGrievances,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Fetch dashboard stats error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
