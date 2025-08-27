const Book = require('../models/Book');
const Borrowing = require('../models/Borrowing');
const User = require('../models/User');

// Get library statistics
const getLibraryStats = async (req, res) => {
    try {
        const totalBooks = await Book.countDocuments();
        const totalUsers = await User.countDocuments();
        const totalBorrowings = await Borrowing.countDocuments();
        const activeBorrowings = await Borrowing.countDocuments({ status: 'borrowed' });
        const overdueBorrowings = await Borrowing.countDocuments({ 
            status: 'borrowed',
            returnDate: { $lt: new Date() }
        });

        // Calculate total fines
        const overdueBorrowingsList = await Borrowing.find({ 
            status: 'borrowed',
            returnDate: { $lt: new Date() }
        });
        
        const totalFines = overdueBorrowingsList.reduce((sum, borrowing) => {
            return sum + borrowing.calculateFine();
        }, 0);

        res.status(200).json({
            success: true,
            message: 'Library statistics fetched successfully',
            data: {
                totalBooks,
                totalUsers,
                totalBorrowings,
                activeBorrowings,
                overdueBorrowings,
                totalFines: totalFines.toFixed(2)
            }
        });

    } catch (error) {
        console.error('Get library stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get popular books
const getPopularBooks = async (req, res) => {
    try {
        const { limit = 10 } = req.query;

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
                $limit: parseInt(limit)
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

        res.status(200).json({
            success: true,
            message: 'Popular books fetched successfully',
            data: popularBooks
        });

    } catch (error) {
        console.error('Get popular books error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get overdue books report
const getOverdueBooks = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (page - 1) * limit;

        const overdueBorrowings = await Borrowing.find({
            status: 'borrowed',
            returnDate: { $lt: new Date() }
        })
        .populate(['book', 'user'])
        .sort({ returnDate: 1 })
        .skip(skip)
        .limit(parseInt(limit));

        const totalOverdue = await Borrowing.countDocuments({
            status: 'borrowed',
            returnDate: { $lt: new Date() }
        });

        // Calculate fines for each overdue book
        const overdueWithFines = overdueBorrowings.map(borrowing => ({
            ...borrowing.toObject(),
            fine: borrowing.calculateFine(),
            daysOverdue: Math.floor((new Date() - borrowing.returnDate) / (24 * 60 * 60 * 1000))
        }));

        res.status(200).json({
            success: true,
            message: 'Overdue books report fetched successfully',
            data: {
                overdueBooks: overdueWithFines,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalOverdue / limit),
                    totalOverdue,
                    overduePerPage: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Get overdue books error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get user activity report
const getUserActivity = async (req, res) => {
    try {
        const { days = 30 } = req.query;
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - parseInt(days));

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

        res.status(200).json({
            success: true,
            message: 'User activity report fetched successfully',
            data: userActivity
        });

    } catch (error) {
        console.error('Get user activity error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get genre statistics
const getGenreStats = async (req, res) => {
    try {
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

        res.status(200).json({
            success: true,
            message: 'Genre statistics fetched successfully',
            data: genreStats
        });

    } catch (error) {
        console.error('Get genre stats error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getLibraryStats,
    getPopularBooks,
    getOverdueBooks,
    getUserActivity,
    getGenreStats
};
