# MySQL Database Guide

This project uses **native MySQL** with the `mysql2` driver (not Prisma ORM).

## Database Configuration

### Environment Variables

Configure your MySQL connection in `.env`:

```env
DB_HOST="localhost"
DB_PORT="3306"
DB_USER="root"
DB_PASSWORD="your_mysql_password"
DB_NAME="grievance_db"
```

## Database Setup

### Method 1: Automated Setup (Recommended)

```bash
# 1. Install dependencies
npm install

# 2. Configure .env file with your MySQL credentials

# 3. Run setup script (creates database and tables)
npm run db:setup

# 4. Seed with demo data
npm run db:seed
```

### Method 2: Manual Setup

#### Step 1: Create Database

Open MySQL command line or phpMyAdmin:

```sql
CREATE DATABASE grievance_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

#### Step 2: Run Schema

```bash
mysql -u root -p grievance_db < database/schema.sql
```

Or copy and paste the contents of `database/schema.sql` into your MySQL client.

#### Step 3: Seed Data

```bash
npm run db:seed
```

## Database Schema

### Tables

1. **users** - Employee and admin accounts
2. **grievances** - Grievance tickets
3. **comments** - Communication threads
4. **status_history** - Audit trail for status changes
5. **notifications** - User notifications

### Users Table

```sql
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    employee_id VARCHAR(50) UNIQUE,
    role ENUM('EMPLOYEE', 'ADMIN') DEFAULT 'EMPLOYEE',
    department VARCHAR(100),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);
```

### Grievances Table

```sql
CREATE TABLE grievances (
    id VARCHAR(36) PRIMARY KEY,
    ticket_id VARCHAR(20) NOT NULL UNIQUE,
    employee_id VARCHAR(36) NOT NULL,
    department VARCHAR(100) NOT NULL,
    grievance_type ENUM(...) NOT NULL,
    subject VARCHAR(500) NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT') DEFAULT 'MEDIUM',
    status ENUM('NEW', 'IN_PROGRESS', 'HOLD', 'RESOLVED', 'REJECTED', 'CLOSED') DEFAULT 'NEW',
    attachment VARCHAR(500),
    is_anonymous BOOLEAN DEFAULT FALSE,
    admin_response TEXT,
    resolution_notes TEXT,
    internal_notes TEXT,
    assigned_to VARCHAR(36),
    resolved_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES users(id) ON DELETE CASCADE
);
```

## Database Connection

The application uses a connection pool for efficient database access:

```typescript
// lib/db/mysql.ts
import mysql from 'mysql2/promise';

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '3306'),
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'grievance_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

export default pool;
```

## Query Helpers

The project includes helper functions for common database operations:

### Execute Query

```typescript
import { query } from '@/lib/db/mysql';

const users = await query('SELECT * FROM users WHERE role = ?', ['EMPLOYEE']);
```

### Query Single Row

```typescript
import { queryOne } from '@/lib/db/mysql';

const user = await queryOne('SELECT * FROM users WHERE email = ?', ['user@example.com']);
```

### Insert Data

```typescript
import { insert } from '@/lib/db/mysql';

const insertId = await insert(
  'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
  ['John Doe', 'john@example.com', 'hashedpassword']
);
```

### Update/Delete

```typescript
import { execute } from '@/lib/db/mysql';

