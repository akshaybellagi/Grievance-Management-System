import mysql from 'mysql2/promise';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

async function seed() {
  console.log('🌱 Starting database seed...\n');

  // Create connection
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306'),
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'grievance_db',
  });

  try {
    // Hash passwords
    const adminPassword = await bcrypt.hash('admin123', 10);
    const employeePassword = await bcrypt.hash('employee123', 10);

    console.log('🔐 Passwords hashed successfully');

    // Insert Admin User
    await connection.execute(
      `INSERT INTO users (id, name, email, password, employee_id, role, department) 
       VALUES (?, ?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name)`,
      ['admin-uuid-0001', 'Admin User', 'admin@gms.com', adminPassword, 'ADM001', 'ADMIN', 'Administration']
    );
    console.log('✅ Created admin user: admin@gms.com');

    // Insert Employee Users
    const employees = [
      ['employee-uuid-0001', 'John Doe', 'employee@gms.com', employeePassword, 'EMP001', 'EMPLOYEE', 'IT'],
      ['employee-uuid-0002', 'Jane Smith', 'jane.smith@gms.com', employeePassword, 'EMP002', 'EMPLOYEE', 'HR'],
      ['employee-uuid-0003', 'Mike Johnson', 'mike.johnson@gms.com', employeePassword, 'EMP003', 'EMPLOYEE', 'Finance'],
    ];

    for (const emp of employees) {
      await connection.execute(
        `INSERT INTO users (id, name, email, password, employee_id, role, department) 
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE name = VALUES(name)`,
        emp
      );
    }
    console.log('✅ Created employee users');

    // Insert Sample Grievances
    const grievances = [
      [
        'grievance-uuid-0001',
        'GMS-0001',
        'employee-uuid-0001',
        'IT',
        'IT_ISSUES',
        'Laptop Performance Issues',
        'My laptop has been running very slowly for the past week. It takes more than 5 minutes to boot up and applications frequently freeze. This is affecting my productivity significantly.',
        'HIGH',
        'IN_PROGRESS',
        false,
      ],
      [
        'grievance-uuid-0002',
        'GMS-0002',
        'employee-uuid-0002',
        'HR',
        'WORKPLACE_ISSUES',
        'Office Temperature Too Cold',
        'The air conditioning in the HR department is set too low. Many employees are feeling uncomfortable and it is affecting our work environment.',
        'MEDIUM',
        'NEW',
        false,
      ],
      [
        'grievance-uuid-0003',
        'GMS-0003',
        'employee-uuid-0003',
        'Finance',
        'PAYROLL_ISSUES',
        'Incorrect Salary Calculation',
        'My salary for last month was calculated incorrectly. The overtime hours were not included in the payment. Please review and correct this issue.',
        'URGENT',
        'RESOLVED',
        false,
      ],
      [
        'grievance-uuid-0004',
        'GMS-0004',
        'employee-uuid-0001',
        'IT',
        'INFRASTRUCTURE_ISSUES',
        'Broken Chair in Workstation',
        'The chair at my workstation is broken and causing back pain. I need a replacement as soon as possible.',
        'MEDIUM',
        'RESOLVED',
        false,
      ],
    ];

    for (const grv of grievances) {
      await connection.execute(
        `INSERT INTO grievances (id, ticket_id, employee_id, department, grievance_type, subject, description, priority, status, is_anonymous) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE subject = VALUES(subject)`,
        grv
      );
    }
    console.log('✅ Created sample grievances');

    // Update resolved grievances
    await connection.execute(
      `UPDATE grievances SET 
        admin_response = ?,
        resolution_notes = ?,
        resolved_at = NOW()
       WHERE ticket_id = ?`,
      [
        'We have reviewed your payroll records and found the error. The missing overtime payment has been processed and will be included in your next paycheck.',
        'Corrected payroll calculation. Added missing overtime hours (15 hours). Payment processed.',
        'GMS-0003',
      ]
    );

    await connection.execute(
      `UPDATE grievances SET 
        admin_response = ?,
        resolution_notes = ?,
        resolved_at = DATE_SUB(NOW(), INTERVAL 2 DAY)
       WHERE ticket_id = ?`,
      [
        'A new ergonomic chair has been ordered and will be delivered to your workstation by tomorrow.',
        'New chair delivered and installed.',
        'GMS-0004',
      ]
    );

    // Insert Comments
    const comments = [
      ['comment-uuid-0001', 'grievance-uuid-0001', 'employee-uuid-0001', 'I have tried restarting the laptop multiple times but the issue persists.', false],
      ['comment-uuid-0002', 'grievance-uuid-0001', 'admin-uuid-0001', 'Thank you for reporting this. Our IT team will check your laptop today. Please keep it at your desk.', false],
      ['comment-uuid-0003', 'grievance-uuid-0003', 'admin-uuid-0001', 'We have verified the overtime records and are processing the correction.', false],
    ];

    for (const cmt of comments) {
      await connection.execute(
        `INSERT INTO comments (id, grievance_id, sender_id, message, is_internal) 
         VALUES (?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE message = VALUES(message)`,
        cmt
      );
    }
    console.log('✅ Created sample comments');

    // Insert Status History
    const history = [
      ['history-uuid-0001', 'grievance-uuid-0001', 'NEW', 'IN_PROGRESS', 'admin-uuid-0001', 'Assigned to IT team for investigation'],
      ['history-uuid-0002', 'grievance-uuid-0003', 'NEW', 'IN_PROGRESS', 'admin-uuid-0001', 'Reviewing payroll records'],
      ['history-uuid-0003', 'grievance-uuid-0003', 'IN_PROGRESS', 'RESOLVED', 'admin-uuid-0001', 'Issue resolved. Payment processed.'],
    ];

    for (const hist of history) {
      await connection.execute(
        `INSERT INTO status_history (id, grievance_id, old_status, new_status, changed_by, notes) 
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE notes = VALUES(notes)`,
        hist
      );
    }
    console.log('✅ Created status history');

    // Insert Notifications
    const notifications = [
      ['notif-uuid-0001', 'employee-uuid-0001', 'Grievance Status Updated', 'Your grievance (GMS-0001) status has been updated to IN_PROGRESS', 'STATUS_UPDATE', '/employee/grievances/grievance-uuid-0001', false],
      ['notif-uuid-0002', 'employee-uuid-0003', 'Grievance Resolved', 'Your grievance (GMS-0003) has been resolved', 'STATUS_UPDATE', '/employee/grievances/grievance-uuid-0003', true],
      ['notif-uuid-0003', 'admin-uuid-0001', 'New Grievance Submitted', 'A new grievance (GMS-0002) has been submitted by Jane Smith', 'NEW_GRIEVANCE', '/admin/grievances/grievance-uuid-0002', false],
    ];

    for (const notif of notifications) {
      await connection.execute(
        `INSERT INTO notifications (id, user_id, title, message, type, link, is_read) 
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE title = VALUES(title)`,
        notif
      );
    }
    console.log('✅ Created notifications');

    console.log('\n🎉 Database seeded successfully!\n');
    console.log('📧 Demo Credentials:');
    console.log('   Admin: admin@gms.com / admin123');
    console.log('   Employee: employee@gms.com / employee123');
    console.log('   Employee 2: jane.smith@gms.com / employee123');
    console.log('   Employee 3: mike.johnson@gms.com / employee123\n');
  } catch (error) {
    console.error('❌ Error seeding database:', error);
    throw error;
  } finally {
    await connection.end();
  }
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
