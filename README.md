# 📚 Nalanda Library Management System

A complete backend system for library management built with Node.js, Express.js, and MongoDB.

## 🚀 Features

- **User Management**: Registration, login, role-based authentication
- **Book Management**: Add, update, delete, and list books with search & filtering
- **Borrowing System**: Borrow and return books with fine calculation
- **Reports & Analytics**: Library statistics, popular books, overdue reports
- **Notifications**: Overdue alerts and low stock notifications
- **Role-Based Access**: Admin and member roles with different permissions
- **Advanced Search**: Search by title, author, ISBN with filters
- **Pagination & Sorting**: Efficient data loading with pagination support
- **Fine Calculation**: Automatic fine calculation for overdue books
- **Database Aggregations**: Complex queries for analytics

## 🛠️ Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Create Environment File
Create a `.env` file in the root directory with the following content:
```
MONGO_URI=mongodb://localhost:27017/nalanda_library
JWT_SECRETE_TOKEN=your-super-secret-jwt-token-here-make-it-long-and-secure
PORT=6000
```

### 3. Start MongoDB
Make sure MongoDB is running on your system.

### 4. Start the Server
```bash
npm start
```

### 5. Create Admin User
```bash
node makeAdmin.js
```

## 📋 API Documentation

### Authentication Endpoints

#### Register User
```bash
POST /api/user/register
Content-Type: application/json

{
    "name": "John Doe",
    "email": "john@example.com",
    "password": "password123"
}
```

#### Login User
```bash
POST /api/user/login
Content-Type: application/json

{
    "email": "john@example.com",
    "password": "password123"
}
```

### Book Management Endpoints

#### List All Books (Public)
```bash
GET /api/book
```

#### Get Book by ID (Public)
```bash
GET /api/book/:id
```

#### Add Book (Admin Only)
```bash
POST /api/book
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

#### Update Book (Admin Only)
```bash
PUT /api/book/:id
Authorization: Bearer ADMIN_TOKEN
Content-Type: application/json

{
    "title": "Updated Title",
    "author": "Updated Author",
    "copies": 10
}
```

#### Delete Book (Admin Only)
```bash
DELETE /api/book/:id
Authorization: Bearer ADMIN_TOKEN
```

### Borrowing Endpoints

#### Borrow Book (Member Only)
```bash
POST /api/borrowing/borrow
Authorization: Bearer MEMBER_TOKEN
Content-Type: application/json

{
    "bookId": "BOOK_ID_HERE"
}
```

#### Return Book (Member Only)
```bash
POST /api/borrowing/return
Authorization: Bearer MEMBER_TOKEN
Content-Type: application/json

{
    "borrowingId": "BORROWING_ID_HERE"
}
```

#### Get Borrowing History (Member Only)
```bash
GET /api/borrowing/history
Authorization: Bearer MEMBER_TOKEN
```

#### Get All Borrowings (Admin Only)
```bash
GET /api/borrowing/all
Authorization: Bearer ADMIN_TOKEN
```

### Reports & Analytics Endpoints (Admin Only)

#### Library Statistics
```bash
GET /api/reports/stats
Authorization: Bearer ADMIN_TOKEN
```

#### Popular Books
```bash
GET /api/reports/popular-books?limit=10
Authorization: Bearer ADMIN_TOKEN
```

#### Overdue Books Report
```bash
GET /api/reports/overdue-books?page=1&limit=10
Authorization: Bearer ADMIN_TOKEN
```

#### User Activity Report
```bash
GET /api/reports/user-activity?days=30
Authorization: Bearer ADMIN_TOKEN
```

#### Genre Statistics
```bash
GET /api/reports/genre-stats
Authorization: Bearer ADMIN_TOKEN
```

### Notification Endpoints

#### Get Overdue Notifications (Member)
```bash
GET /api/notifications/overdue
Authorization: Bearer MEMBER_TOKEN
```

#### Get All Notifications (Admin)
```bash
GET /api/notifications/all?page=1&limit=10
Authorization: Bearer ADMIN_TOKEN
```

#### Get Low Stock Notifications (Admin)
```bash
GET /api/notifications/low-stock?threshold=2
Authorization: Bearer ADMIN_TOKEN
```

### Advanced Book Search
```bash
GET /api/book?search=harry&genre=fantasy&author=rowling&page=1&limit=10&sortBy=title&sortOrder=asc
```

## 🔐 Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

## 👥 User Roles

### Admin
- Can manage books (add, update, delete)
- Can view all borrowings and reports
- Can access analytics and statistics
- Can view all notifications
- Can manage low stock alerts

### Member
- Can borrow and return books
- Can view their borrowing history
- Can view their overdue notifications
- Cannot access admin endpoints

## 📊 Response Format

All API responses follow this format:
```json
{
    "success": true/false,
    "message": "Response message",
    "data": {
        // Response data
    }
}
```

## 🎯 Testing

### Default Admin Credentials
- **Email**: admin@nalanda.com
- **Password**: admin123

### Test Member User
Register a new user through the `/api/user/register` endpoint to get member access.

## 🚨 Error Handling

The system includes comprehensive error handling:
- **400**: Bad Request (validation errors)
- **401**: Unauthorized (authentication required)
- **403**: Forbidden (insufficient permissions)
- **404**: Not Found (resource not found)
- **500**: Internal Server Error

## 📁 Project Structure

```
├── config/
│   └── db.js                 # Database connection
├── Controller/
│   ├── userController.js     # User authentication logic
│   ├── bookController.js     # Book management logic
│   ├── borrowingController.js # Borrowing system logic
│   ├── reportController.js   # Reports & analytics logic
│   └── notificationController.js # Notification system logic
├── middleware/
│   └── auth.js              # Authentication middleware
├── models/
│   ├── User.js              # User schema
│   ├── Book.js              # Book schema
│   └── Borrowing.js         # Borrowing schema
├── routes/
│   ├── user.js              # User routes
│   ├── book.js              # Book routes
│   ├── borrowing.js         # Borrowing routes
│   ├── reports.js           # Reports & analytics routes
│   └── notifications.js     # Notification routes
├── index.js                 # Main server file
├── makeAdmin.js             # Admin user creation script
└── package.json
```

## 🔧 Development

### Running in Development Mode
```bash
npm run dev
```

### Environment Variables
- `MONGO_URI`: MongoDB connection string
- `JWT_SECRETE_TOKEN`: Secret key for JWT tokens
- `PORT`: Server port (default: 3000)

## 📝 Notes

- Books are automatically assigned a 14-day return period
- Fine calculation is $1 per day for overdue books
- Book availability is automatically managed when borrowing/returning
- All timestamps are automatically handled by Mongoose
- Pagination is available for listing endpoints

## 🎉 Success!

Your Nalanda Library Management System is now ready to use! 🚀