const affectedRows = await execute(
  'UPDATE users SET name = ? WHERE id = ?',
  ['Jane Doe', 'user-id']
);
```

## Common MySQL Commands

### Connect to MySQL

```bash
mysql -u root -p
```

### Show Databases

```sql
SHOW DATABASES;
```

### Use Database

```sql
USE grievance_db;
```

### Show Tables

```sql
SHOW TABLES;
```

### Describe Table

```sql
DESCRIBE users;
```

### View Data

```sql
SELECT * FROM users;
SELECT * FROM grievances;
SELECT * FROM comments;
```

### Count Records

```sql
SELECT COUNT(*) FROM grievances;
SELECT COUNT(*) FROM users WHERE role = 'EMPLOYEE';
```

### Delete All Data (Keep Tables)

```sql
SET FOREIGN_KEY_CHECKS = 0;
TRUNCATE TABLE notifications;
TRUNCATE TABLE status_history;
TRUNCATE TABLE comments;
TRUNCATE TABLE grievances;
TRUNCATE TABLE users;
SET FOREIGN_KEY_CHECKS = 1;
```

### Drop Database (Complete Reset)

```sql
DROP DATABASE grievance_db;
```

Then run `npm run db:setup` again.

## Backup and Restore

### Backup Database

```bash
mysqldump -u root -p grievance_db > backup.sql
```

### Restore Database

```bash
mysql -u root -p grievance_db < backup.sql
```

## Performance Optimization

### Indexes

The schema includes indexes on frequently queried columns:

- `users.email`
- `users.employee_id`
- `grievances.ticket_id`
- `grievances.status`
- `grievances.employee_id`
- `grievances.department`

### Connection Pooling

The application uses connection pooling to reuse database connections efficiently.

### Prepared Statements

All queries use prepared statements to prevent SQL injection and improve performance.

## Troubleshooting

### Can't Connect to MySQL

**Error:** `ER_ACCESS_DENIED_ERROR`

**Solution:**
- Check DB_USER and DB_PASSWORD in `.env`
- Verify MySQL user has proper permissions
- Try: `GRANT ALL PRIVILEGES ON grievance_db.* TO 'root'@'localhost';`

### Database Doesn't Exist

**Error:** `ER_BAD_DB_ERROR: Unknown database 'grievance_db'`

**Solution:**
```bash
npm run db:setup
```

### Connection Timeout

**Error:** `ETIMEDOUT` or `ECONNREFUSED`

**Solution:**
- Ensure MySQL server is running
- Check DB_HOST and DB_PORT in `.env`
- Verify firewall settings

### Foreign Key Constraint Fails

**Error:** `ER_ROW_IS_REFERENCED` or `ER_NO_REFERENCED_ROW`

**Solution:**
- Ensure parent records exist before inserting child records
- Check foreign key relationships in schema

### Too Many Connections

**Error:** `ER_TOO_MANY_USER_CONNECTIONS`

**Solution:**
- Increase MySQL max_connections setting
- Check for connection leaks in code
- Reduce connectionLimit in pool configuration

## MySQL Configuration

### Recommended Settings

Add to MySQL configuration file (`my.cnf` or `my.ini`):

```ini
[mysqld]
max_connections = 200
max_allowed_packet = 64M
innodb_buffer_pool_size = 256M
character-set-server = utf8mb4
collation-server = utf8mb4_unicode_ci
```

### Check Current Settings

```sql
SHOW VARIABLES LIKE 'max_connections';
SHOW VARIABLES LIKE 'character_set%';
```

## Security Best Practices

1. **Never commit `.env` file** - Contains sensitive credentials
2. **Use strong passwords** - For MySQL users
3. **Limit user privileges** - Grant only necessary permissions
4. **Use prepared statements** - Already implemented in the project
5. **Regular backups** - Schedule automated backups
6. **Update MySQL** - Keep MySQL server updated

## Development vs Production

### Development

```env
DB_HOST="localhost"
DB_USER="root"
DB_PASSWORD="dev_password"
```

### Production

```env
DB_HOST="production-db-server.com"
DB_USER="app_user"
DB_PASSWORD="strong_production_password"
```

Use different databases for development and production!

## Useful Queries

### Get All Grievances with Employee Info

```sql
SELECT g.*, u.name as employee_name, u.email as employee_email
FROM grievances g
LEFT JOIN users u ON g.employee_id = u.id
ORDER BY g.created_at DESC;
```

### Count Grievances by Status

```sql
SELECT status, COUNT(*) as count
FROM grievances
GROUP BY status;
```

### Get Recent Activity

```sql
SELECT ticket_id, subject, status, created_at
FROM grievances
ORDER BY created_at DESC
LIMIT 10;
```

### Find Unresolved Grievances

```sql
SELECT * FROM grievances
WHERE status NOT IN ('RESOLVED', 'CLOSED')
ORDER BY priority DESC, created_at ASC;
```

## Migration from Prisma

If you're migrating from Prisma:

1. **Remove Prisma:**
   ```bash
   npm uninstall @prisma/client prisma
   ```

2. **Install MySQL2:**
   ```bash
   npm install mysql2
   ```

3. **Update imports:**
   - Replace `import { prisma } from '@/lib/db/prisma'`
   - With `import { query, queryOne } from '@/lib/db/mysql'`

4. **Update queries:**
   - Replace Prisma queries with raw SQL
   - Use prepared statements with `?` placeholders

## Resources

- **MySQL Documentation:** https://dev.mysql.com/doc/
- **mysql2 Package:** https://github.com/sidorares/node-mysql2
- **SQL Tutorial:** https://www.w3schools.com/sql/

---

**Need Help?** Check the troubleshooting section or review the code in `lib/db/mysql.ts`
