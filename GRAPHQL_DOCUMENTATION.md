# 🚀 GraphQL API Documentation - Nalanda Library Management System

## 🔗 GraphQL Endpoint
```
http://localhost:6000/graphql
```

## 🔐 Authentication
GraphQL uses the same JWT authentication as REST API. Include the token in the Authorization header:
```
Authorization: Bearer YOUR_JWT_TOKEN
```

---

## 🎯 **GraphQL vs REST API Comparison**

### **REST API (Multiple Endpoints):**
```javascript
// Multiple HTTP requests needed
GET /api/book/123
GET /api/book/123/author
GET /api/book/123/reviews
GET /api/user/456
```

### **GraphQL (Single Endpoint):**
```javascript
// Single request with flexible data selection
POST /graphql
{
  book(id: "123") {
    title
    author
    reviews {
      rating
      comment
    }
  }
  user(id: "456") {
    name
    email
  }
}
```

---

## 📚 **GraphQL Queries Examples**

### **1. User Authentication**

#### **Register User**
```graphql
mutation RegisterUser {
  registerUser(input: {
    name: "John Doe"
    email: "john@example.com"
    password: "password123"
  }) {
    success
    message
    data {
      id
      name
      email
      role
      token
    }
  }
}
```

#### **Login User**
```graphql
mutation LoginUser {
  loginUser(input: {
    email: "john@example.com"
    password: "password123"
  }) {
    success
    message
    data {
      id
      name
      email
      role
      token
    }
  }
}
```

#### **Get Current User**
```graphql
query GetCurrentUser {
  me {
    id
    name
    email
    role
    createdAt
  }
}
```

### **2. Book Management**

#### **Get All Books with Search & Pagination**
```graphql
query GetBooks {
  books(
    search: "harry"
    genre: "fantasy"
    page: 1
    limit: 10
    sortBy: "title"
    sortOrder: "asc"
  ) {
    books {
      id
      title
      author
      isbn
      genre
      copies
      availableCopies
      description
    }
    pagination {
      currentPage
      totalPages
      totalItems
      itemsPerPage
    }
  }
}
```

#### **Get Single Book**
```graphql
query GetBook {
  book(id: "book_id_here") {
    id
    title
    author
    isbn
    genre
    copies
    availableCopies
    description
  }
}
```

#### **Add Book (Admin Only)**
```graphql
mutation AddBook {
  addBook(input: {
    title: "Harry Potter and the Philosopher's Stone"
    author: "J.K. Rowling"
    isbn: "9780747532699"
    publicationDate: "1997-06-26"
    genre: "Fantasy"
    copies: 5
    description: "The first book in the Harry Potter series"
  }) {
    id
    title
    author
    isbn
    copies
    availableCopies
  }
}
```

#### **Update Book (Admin Only)**
```graphql
mutation UpdateBook {
  updateBook(
    id: "book_id_here"
    input: {
      title: "Updated Title"
      copies: 10
    }
  ) {
    id
    title
    copies
    availableCopies
  }
}
```

#### **Delete Book (Admin Only)**
```graphql
mutation DeleteBook {
  deleteBook(id: "book_id_here") {
    id
    title
  }
}
```

### **3. Borrowing System**

#### **Get My Borrowings**
```graphql
query MyBorrowings {
  myBorrowings(
    status: borrowed
    page: 1
    limit: 10
  ) {
    borrowings {
      id
      book {
        title
        author
      }
      borrowDate
      returnDate
      status
      fine
    }
    pagination {
      currentPage
      totalPages
      totalItems
    }
  }
}
```

#### **Get All Borrowings (Admin Only)**
```graphql
query AllBorrowings {
  allBorrowings(
    status: borrowed
    page: 1
    limit: 10
  ) {
    borrowings {
      id
      user {
        name
        email
      }
      book {
        title
        author
      }
      borrowDate
      returnDate
      status
    }
    pagination {
      currentPage
      totalPages
      totalItems
    }
  }
}
```

