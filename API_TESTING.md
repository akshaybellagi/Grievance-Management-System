# API Testing Guide

This guide provides examples for testing all API endpoints using curl, Postman, or any HTTP client.

## Base URL

```
http://localhost:3000
```

## Authentication Endpoints

### 1. Register User

**Endpoint:** `POST /api/auth/register`

**Request Body:**
```json
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "employeeId": "EMP999",
  "department": "IT",
  "role": "EMPLOYEE"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "employeeId": "EMP999",
    "department": "IT"
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": "uuid",
    "name": "Test User",
    "email": "test@example.com",
    "employeeId": "EMP999",
    "role": "EMPLOYEE",
    "department": "IT",
    "createdAt": "2026-05-06T..."
  }
}
```

### 2. Login

**Endpoint:** `POST /api/auth/login`

**Request Body:**
```json
{
  "email": "employee@gms.com",
  "password": "employee123"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "employee@gms.com",
    "password": "employee123"
  }' \
  -c cookies.txt
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "uuid",
      "name": "John Doe",
      "email": "employee@gms.com",
      "employeeId": "EMP001",
      "role": "EMPLOYEE",
      "department": "IT"
    },
    "token": "jwt-token-here"
  }
}
```

**Note:** The token is also set as an HTTP-only cookie.

### 3. Get Current User

**Endpoint:** `GET /api/auth/me`

**Headers:** Requires authentication cookie

**cURL:**
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "name": "John Doe",
    "email": "employee@gms.com",
    "employeeId": "EMP001",
    "role": "EMPLOYEE",
    "department": "IT",
    "createdAt": "2026-05-06T...",
    "updatedAt": "2026-05-06T..."
  }
}
```

### 4. Logout

**Endpoint:** `POST /api/auth/logout`

**cURL:**
```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "message": "Logged out successfully"
}
```

## Grievance Endpoints

### 5. Create Grievance

**Endpoint:** `POST /api/grievances`

**Headers:** Requires authentication

**Request Body:**
```json
{
  "department": "IT",
  "grievanceType": "IT_ISSUES",
  "subject": "Laptop not working",
  "description": "My laptop has been freezing constantly and I cannot complete my work. This has been happening for the past 3 days.",
  "priority": "HIGH",
  "isAnonymous": false,
  "attachment": "optional-file-url"
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/grievances \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "department": "IT",
    "grievanceType": "IT_ISSUES",
    "subject": "Laptop not working",
    "description": "My laptop has been freezing constantly and I cannot complete my work. This has been happening for the past 3 days.",
    "priority": "HIGH",
    "isAnonymous": false
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Grievance submitted successfully",
  "data": {
    "id": "uuid",
    "ticketId": "GMS-0005",
    "employeeId": "uuid",
    "department": "IT",
    "grievanceType": "IT_ISSUES",
    "subject": "Laptop not working",
    "description": "My laptop has been freezing...",
    "priority": "HIGH",
    "status": "NEW",
    "isAnonymous": false,
    "createdAt": "2026-05-06T...",
    "employee": {
      "id": "uuid",
      "name": "John Doe",
      "email": "employee@gms.com",
      "employeeId": "EMP001",
      "department": "IT"
    }
  }
}
```

### 6. Get All Grievances

**Endpoint:** `GET /api/grievances`

**Query Parameters:**
- `status` - Filter by status (NEW, IN_PROGRESS, RESOLVED, etc.)
- `department` - Filter by department
- `priority` - Filter by priority (LOW, MEDIUM, HIGH, URGENT)
- `search` - Search in ticket ID, subject, description
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10)

**cURL:**
```bash
# Get all grievances
curl -X GET http://localhost:3000/api/grievances \
  -b cookies.txt

