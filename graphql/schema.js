const { gql } = require('graphql-tag');

const typeDefs = gql`
  # User type
  type User {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
    createdAt: String!
    updatedAt: String!
    borrowings: [Borrowing!]
  }

  # Book type
  type Book {
    id: ID!
    title: String!
    author: String!
    isbn: String!
    publicationDate: String!
    genre: String!
    copies: Int!
    availableCopies: Int!
    description: String
    isActive: Boolean!
    createdAt: String!
    updatedAt: String!
    borrowings: [Borrowing!]
  }

  # Borrowing type
  type Borrowing {
    id: ID!
    user: User!
    book: Book!
    borrowDate: String!
    returnDate: String!
    actualReturnDate: String
    status: BorrowingStatus!
    fine: Float!
    createdAt: String!
    updatedAt: String!
  }

  # Enums
  enum UserRole {
    admin
    member
  }

  enum BorrowingStatus {
    borrowed
    returned
    overdue
  }

  # Input types
  input UserInput {
    name: String!
    email: String!
    password: String!
  }

  input LoginInput {
    email: String!
    password: String!
  }

  input BookInput {
    title: String!
    author: String!
    isbn: String!
    publicationDate: String!
    genre: String!
    copies: Int!
    description: String
  }

  input BookUpdateInput {
    title: String
    author: String
    isbn: String
    publicationDate: String
    genre: String
    copies: Int
    availableCopies: Int
    description: String
    isActive: Boolean
  }

  # Pagination types
  type PaginationInfo {
    currentPage: Int!
    totalPages: Int!
    totalItems: Int!
    itemsPerPage: Int!
  }

  type BooksResponse {
    books: [Book!]!
    pagination: PaginationInfo!
  }

  type BorrowingsResponse {
    borrowings: [Borrowing!]!
    pagination: PaginationInfo!
  }

  # Statistics types
  type LibraryStats {
    totalBooks: Int!
    totalUsers: Int!
    totalBorrowings: Int!
    activeBorrowings: Int!
    overdueBorrowings: Int!
    totalFines: String!
  }

  type PopularBook {
    book: Book!
    borrowCount: Int!
  }

  type GenreStat {
    genre: String!
    totalBooks: Int!
    totalCopies: Int!
    availableCopies: Int!
    borrowedCopies: Int!
  }

  type UserActivity {
    user: User!
    borrowCount: Int!
    returnCount: Int!
    activeBorrows: Int!
  }

  # Notification types
  type Notification {
    id: ID!
    type: String!
    message: String!
    fine: Float
    book: Book
    user: User
    returnDate: String
    daysOverdue: Int
  }

  type NotificationsResponse {
    notifications: [Notification!]!
    totalOverdue: Int!
    totalFine: Float!
  }

  # Query type
  type Query {
    # User queries
    me: User
    user(id: ID!): User
    users(page: Int = 1, limit: Int = 10): [User!]!

    # Book queries
    book(id: ID!): Book
    books(
      search: String
      genre: String
      author: String
      page: Int = 1
      limit: Int = 10
      sortBy: String = "title"
      sortOrder: String = "asc"
    ): BooksResponse!

    # Borrowing queries
    borrowing(id: ID!): Borrowing
    myBorrowings(
      status: BorrowingStatus
      page: Int = 1
      limit: Int = 10
    ): BorrowingsResponse!
    allBorrowings(
      status: BorrowingStatus
      page: Int = 1
      limit: Int = 10
    ): BorrowingsResponse!

    # Statistics queries (Admin only)
    libraryStats: LibraryStats!
    popularBooks(limit: Int = 10): [PopularBook!]!
    overdueBooks(page: Int = 1, limit: Int = 10): BorrowingsResponse!
    userActivity(days: Int = 30): [UserActivity!]!
    genreStats: [GenreStat!]!

    # Notification queries
    myNotifications: NotificationsResponse!
    allNotifications(page: Int = 1, limit: Int = 10): [Notification!]!
    lowStockNotifications(threshold: Int = 2): [Notification!]!
  }

  # Mutation type
  type Mutation {
    # User mutations
    registerUser(input: UserInput!): AuthResponse!
    loginUser(input: LoginInput!): AuthResponse!

    # Book mutations (Admin only)
    addBook(input: BookInput!): Book!
    updateBook(id: ID!, input: BookUpdateInput!): Book!
    deleteBook(id: ID!): Book!

    # Borrowing mutations
    borrowBook(bookId: ID!): BorrowingResponse!
    returnBook(borrowingId: ID!): BorrowingResponse!

    # Notification mutations
    markNotificationAsRead(notificationId: ID!): Boolean!
  }

  # Response types
  type AuthResponse {
    success: Boolean!
    message: String!
    data: AuthData
  }

  type AuthData {
    id: ID!
    name: String!
    email: String!
    role: UserRole!
    token: String!
  }

  type BorrowingResponse {
    success: Boolean!
    message: String!
    data: BorrowingData
  }

  type BorrowingData {
    borrowing: Borrowing!
    returnDate: String
    fine: Float!
  }
`;

module.exports = typeDefs;