#### **Borrow Book**
```graphql
mutation BorrowBook {
  borrowBook(bookId: "book_id_here") {
    success
    message
    data {
      borrowing {
        id
        book {
          title
          author
        }
        borrowDate
        returnDate
        status
      }
      returnDate
      fine
    }
  }
}
```

#### **Return Book**
```graphql
mutation ReturnBook {
  returnBook(borrowingId: "borrowing_id_here") {
    success
    message
    data {
      borrowing {
        id
        status
        actualReturnDate
        fine
      }
      fine
    }
  }
}
```

### **4. Reports & Analytics (Admin Only)**

#### **Library Statistics**
```graphql
query LibraryStats {
  libraryStats {
    totalBooks
    totalUsers
    totalBorrowings
    activeBorrowings
    overdueBorrowings
    totalFines
  }
}
```

#### **Popular Books**
```graphql
query PopularBooks {
  popularBooks(limit: 10) {
    book {
      title
      author
      genre
    }
    borrowCount
  }
}
```

#### **Overdue Books**
```graphql
query OverdueBooks {
  overdueBooks(page: 1, limit: 10) {
    borrowings {
      id
      book {
        title
        author
      }
      user {
        name
        email
      }
      returnDate
      fine
    }
    pagination {
      currentPage
      totalPages
      totalItems
    }
  }
}
```

#### **User Activity Report**
```graphql
query UserActivity {
  userActivity(days: 30) {
    user {
      name
      email
    }
    borrowCount
    returnCount
    activeBorrows
  }
}
```

#### **Genre Statistics**
```graphql
query GenreStats {
  genreStats {
    genre
    totalBooks
    totalCopies
    availableCopies
    borrowedCopies
  }
}
```

### **5. Notifications**

#### **My Notifications (Member)**
```graphql
query MyNotifications {
  myNotifications {
    notifications {
      id
      type
      message
      fine
      book {
        title
        author
      }
      returnDate
      daysOverdue
    }
    totalOverdue
    totalFine
  }
}
```

#### **All Notifications (Admin)**
```graphql
query AllNotifications {
  allNotifications(page: 1, limit: 10) {
    id
    type
    message
    user {
      name
      email
    }
    book {
      title
      author
    }
    returnDate
    daysOverdue
    fine
  }
}
```

#### **Low Stock Notifications (Admin)**
```graphql
query LowStockNotifications {
  lowStockNotifications(threshold: 2) {
    id
    type
    message
    book {
      title
      author
      availableCopies
      copies
    }
  }
}
```

---

## 🧪 **Testing GraphQL Queries**

### **Using GraphQL Playground**
1. Start your server: `npm start`
2. Open browser: `http://localhost:6000/graphql`
3. Use the interactive GraphQL Playground

### **Using cURL**
```bash
# Login and get token
curl -X POST http://localhost:6000/graphql \
  -H "Content-Type: application/json" \
  -d '{
    "query": "mutation { loginUser(input: { email: \"admin@nalanda.com\", password: \"admin123\" }) { success data { token } } }"
  }'

# Use token for authenticated queries
curl -X POST http://localhost:6000/graphql \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "query": "query { me { name email role } }"
  }'
```

### **Using JavaScript/Fetch**
```javascript
const query = `
  query GetBooks {
    books(search: "harry", limit: 5) {
      books {
        title
        author
        genre
      }
    }
  }
`;

fetch('http://localhost:6000/graphql', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': 'Bearer YOUR_TOKEN'
  },
  body: JSON.stringify({ query })
})
.then(res => res.json())
.then(data => console.log(data));
```

---

## 📋 **Complete API Reference**

### **Queries (Read Operations)**

| Query | Description | Auth Required | Role Required |
|-------|-------------|---------------|---------------|
| `me` | Get current user profile | ✅ | Any |
| `user(id: ID!)` | Get user by ID | ✅ | Admin |
| `users` | List all users | ✅ | Admin |
| `book(id: ID!)` | Get book by ID | ❌ | None |
| `books` | List books with filters | ❌ | None |
| `borrowing(id: ID!)` | Get borrowing by ID | ✅ | Owner/Admin |
| `myBorrowings` | Get user's borrowings | ✅ | Member |
| `allBorrowings` | Get all borrowings | ✅ | Admin |
| `libraryStats` | Library statistics | ✅ | Admin |
| `popularBooks` | Most borrowed books | ✅ | Admin |
| `overdueBooks` | Overdue books list | ✅ | Admin |
| `userActivity` | User activity report | ✅ | Admin |
| `genreStats` | Genre statistics | ✅ | Admin |
| `myNotifications` | User notifications | ✅ | Member |
| `allNotifications` | All notifications | ✅ | Admin |
| `lowStockNotifications` | Low stock alerts | ✅ | Admin |