# With filters
curl -X GET "http://localhost:3000/api/grievances?status=NEW&department=IT&page=1&limit=10" \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": {
    "grievances": [
      {
        "id": "uuid",
        "ticketId": "GMS-0001",
        "employeeId": "uuid",
        "department": "IT",
        "grievanceType": "IT_ISSUES",
        "subject": "Laptop Performance Issues",
        "description": "My laptop has been running very slowly...",
        "priority": "HIGH",
        "status": "IN_PROGRESS",
        "createdAt": "2026-05-06T...",
        "employee": {
          "id": "uuid",
          "name": "John Doe",
          "email": "employee@gms.com",
          "employeeId": "EMP001",
          "department": "IT"
        },
        "comments": []
      }
    ],
    "pagination": {
      "total": 4,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

### 7. Get Single Grievance

**Endpoint:** `GET /api/grievances/[id]`

**cURL:**
```bash
curl -X GET http://localhost:3000/api/grievances/[grievance-id] \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "ticketId": "GMS-0001",
    "employeeId": "uuid",
    "department": "IT",
    "grievanceType": "IT_ISSUES",
    "subject": "Laptop Performance Issues",
    "description": "My laptop has been running very slowly...",
    "priority": "HIGH",
    "status": "IN_PROGRESS",
    "adminResponse": null,
    "resolutionNotes": null,
    "createdAt": "2026-05-06T...",
    "employee": {
      "id": "uuid",
      "name": "John Doe",
      "email": "employee@gms.com",
      "employeeId": "EMP001",
      "department": "IT"
    },
    "comments": [
      {
        "id": "uuid",
        "message": "I have tried restarting...",
        "createdAt": "2026-05-06T...",
        "sender": {
          "id": "uuid",
          "name": "John Doe",
          "role": "EMPLOYEE"
        }
      }
    ],
    "statusHistory": [
      {
        "id": "uuid",
        "oldStatus": "NEW",
        "newStatus": "IN_PROGRESS",
        "changedBy": "admin-uuid",
        "notes": "Assigned to IT team",
        "createdAt": "2026-05-06T..."
      }
    ]
  }
}
```

### 8. Update Grievance (Admin Only)

**Endpoint:** `PUT /api/grievances/[id]`

**Headers:** Requires admin authentication

**Request Body:**
```json
{
  "status": "RESOLVED",
  "adminResponse": "We have replaced your laptop with a new one.",
  "resolutionNotes": "Laptop replaced. Issue resolved.",
  "assignedTo": "admin-uuid"
}
```

**cURL:**
```bash
curl -X PUT http://localhost:3000/api/grievances/[grievance-id] \
  -H "Content-Type: application/json" \
  -b admin-cookies.txt \
  -d '{
    "status": "RESOLVED",
    "adminResponse": "We have replaced your laptop with a new one.",
    "resolutionNotes": "Laptop replaced. Issue resolved."
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Grievance updated successfully",
  "data": {
    "id": "uuid",
    "ticketId": "GMS-0001",
    "status": "RESOLVED",
    "adminResponse": "We have replaced your laptop with a new one.",
    "resolutionNotes": "Laptop replaced. Issue resolved.",
    "resolvedAt": "2026-05-06T...",
    "updatedAt": "2026-05-06T..."
  }
}
```

### 9. Delete Grievance (Admin Only)

**Endpoint:** `DELETE /api/grievances/[id]`

**cURL:**
```bash
curl -X DELETE http://localhost:3000/api/grievances/[grievance-id] \
  -b admin-cookies.txt
```

**Response:**
```json
{
  "success": true,
  "message": "Grievance deleted successfully"
}
```

## Comment Endpoints

### 10. Add Comment

**Endpoint:** `POST /api/comments`

**Request Body:**
```json
{
  "grievanceId": "grievance-uuid",
  "message": "Thank you for looking into this issue.",
  "attachment": "optional-file-url",
  "isInternal": false
}
```

**cURL:**
```bash
curl -X POST http://localhost:3000/api/comments \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "grievanceId": "grievance-uuid",
    "message": "Thank you for looking into this issue.",
    "isInternal": false
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Comment added successfully",
  "data": {
    "id": "uuid",
    "grievanceId": "grievance-uuid",
    "senderId": "user-uuid",
    "message": "Thank you for looking into this issue.",
    "isInternal": false,
    "createdAt": "2026-05-06T...",
    "sender": {
      "id": "uuid",
      "name": "John Doe",
      "role": "EMPLOYEE"
    }
  }
}
```

## Notification Endpoints

### 11. Get Notifications

**Endpoint:** `GET /api/notifications`

**Query Parameters:**
- `limit` - Number of notifications (default: 20)
- `unreadOnly` - true/false (default: false)

**cURL:**
```bash
# Get all notifications
curl -X GET http://localhost:3000/api/notifications \
  -b cookies.txt

# Get unread only
curl -X GET "http://localhost:3000/api/notifications?unreadOnly=true" \
  -b cookies.txt
```

**Response:**
```json
{
  "success": true,
  "data": {
    "notifications": [
      {
        "id": "uuid",
        "userId": "user-uuid",
        "title": "Grievance Status Updated",
        "message": "Your grievance (GMS-0001) status has been updated to IN_PROGRESS",
        "type": "STATUS_UPDATE",
        "isRead": false,
        "link": "/employee/grievances/uuid",
        "createdAt": "2026-05-06T..."
      }
    ],
    "unreadCount": 3
  }
}
```

### 12. Mark Notification as Read

**Endpoint:** `PUT /api/notifications/read`

**Request Body:**
```json
{
  "notificationId": "notification-uuid"
}
```

**Or mark all as read:**
```json
{
  "markAllRead": true
}
```

**cURL:**
```bash
# Mark single notification
curl -X PUT http://localhost:3000/api/notifications/read \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "notificationId": "notification-uuid"
  }'

# Mark all as read
curl -X PUT http://localhost:3000/api/notifications/read \
  -H "Content-Type: application/json" \
  -b cookies.txt \
  -d '{
    "markAllRead": true
  }'
```

**Response:**
```json
{
  "success": true,
  "message": "Notification marked as read"
}
```

## Dashboard Endpoints

### 13. Get Dashboard Statistics

**Endpoint:** `GET /api/dashboard/stats`

**cURL:**
```bash
curl -X GET http://localhost:3000/api/dashboard/stats \
  -b cookies.txt
```

**Response (Employee):**
```json
{
  "success": true,
  "data": {
    "totalGrievances": 4,
    "pendingGrievances": 2,
    "resolvedGrievances": 2,
    "rejectedGrievances": 0,
    "newGrievances": 1,
    "inProgressGrievances": 1,
    "recentActivity": [...]
  }
}
```

**Response (Admin):**
```json
{
  "success": true,
  "data": {
    "totalGrievances": 15,
    "pendingGrievances": 8,
    "resolvedGrievances": 6,
    "rejectedGrievances": 1,
    "newGrievances": 5,
    "inProgressGrievances": 3,
    "activeEmployees": 12,
    "departmentWise": [
      { "department": "IT", "count": 6 },
      { "department": "HR", "count": 4 },
      { "department": "Finance", "count": 5 }
    ],
    "statusWise": [
      { "status": "NEW", "count": 5 },
      { "status": "IN_PROGRESS", "count": 3 },
      { "status": "RESOLVED", "count": 6 },
      { "status": "REJECTED", "count": 1 }
    ],
    "recentActivity": [...]
  }
}
```

## Error Responses

All endpoints return consistent error responses:

### 400 Bad Request
```json
{
  "success": false,
  "error": "Validation error message"
}
```

### 401 Unauthorized
```json
{
  "success": false,
  "error": "Unauthorized - No token provided"
}
```

### 403 Forbidden
```json
{
  "success": false,
  "error": "Forbidden - Admin access required"
}
```

### 404 Not Found
```json
{
  "success": false,
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "success": false,
  "error": "Internal server error"
}
```

## Testing with Postman

1. **Import Collection:**
   - Create a new collection in Postman
   - Add all endpoints from this guide

2. **Set Environment Variables:**
   - `base_url`: http://localhost:3000
   - `token`: (will be set automatically after login)

3. **Authentication Flow:**
   - Login using the login endpoint
   - Token will be stored in cookies automatically
   - Use the token for subsequent requests

4. **Test Sequence:**
   1. Register a new user
   2. Login with credentials
   3. Create a grievance
   4. Get all grievances
   5. Add a comment
   6. Get notifications
   7. Mark notification as read

## Testing Tips

1. **Save Cookies:** When testing with curl, use `-c cookies.txt` to save cookies and `-b cookies.txt` to send them.

2. **Admin Testing:** Login as admin first to test admin-only endpoints.

3. **Validation:** Try sending invalid data to test validation.

4. **Pagination:** Test with different page and limit values.

5. **Filters:** Test various filter combinations.

---

Happy Testing! 🧪
