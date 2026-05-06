# Install and Run Guide

## Prerequisites Installation

### Step 1: Install MySQL on macOS

You have several options:

#### Option A: Using Homebrew (Recommended)

```bash
# Install Homebrew if you don't have it
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Install MySQL
brew install mysql

# Start MySQL service
brew services start mysql

# Secure MySQL installation (set root password)
mysql_secure_installation
```

#### Option B: Download MySQL Installer

1. Go to: https://dev.mysql.com/downloads/mysql/
2. Download "macOS DMG Archive"
3. Install the package
4. Set root password during installation
5. Start MySQL from System Preferences

#### Option C: Use MAMP (Easiest for beginners)

1. Download MAMP: https://www.mamp.info/en/downloads/
2. Install MAMP
3. Start MAMP
4. MySQL will be available on port 3306

## Quick Setup (After MySQL is Installed)

### Step 1: Update Environment Variables

Edit the `.env` file in the project root:

```env
DB_HOST="localhost"
DB_PORT="3306"
DB_USER="root"
DB_PASSWORD="YOUR_MYSQL_ROOT_PASSWORD"
DB_NAME="grievance_db"
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production-12345"
NEXT_PUBLIC_API_URL="http://localhost:3000"
```

**Important:** Replace `YOUR_MYSQL_ROOT_PASSWORD` with your actual MySQL root password!

### Step 2: Setup Database

```bash
cd grievance-management-system
npm run db:setup
```

This will:
- Create the `grievance_db` database
- Create all required tables
- Set up indexes and relationships

### Step 3: Seed Demo Data

```bash
npm run db:seed
```

This will add:
- 1 Admin user
- 3 Employee users
- Sample grievances
- Sample comments
- Sample notifications

### Step 4: Start the Application

```bash
npm run dev
```

The application will start on: **http://localhost:3000**

### Step 5: Login

Open your browser and go to: http://localhost:3000

**Admin Login:**
- Email: `admin@gms.com`
- Password: `admin123`

**Employee Login:**
- Email: `employee@gms.com`
- Password: `employee123`

## Troubleshooting

### Issue: "Can't connect to MySQL server"

**Solution:**
1. Check if MySQL is running:
   ```bash
   # For Homebrew
   brew services list
   
   # Start MySQL if not running
   brew services start mysql
   ```

2. Test MySQL connection:
   ```bash
   mysql -u root -p
   # Enter your password
   ```

### Issue: "Access denied for user 'root'"

**Solution:**
1. Reset MySQL root password:
   ```bash
   # Stop MySQL
   brew services stop mysql
   
   # Start in safe mode
   mysqld_safe --skip-grant-tables &
   
   # Connect without password
   mysql -u root
   
   # Reset password
   ALTER USER 'root'@'localhost' IDENTIFIED BY 'new_password';
   FLUSH PRIVILEGES;
   exit;
   
   # Restart MySQL normally
   brew services restart mysql
   ```

2. Update `.env` with new password

### Issue: "Database 'grievance_db' doesn't exist"

**Solution:**
```bash
npm run db:setup
```

### Issue: "Port 3000 already in use"

**Solution:**
```bash
# Run on different port
PORT=3001 npm run dev
```

### Issue: Module errors

**Solution:**
```bash
rm -rf node_modules package-lock.json
npm install
```

## Alternative: Using Docker (If you prefer)

If you want to use Docker instead of installing MySQL locally:

### Step 1: Install Docker Desktop

Download from: https://www.docker.com/products/docker-desktop

### Step 2: Run MySQL in Docker

```bash
docker run --name mysql-gms \
  -e MYSQL_ROOT_PASSWORD=password123 \
  -e MYSQL_DATABASE=grievance_db \
  -p 3306:3306 \
  -d mysql:8.0
```

### Step 3: Update .env

```env
DB_HOST="localhost"
DB_PORT="3306"
DB_USER="root"
DB_PASSWORD="password123"
DB_NAME="grievance_db"
```

### Step 4: Continue with setup

```bash
npm run db:setup
npm run db:seed
npm run dev
```

## Verification Steps

### 1. Check MySQL Connection

```bash
mysql -u root -p
# Enter password
```

```sql
SHOW DATABASES;
USE grievance_db;
SHOW TABLES;
SELECT * FROM users;
exit;
```

### 2. Check Application

```bash
# In project directory
npm run dev
```

Open browser: http://localhost:3000

### 3. Test Login

- Go to login page
- Use: admin@gms.com / admin123
- Should redirect to dashboard

## Complete Command Sequence

Here's the complete sequence of commands to run:

```bash
# 1. Navigate to project
cd grievance-management-system

# 2. Install dependencies (already done)
npm install

# 3. Update .env file with your MySQL password
# Edit .env file manually

# 4. Setup database
npm run db:setup

# 5. Seed demo data
npm run db:seed

# 6. Start application
npm run dev

# 7. Open browser
# Go to: http://localhost:3000
```

## What to Do After Installation

### 1. Explore as Employee
- Login: employee@gms.com / employee123
- View existing grievances
- Try submitting a new grievance (when page is built)

### 2. Explore as Admin
- Login: admin@gms.com / admin123
- View all grievances
- See dashboard statistics (when page is built)

### 3. Test API Endpoints

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@gms.com","password":"admin123"}' \
  -c cookies.txt

# Get grievances
curl -X GET http://localhost:3000/api/grievances \
  -b cookies.txt
```

## Need More Help?

- **MySQL Guide:** See `MYSQL_GUIDE.md`
- **Setup Guide:** See `SETUP.md`
- **Quick Start:** See `QUICKSTART.md`
- **API Testing:** See `API_TESTING.md`

## Summary

✅ Install MySQL (Homebrew, Installer, or MAMP)
✅ Update `.env` with MySQL password
✅ Run `npm run db:setup`
✅ Run `npm run db:seed`
✅ Run `npm run dev`
✅ Open http://localhost:3000
✅ Login with demo credentials

---

**You're all set!** 🎉

If you encounter any issues, check the troubleshooting section above or refer to the documentation files.
