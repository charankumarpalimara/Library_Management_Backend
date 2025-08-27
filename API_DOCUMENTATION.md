# 📚 Nalanda Library Management System - API Documentation

## 🔗 Base URL
```
http://localhost:6000/api
```

## 🔐 Authentication
All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 👤 User Management

### Register User
```http
POST /user/register
Content-Type: application/json

{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
}
```

**Response:**
```json
{
    "success": true,
    "message": "User registered successfully",
    "data": {
        "id": "user_id",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "member",
        "token": "jwt_token_here"
    }
}
```

### Login User
```http
POST /user/login
Content-Type: application/json

{
    "email": "john@example.com",
    "password": "password123"
}
```

**Response:**
```json
{
    "success": true,
    "message": "Login successful",
    "data": {
        "id": "user_id",
        "name": "John Doe",
        "email": "john@example.com",
        "role": "member",
        "token": "jwt_token_here"
    }
}
```

---

## 📖 Book Management

### List Books (Public)
```http
GET /book?search=harry&genre=fantasy&author=rowling&page=1&limit=10&sortBy=title&sortOrder=asc
```

**Query Parameters:**
- `search`: Search in title, author, or ISBN
- `genre`: Filter by genre
- `author`: Filter by author
- `page`: Page number (default: 1)
- `limit`: Items per page (default: 10)
- `sortBy`: Sort field (title, author, publicationDate)
- `sortOrder`: asc or desc

**Response:**
```json
{
    "success": true,
    "message": "Books fetched successfully",
    "data": {
        "books": [...],
        "pagination": {
            "currentPage": 1,
            "totalPages": 5,
            "totalBooks": 47,
            "booksPerPage": 10
        },
        "filters": {
            "search": "harry",
            "genre": "fantasy",
            "author": "rowling"
        }
    }
}
```

### Get Book by ID (Public)
```http
GET /book/:id
```

### Add Book (Admin Only)
```http
POST /book
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json

{
    "title": "Harry Potter and the Philosopher's Stone",
    "author": "J.K. Rowling",
    "isbn": "9780747532699",
    "publicationDate": "1997-06-26",
    "genre": "Fantasy",
    "copies": 5,
    "description": "The first book in the Harry Potter series"
}
```

### Update Book (Admin Only)
```http
PUT /book/:id
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json

{
    "title": "Updated Title",
    "copies": 10
}
```

### Delete Book (Admin Only)
```http
DELETE /book/:id
Authorization: Bearer ADMIN_TOKEN
```

---

## 📚 Borrowing System

### Borrow Book (Member Only)
```http
POST /borrowing/borrow
Authorization: Bearer MEMBER_TOKEN
Content-Type: application/json

{
    "bookId": "book_id_here"
}
```

**Response:**
```json
{
    "success": true,
    "message": "Book borrowed successfully",
    "data": {
        "borrowing": {
            "_id": "borrowing_id",
            "user": "user_id",
            "book": {
                "title": "Book Title",
                "author": "Author Name"
            },
            "borrowDate": "2024-01-15T10:30:00Z",
            "returnDate": "2024-01-29T10:30:00Z",
            "status": "borrowed"
        },
        "returnDate": "2024-01-29T10:30:00Z",
        "fine": 0
    }
}
```

### Return Book (Member Only)
```http
POST /borrowing/return
Authorization: Bearer MEMBER_TOKEN
Content-Type: application/json

{
    "borrowingId": "borrowing_id_here"
}
```

**Response:**
```json
{
    "success": true,
    "message": "Book returned successfully",
    "data": {
        "borrowing": {
            "status": "returned",
            "actualReturnDate": "2024-01-20T10:30:00Z",
            "fine": 0
        },
        "fine": 0
    }
}
```

### Get Borrowing History (Member Only)
```http
GET /borrowing/history?status=borrowed&page=1&limit=10
Authorization: Bearer MEMBER_TOKEN
```

### Get All Borrowings (Admin Only)
```http
GET /borrowing/all?status=borrowed&page=1&limit=10
Authorization: Bearer ADMIN_TOKEN
```

---

## 📊 Reports & Analytics (Admin Only)

### Library Statistics
```http
GET /reports/stats
Authorization: Bearer ADMIN_TOKEN
```

