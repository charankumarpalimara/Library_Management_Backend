const Book = require('../models/Book');
const Borrowing = require('../models/Borrowing');
const User = require('../models/User');

const borrowBook = async (req, res) => {
    try {
        const { bookId } = req.body;
        const userId = req.user._id;

        // Check if book exists and is available
        const book = await Book.findById(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        if (book.availableCopies <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Book is not available for borrowing'
            });
        }

        // Check if user already borrowed this book
        const existingBorrowing = await Borrowing.findOne({
            book: bookId,
            user: userId,
            status: 'borrowed'
        });

        if (existingBorrowing) {
            return res.status(400).json({
                success: false,
                message: 'You have already borrowed this book'
            });
        }

        // Create borrowing record
        const borrowing = await Borrowing.create({
            user: userId,
            book: bookId,
            borrowDate: new Date(),
            returnDate: new Date(Date.now() + (14 * 24 * 60 * 60 * 1000)) // 14 days from now
        });

        // Update book availability
        book.availableCopies -= 1;
        await book.save();

        // Populate book and user details
        await borrowing.populate(['book', 'user']);

        res.status(201).json({
            success: true,
            message: 'Book borrowed successfully',
            data: {
                borrowing,
                returnDate: borrowing.returnDate,
                fine: borrowing.calculateFine()
            }
        });

    } catch (error) {
        console.error('Borrow book error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const returnBook = async (req, res) => {
    try {
        const { borrowingId } = req.body;
        const userId = req.user._id;

        // Find borrowing record
        const borrowing = await Borrowing.findById(borrowingId);
        if (!borrowing) {
            return res.status(404).json({
                success: false,
                message: 'Borrowing record not found'
            });
        }

        // Check if user owns this borrowing
        if (borrowing.user.toString() !== userId.toString()) {
            return res.status(403).json({
                success: false,
                message: 'You can only return your own borrowed books'
            });
        }

        if (borrowing.status === 'returned') {
            return res.status(400).json({
                success: false,
                message: 'Book is already returned'
            });
        }

        // Update borrowing record
        borrowing.status = 'returned';
        borrowing.actualReturnDate = new Date();
        borrowing.fine = borrowing.calculateFine();
        await borrowing.save();

        // Update book availability
        const book = await Book.findById(borrowing.book);
        book.availableCopies += 1;
        await book.save();

        // Populate book and user details
        await borrowing.populate(['book', 'user']);

        res.status(200).json({
            success: true,
            message: 'Book returned successfully',
            data: {
                borrowing,
                fine: borrowing.fine
            }
        });

    } catch (error) {
        console.error('Return book error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getBorrowingHistory = async (req, res) => {
    try {
        const userId = req.user._id;
        const { status, page = 1, limit = 10 } = req.query;

        const query = { user: userId };
        if (status) {
            query.status = status;
        }

        const skip = (page - 1) * limit;

        const borrowings = await Borrowing.find(query)
            .populate(['book', 'user'])
            .sort({ borrowDate: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalBorrowings = await Borrowing.countDocuments(query);

        res.status(200).json({
            success: true,
            message: 'Borrowing history fetched successfully',
            data: {
                borrowings,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalBorrowings / limit),
                    totalBorrowings,
                    borrowingsPerPage: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Get borrowing history error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getAllBorrowings = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        const query = {};
        if (status) {
            query.status = status;
        }

        const skip = (page - 1) * limit;

        const borrowings = await Borrowing.find(query)
            .populate(['book', 'user'])
            .sort({ borrowDate: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const totalBorrowings = await Borrowing.countDocuments(query);

        res.status(200).json({
            success: true,
            message: 'All borrowings fetched successfully',
            data: {
                borrowings,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalBorrowings / limit),
                    totalBorrowings,
                    borrowingsPerPage: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Get all borrowings error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    borrowBook,
    returnBook,
    getBorrowingHistory,
    getAllBorrowings
};