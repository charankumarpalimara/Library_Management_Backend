const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Book = require('../models/Book');
const Borrowing = require('../models/Borrowing');

// Helper function to get user from context
const getUserFromContext = (context) => {
    if (!context.user) {
        throw new Error('Authentication required');
    }
    return context.user;
};

// Helper function to check admin role
const checkAdminRole = (context) => {
    const user = getUserFromContext(context);
    if (user.role !== 'admin') {
        throw new Error('Admin access required');
    }
    return user;
};

const resolvers = {
    Query: {
        // User queries
        me: (_, __, context) => {
            return getUserFromContext(context);
        },

        user: async (_, { id }) => {
            const user = await User.findById(id);
            if (!user) {
                throw new Error('User not found');
            }
            return user;
        },

        users: async (_, { page = 1, limit = 10 }, context) => {
            checkAdminRole(context);
            const skip = (page - 1) * limit;
            return await User.find().skip(skip).limit(limit);
        },

        // Book queries
        book: async (_, { id }) => {
            const book = await Book.findById(id);
            if (!book) {
                throw new Error('Book not found');
            }
            return book;
        },

        books: async (_, { search, genre, author, page = 1, limit = 10, sortBy = 'title', sortOrder = 'asc' }) => {
            const query = {};
            
            if (search) {
                query.$or = [
                    { title: { $regex: search, $options: 'i' } },
                    { author: { $regex: search, $options: 'i' } },
                    { isbn: { $regex: search, $options: 'i' } }
                ];
            }
            
            if (genre) {
                query.genre = { $regex: genre, $options: 'i' };
            }
            
            if (author) {
                query.author = { $regex: author, $options: 'i' };
            }

            const sort = {};
            sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

            const skip = (page - 1) * limit;
            const books = await Book.find(query).sort(sort).skip(skip).limit(limit);
            const totalBooks = await Book.countDocuments(query);

            return {
                books,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalBooks / limit),
                    totalItems: totalBooks,
                    itemsPerPage: limit
                }
            };
        },

        // Borrowing queries
        borrowing: async (_, { id }, context) => {
            const user = getUserFromContext(context);
            const borrowing = await Borrowing.findById(id).populate(['book', 'user']);
            
            if (!borrowing) {
                throw new Error('Borrowing not found');
            }

            // Check if user can access this borrowing
            if (user.role !== 'admin' && borrowing.user._id.toString() !== user._id.toString()) {
                throw new Error('Access denied');
            }

            return borrowing;
        },

        myBorrowings: async (_, { status, page = 1, limit = 10 }, context) => {
            const user = getUserFromContext(context);
            const query = { user: user._id };
            
            if (status) {
                query.status = status;
            }

            const skip = (page - 1) * limit;
            const borrowings = await Borrowing.find(query)
                .populate(['book', 'user'])
                .sort({ borrowDate: -1 })
                .skip(skip)
                .limit(limit);

            const totalBorrowings = await Borrowing.countDocuments(query);

            return {
                borrowings,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalBorrowings / limit),
                    totalItems: totalBorrowings,
                    itemsPerPage: limit
                }
            };
        },

        allBorrowings: async (_, { status, page = 1, limit = 10 }, context) => {
            checkAdminRole(context);
            const query = {};
            
            if (status) {
                query.status = status;
            }

            const skip = (page - 1) * limit;
            const borrowings = await Borrowing.find(query)
                .populate(['book', 'user'])
                .sort({ borrowDate: -1 })
                .skip(skip)
                .limit(limit);

            const totalBorrowings = await Borrowing.countDocuments(query);

            return {
                borrowings,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalBorrowings / limit),
                    totalItems: totalBorrowings,
                    itemsPerPage: limit
                }
            };
        },

        // Statistics queries (Admin only)
        libraryStats: async (_, __, context) => {
            checkAdminRole(context);
            
            const totalBooks = await Book.countDocuments();
            const totalUsers = await User.countDocuments();
            const totalBorrowings = await Borrowing.countDocuments();
            const activeBorrowings = await Borrowing.countDocuments({ status: 'borrowed' });
            const overdueBorrowings = await Borrowing.countDocuments({ 
                status: 'borrowed',
                returnDate: { $lt: new Date() }
            });

            const overdueBorrowingsList = await Borrowing.find({ 
                status: 'borrowed',
                returnDate: { $lt: new Date() }
            });
            
            const totalFines = overdueBorrowingsList.reduce((sum, borrowing) => {
                return sum + borrowing.calculateFine();
            }, 0);

            return {
                totalBooks,
                totalUsers,
                totalBorrowings,
                activeBorrowings,
                overdueBorrowings,
                totalFines: totalFines.toFixed(2)
            };
        },

        popularBooks: async (_, { limit = 10 }, context) => {
            checkAdminRole(context);

            const popularBooks = await Borrowing.aggregate([
                {
                    $group: {
                        _id: '$book',
                        borrowCount: { $sum: 1 }
                    }
                },
                {
                    $sort: { borrowCount: -1 }
                },
                {
                    $limit: limit
                },
                {
                    $lookup: {
                        from: 'books',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'bookDetails'
                    }
                },
                {
                    $unwind: '$bookDetails'
                },
                {
                    $project: {
                        book: '$bookDetails',
                        borrowCount: 1
                    }
                }
            ]);

            return popularBooks;
        },

        overdueBooks: async (_, { page = 1, limit = 10 }, context) => {
            checkAdminRole(context);

            const skip = (page - 1) * limit;
            const borrowings = await Borrowing.find({
                status: 'borrowed',
                returnDate: { $lt: new Date() }
            })
            .populate(['book', 'user'])
            .sort({ returnDate: 1 })
            .skip(skip)
            .limit(limit);

            const totalOverdue = await Borrowing.countDocuments({
                status: 'borrowed',
                returnDate: { $lt: new Date() }
            });

            return {
                borrowings,
                pagination: {
                    currentPage: page,
                    totalPages: Math.ceil(totalOverdue / limit),
                    totalItems: totalOverdue,
                    itemsPerPage: limit
                }
            };
        },

        userActivity: async (_, { days = 30 }, context) => {
            checkAdminRole(context);
            
            const startDate = new Date();
            startDate.setDate(startDate.getDate() - days);

            const userActivity = await Borrowing.aggregate([
                {
                    $match: {
                        borrowDate: { $gte: startDate }
                    }
                },
                {
                    $group: {
                        _id: '$user',
                        borrowCount: { $sum: 1 },
                        returnCount: {
                            $sum: {
                                $cond: [{ $eq: ['$status', 'returned'] }, 1, 0]
                            }
                        }
                    }
                },
                {
                    $lookup: {
                        from: 'users',
                        localField: '_id',
                        foreignField: '_id',
                        as: 'userDetails'
                    }
                },
                {
                    $unwind: '$userDetails'
                },
                {
                    $project: {
                        user: {
                            _id: '$userDetails._id',
                            name: '$userDetails.name',
                            email: '$userDetails.email'
                        },
                        borrowCount: 1,
                        returnCount: 1,
                        activeBorrows: { $subtract: ['$borrowCount', '$returnCount'] }
                    }
                },
                {
                    $sort: { borrowCount: -1 }
                }
            ]);

            return userActivity;
        },

        genreStats: async (_, __, context) => {
            checkAdminRole(context);

            const genreStats = await Book.aggregate([
                {
                    $group: {
                        _id: '$genre',
                        totalBooks: { $sum: 1 },
                        totalCopies: { $sum: '$copies' },
                        availableCopies: { $sum: '$availableCopies' }
                    }
                },
                {
                    $project: {
                        genre: '$_id',
                        totalBooks: 1,
                        totalCopies: 1,
                        availableCopies: 1,
                        borrowedCopies: { $subtract: ['$totalCopies', '$availableCopies'] }
                    }
                },
                {
                    $sort: { totalBooks: -1 }
                }
            ]);

            return genreStats;
        },

        // Notification queries
        myNotifications: async (_, __, context) => {
            const user = getUserFromContext(context);

            const overdueBooks = await Borrowing.find({
                user: user._id,
                status: 'borrowed',
                returnDate: { $lt: new Date() }
            })
            .populate('book')
            .sort({ returnDate: 1 });

            const notifications = overdueBooks.map(borrowing => ({
                id: borrowing._id,
                type: 'overdue',
                message: `Your book "${borrowing.book.title}" is overdue by ${Math.floor((new Date() - borrowing.returnDate) / (24 * 60 * 60 * 1000))} days`,
                fine: borrowing.calculateFine(),
                book: borrowing.book,
                returnDate: borrowing.returnDate,
                daysOverdue: Math.floor((new Date() - borrowing.returnDate) / (24 * 60 * 60 * 1000))
            }));

            return {
                notifications,
                totalOverdue: notifications.length,
                totalFine: notifications.reduce((sum, notif) => sum + notif.fine, 0)
            };
        },

        allNotifications: async (_, { page = 1, limit = 10 }, context) => {
            checkAdminRole(context);

            const skip = (page - 1) * limit;
            const overdueBorrowings = await Borrowing.find({
                status: 'borrowed',
                returnDate: { $lt: new Date() }
            })
            .populate(['book', 'user'])
            .sort({ returnDate: 1 })
            .skip(skip)
            .limit(limit);

            return overdueBorrowings.map(borrowing => ({
                id: borrowing._id,
                type: 'overdue',
                message: `Book "${borrowing.book.title}" is overdue by ${Math.floor((new Date() - borrowing.returnDate) / (24 * 60 * 60 * 1000))} days`,
                user: borrowing.user,
                book: borrowing.book,
                returnDate: borrowing.returnDate,
                daysOverdue: Math.floor((new Date() - borrowing.returnDate) / (24 * 60 * 60 * 1000)),
                fine: borrowing.calculateFine()
            }));
        },

        lowStockNotifications: async (_, { threshold = 2 }, context) => {
            checkAdminRole(context);

            const lowStockBooks = await Book.find({
                availableCopies: { $lte: threshold },
                isActive: true
            }).sort({ availableCopies: 1 });

            return lowStockBooks.map(book => ({
                id: book._id,
                type: 'low_stock',
                message: `Book "${book.title}" has only ${book.availableCopies} copies available`,
                book: book
            }));
        }
    },

    Mutation: {
        // User mutations
        registerUser: async (_, { input }) => {
            const { name, email, password } = input;

            const existingUser = await User.findOne({ email });
            if (existingUser) {
                throw new Error('User already exists with this email');
            }

            const saltRounds = 10;
            const hashedPassword = await bcrypt.hash(password, saltRounds);
            const user = await User.create({ name, email, password: hashedPassword });

            const token = jwt.sign(
                {
                    userId: user._id,
                    email: user.email,
                    role: user.role
                },
                process.env.JWT_SECRETE_TOKEN,
                { expiresIn: '1h' }
            );

            return {
                success: true,
                message: 'User registered successfully',
                data: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    token: token
                }
            };
        },

        loginUser: async (_, { input }) => {
            const { email, password } = input;

            const user = await User.findOne({ email });
            if (!user) {
                throw new Error('Invalid email');
            }

            const isPasswordValid = await bcrypt.compare(password, user.password);
            if (!isPasswordValid) {
                throw new Error('Invalid password');
            }

            const token = jwt.sign(
                {
                    userId: user._id,
                    email: user.email,
                    role: user.role
                },
                process.env.JWT_SECRETE_TOKEN,
                { expiresIn: '1h' }
            );

            return {
                success: true,
                message: 'Login successful',
                data: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    token: token
                }
            };
        },

        // Book mutations (Admin only)
        addBook: async (_, { input }, context) => {
            checkAdminRole(context);
            const { title, author, isbn, publicationDate, genre, copies, description } = input;

            const existingBook = await Book.findOne({ isbn });
            if (existingBook) {
                const updatedBook = await Book.findByIdAndUpdate(
                    existingBook._id,
                    {
                        copies: existingBook.copies + (copies || 1),
                        availableCopies: existingBook.availableCopies + (copies || 1)
                    },
                    { new: true }
                );
                return updatedBook;
            }

            const book = await Book.create({
                title,
                author,
                isbn,
                publicationDate,
                genre,
                copies: copies || 1,
                availableCopies: copies || 1,
                description
            });

            return book;
        },

        updateBook: async (_, { id, input }, context) => {
            checkAdminRole(context);
            
            const book = await Book.findByIdAndUpdate(id, input, { new: true });
            if (!book) {
                throw new Error('Book not found');
            }
            return book;
        },

        deleteBook: async (_, { id }, context) => {
            checkAdminRole(context);
            
            const book = await Book.findByIdAndDelete(id);
            if (!book) {
                throw new Error('Book not found');
            }
            return book;
        },

        // Borrowing mutations
        borrowBook: async (_, { bookId }, context) => {
            const user = getUserFromContext(context);

            const book = await Book.findById(bookId);
            if (!book) {
                throw new Error('Book not found');
            }

            if (book.availableCopies <= 0) {
                throw new Error('Book is not available for borrowing');
            }

            const existingBorrowing = await Borrowing.findOne({
                book: bookId,
                user: user._id,
                status: 'borrowed'
            });

            if (existingBorrowing) {
                throw new Error('You have already borrowed this book');
            }

            const borrowing = await Borrowing.create({
                user: user._id,
                book: bookId,
                borrowDate: new Date(),
                returnDate: new Date(Date.now() + (14 * 24 * 60 * 60 * 1000)) // 14 days from now
            });

            book.availableCopies -= 1;
            await book.save();

            await borrowing.populate(['book', 'user']);

            return {
                success: true,
                message: 'Book borrowed successfully',
                data: {
                    borrowing,
                    returnDate: borrowing.returnDate,
                    fine: borrowing.calculateFine()
                }
            };
        },

        returnBook: async (_, { borrowingId }, context) => {
            const user = getUserFromContext(context);

            const borrowing = await Borrowing.findById(borrowingId);
            if (!borrowing) {
                throw new Error('Borrowing record not found');
            }

            if (borrowing.user.toString() !== user._id.toString()) {
                throw new Error('You can only return your own borrowed books');
            }

            if (borrowing.status === 'returned') {
                throw new Error('Book is already returned');
            }

            borrowing.status = 'returned';
            borrowing.actualReturnDate = new Date();
            borrowing.fine = borrowing.calculateFine();
            await borrowing.save();

            const book = await Book.findById(borrowing.book);
            book.availableCopies += 1;
            await book.save();

            await borrowing.populate(['book', 'user']);

            return {
                success: true,
                message: 'Book returned successfully',
                data: {
                    borrowing,
                    fine: borrowing.fine
                }
            };
        },

        // Notification mutations
        markNotificationAsRead: async (_, { notificationId }, context) => {
            checkAdminRole(context);
            // This would typically update a notification status
            // For now, we'll just return true
            return true;
        }
    },

    // Field resolvers for relationships
    User: {
        borrowings: async (parent) => {
            return await Borrowing.find({ user: parent._id }).populate(['book', 'user']);
        }
    },

    Book: {
        borrowings: async (parent) => {
            return await Borrowing.find({ book: parent._id }).populate(['book', 'user']);
        }
    }
};

module.exports = resolvers;
