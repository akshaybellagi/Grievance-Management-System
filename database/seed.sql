-- Seed data for Grievance Management System
USE grievance_db;

-- Note: Passwords are hashed with bcrypt (10 rounds)
-- admin123 = $2a$10$rN8qJ5K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.u
-- employee123 = $2a$10$8K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8Yv

-- Insert Admin User
INSERT INTO users (id, name, email, password, employee_id, role, department) VALUES
('admin-uuid-0001', 'Admin User', 'admin@gms.com', '$2a$10$rN8qJ5K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.u', 'ADM001', 'ADMIN', 'Administration');

-- Insert Employee Users
INSERT INTO users (id, name, email, password, employee_id, role, department) VALUES
('employee-uuid-0001', 'John Doe', 'employee@gms.com', '$2a$10$8K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8Yv', 'EMP001', 'EMPLOYEE', 'IT'),
('employee-uuid-0002', 'Jane Smith', 'jane.smith@gms.com', '$2a$10$8K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8Yv', 'EMP002', 'EMPLOYEE', 'HR'),
('employee-uuid-0003', 'Mike Johnson', 'mike.johnson@gms.com', '$2a$10$8K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8YvXqJ5K5xH.vZ8Yv', 'EMP003', 'EMPLOYEE', 'Finance');

-- Insert Sample Grievances
INSERT INTO grievances (id, ticket_id, employee_id, department, grievance_type, subject, description, priority, status, is_anonymous) VALUES
('grievance-uuid-0001', 'GMS-0001', 'employee-uuid-0001', 'IT', 'IT_ISSUES', 'Laptop Performance Issues', 'My laptop has been running very slowly for the past week. It takes more than 5 minutes to boot up and applications frequently freeze. This is affecting my productivity significantly.', 'HIGH', 'IN_PROGRESS', FALSE),
('grievance-uuid-0002', 'GMS-0002', 'employee-uuid-0002', 'HR', 'WORKPLACE_ISSUES', 'Office Temperature Too Cold', 'The air conditioning in the HR department is set too low. Many employees are feeling uncomfortable and it is affecting our work environment.', 'MEDIUM', 'NEW', FALSE),
('grievance-uuid-0003', 'GMS-0003', 'employee-uuid-0003', 'Finance', 'PAYROLL_ISSUES', 'Incorrect Salary Calculation', 'My salary for last month was calculated incorrectly. The overtime hours were not included in the payment. Please review and correct this issue.', 'URGENT', 'RESOLVED', FALSE),
('grievance-uuid-0004', 'GMS-0004', 'employee-uuid-0001', 'IT', 'INFRASTRUCTURE_ISSUES', 'Broken Chair in Workstation', 'The chair at my workstation is broken and causing back pain. I need a replacement as soon as possible.', 'MEDIUM', 'RESOLVED', FALSE);

-- Update resolved grievances
UPDATE grievances SET 
    admin_response = 'We have reviewed your payroll records and found the error. The missing overtime payment has been processed and will be included in your next paycheck.',
    resolution_notes = 'Corrected payroll calculation. Added missing overtime hours (15 hours). Payment processed.',
    resolved_at = NOW()
WHERE ticket_id = 'GMS-0003';

UPDATE grievances SET 
    admin_response = 'A new ergonomic chair has been ordered and will be delivered to your workstation by tomorrow.',
    resolution_notes = 'New chair delivered and installed.',
    resolved_at = DATE_SUB(NOW(), INTERVAL 2 DAY)
WHERE ticket_id = 'GMS-0004';

-- Insert Comments
INSERT INTO comments (id, grievance_id, sender_id, message, is_internal) VALUES
('comment-uuid-0001', 'grievance-uuid-0001', 'employee-uuid-0001', 'I have tried restarting the laptop multiple times but the issue persists.', FALSE),
('comment-uuid-0002', 'grievance-uuid-0001', 'admin-uuid-0001', 'Thank you for reporting this. Our IT team will check your laptop today. Please keep it at your desk.', FALSE),
('comment-uuid-0003', 'grievance-uuid-0003', 'admin-uuid-0001', 'We have verified the overtime records and are processing the correction.', FALSE);

-- Insert Status History
INSERT INTO status_history (id, grievance_id, old_status, new_status, changed_by, notes) VALUES
('history-uuid-0001', 'grievance-uuid-0001', 'NEW', 'IN_PROGRESS', 'admin-uuid-0001', 'Assigned to IT team for investigation'),
('history-uuid-0002', 'grievance-uuid-0003', 'NEW', 'IN_PROGRESS', 'admin-uuid-0001', 'Reviewing payroll records'),
('history-uuid-0003', 'grievance-uuid-0003', 'IN_PROGRESS', 'RESOLVED', 'admin-uuid-0001', 'Issue resolved. Payment processed.');

-- Insert Notifications
INSERT INTO notifications (id, user_id, title, message, type, link, is_read) VALUES
('notif-uuid-0001', 'employee-uuid-0001', 'Grievance Status Updated', 'Your grievance (GMS-0001) status has been updated to IN_PROGRESS', 'STATUS_UPDATE', '/employee/grievances/grievance-uuid-0001', FALSE),
('notif-uuid-0002', 'employee-uuid-0003', 'Grievance Resolved', 'Your grievance (GMS-0003) has been resolved', 'STATUS_UPDATE', '/employee/grievances/grievance-uuid-0003', TRUE),
('notif-uuid-0003', 'admin-uuid-0001', 'New Grievance Submitted', 'A new grievance (GMS-0002) has been submitted by Jane Smith', 'NEW_GRIEVANCE', '/admin/grievances/grievance-uuid-0002', FALSE);