### **Mutations (Write Operations)**

| Mutation | Description | Auth Required | Role Required |
|----------|-------------|---------------|---------------|
| `registerUser` | Register new user | ❌ | None |
| `loginUser` | User login | ❌ | None |
| `addBook` | Add new book | ✅ | Admin |
| `updateBook` | Update book | ✅ | Admin |
| `deleteBook` | Delete book | ✅ | Admin |
| `borrowBook` | Borrow a book | ✅ | Member |
| `returnBook` | Return a book | ✅ | Member |
| `markNotificationAsRead` | Mark notification read | ✅ | Admin |

---

## 🎯 **GraphQL Advantages**

### **1. Single Endpoint**
- All data available through one endpoint
- No need to manage multiple API endpoints

### **2. Flexible Data Fetching**
- Request only the data you need
- Avoid over-fetching and under-fetching

### **3. Strong Typing**
- Schema defines exactly what data is available
- Better developer experience with IDE support

### **4. Real-time Updates**
- Can be extended with subscriptions for real-time data

### **5. Introspection**
- Self-documenting API
- Interactive playground for testing

---

## 📊 **Performance Comparison**

### **REST API (Multiple Requests):**
```javascript
// 3 separate HTTP requests
const book = await fetch('/api/book/123');
const author = await fetch('/api/book/123/author');
const reviews = await fetch('/api/book/123/reviews');
```

### **GraphQL (Single Request):**
```javascript
// 1 HTTP request with all needed data
const data = await fetch('/graphql', {
  method: 'POST',
  body: JSON.stringify({
    query: `
      query {
        book(id: "123") {
          title
          author
          reviews { rating comment }
        }
      }
    `
  })
});
```

---

## 🔧 **Error Handling**

GraphQL provides structured error responses:

```json
{
  "data": null,
  "errors": [
    {
      "message": "Authentication required. Please login.",
      "code": "UNAUTHENTICATED",
      "path": ["me"]
    }
  ]
}
```

### **Common Error Codes:**
- `UNAUTHENTICATED`: Authentication required
- `FORBIDDEN`: Admin access required
- `NOT_FOUND`: Resource not found
- `INTERNAL_SERVER_ERROR`: Server error

---

## 🚀 **Complete Feature Set**

✅ **User Management**
- Registration and login
- Role-based authentication
- User profile queries

✅ **Book Management**
- CRUD operations
- Search and filtering
- Pagination and sorting
- Related data fetching

✅ **Borrowing System**
- Borrow and return books
- Borrowing history
- Fine calculation
- Status tracking

✅ **Reports & Analytics**
- Library statistics
- Popular books analysis
- User activity reports
- Genre statistics

✅ **Notifications**
- Overdue notifications
- Low stock alerts
- System notifications

✅ **Advanced Features**
- Flexible data selection
- Relationship queries
- Aggregation queries
- Real-time capabilities (extensible)

---

## 🎉 **Benefits of GraphQL Implementation**

1. **Reduced Network Requests**: Get all needed data in one request
2. **Better Performance**: No over-fetching or under-fetching
3. **Type Safety**: Strong typing with schema validation
4. **Developer Experience**: Interactive playground and introspection
5. **Flexibility**: Frontend can request exactly what it needs
6. **Future-Proof**: Easy to add new fields without breaking changes

**Your library management system now supports both REST and GraphQL APIs!** 🎯

**Choose the API that best fits your use case:**
- **REST**: Simple, familiar, good for basic CRUD operations
- **GraphQL**: Flexible, efficient, perfect for complex data requirements