**Response:**
```json
{
    "success": true,
    "message": "Library statistics fetched successfully",
    "data": {
        "totalBooks": 150,
        "totalUsers": 45,
        "totalBorrowings": 320,
        "activeBorrowings": 25,
        "overdueBorrowings": 3,
        "totalFines": "15.00"
    }
}
```

### Popular Books
```http
GET /reports/popular-books?limit=10
Authorization: Bearer ADMIN_TOKEN
```

### Overdue Books Report
```http
GET /reports/overdue-books?page=1&limit=10
Authorization: Bearer ADMIN_TOKEN
```

### User Activity Report
```http
GET /reports/user-activity?days=30
Authorization: Bearer ADMIN_TOKEN
```

### Genre Statistics
```http
GET /reports/genre-stats
Authorization: Bearer ADMIN_TOKEN
```

---

## 🔔 Notifications

### Get Overdue Notifications (Member)
```http
GET /notifications/overdue
Authorization: Bearer MEMBER_TOKEN
```

**Response:**
```json
{
    "success": true,
    "message": "Overdue notifications fetched successfully",
    "data": {
        "notifications": [
            {
                "id": "notification_id",
                "type": "overdue",
                "message": "Your book \"Book Title\" is overdue by 5 days",
                "fine": 5,
                "book": {...},
                "returnDate": "2024-01-15T10:30:00Z",
                "daysOverdue": 5
            }
        ],
        "totalOverdue": 1,
        "totalFine": 5
    }
}
```

### Get All Notifications (Admin)
```http
GET /notifications/all?page=1&limit=10
Authorization: Bearer ADMIN_TOKEN
```

### Get Low Stock Notifications (Admin)
```http
GET /notifications/low-stock?threshold=2
Authorization: Bearer ADMIN_TOKEN
```

### Mark Notification as Read (Admin)
```http
PUT /notifications/:notificationId/read
Authorization: Bearer ADMIN_TOKEN
```

---

## 🚨 Error Responses

### 400 Bad Request
```json
{
    "success": false,
    "message": "Validation error message"
}
```

### 401 Unauthorized
```json
{
    "success": false,
    "message": "Access token required"
}
```

### 403 Forbidden
```json
{
    "success": false,
    "message": "Access denied. Insufficient permissions."
}
```

### 404 Not Found
```json
{
    "success": false,
    "message": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
    "success": false,
    "message": "Internal server error"
}
```

---

## 🧪 Testing Examples

### 1. Register and Login
```bash
# Register
curl -X POST http://localhost:6000/api/user/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'

# Login
curl -X POST http://localhost:6000/api/user/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
```

### 2. Add Book (Admin)
```bash
curl -X POST http://localhost:6000/api/book \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ADMIN_TOKEN" \
  -d '{"title":"Test Book","author":"Test Author","isbn":"1234567890","publicationDate":"2024-01-01","genre":"Fiction","copies":5}'
```

### 3. Search Books
```bash
curl -X GET "http://localhost:6000/api/book?search=harry&genre=fantasy&page=1&limit=5"
```

### 4. Borrow Book
```bash
curl -X POST http://localhost:6000/api/borrowing/borrow \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer MEMBER_TOKEN" \
  -d '{"bookId":"BOOK_ID_HERE"}'
```

---

## 📝 Notes

- **JWT Token Expiry**: 1 hour
- **Book Return Period**: 14 days
- **Fine Rate**: $1 per day for overdue books
- **Pagination**: Available on all listing endpoints
- **Search**: Case-insensitive search in title, author, and ISBN
- **Sorting**: Available on book listing by title, author, and publication date
- **Role-based Access**: Admin and member roles with different permissions

---

## 🎯 Complete Feature Set

✅ **User Management**
- Registration and login
- Role-based authentication (admin/member)
- JWT token-based sessions

✅ **Book Management**
- CRUD operations for books
- Search and filtering
- Pagination and sorting
- ISBN validation and uniqueness

✅ **Borrowing System**
- Borrow and return books
- Automatic return date calculation
- Fine calculation for overdue books
- Borrowing history with pagination

✅ **Reports & Analytics**
- Library statistics dashboard
- Popular books analysis
- Overdue books report
- User activity tracking
- Genre statistics

✅ **Notifications**
- Overdue book notifications
- Low stock alerts
- System-wide notification management

✅ **Advanced Features**
- Search and filtering
- Pagination
- Sorting
- Error handling
- Input validation
- Database relationships
- Aggregation queries

Your Nalanda Library Management System is now complete with all modern features! 🚀
