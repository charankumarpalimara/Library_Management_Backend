const Borrowing = require('../models/Borrowing');
const User = require('../models/User');
const Book = require('../models/Book');

// Get overdue notifications for a user
const getOverdueNotifications = async (req, res) => {
    try {
        const userId = req.user._id;

        const overdueBooks = await Borrowing.find({
            user: userId,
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

        res.status(200).json({
            success: true,
            message: 'Overdue notifications fetched successfully',
            data: {
                notifications,
                totalOverdue: notifications.length,
                totalFine: notifications.reduce((sum, notif) => sum + notif.fine, 0)
            }
        });

    } catch (error) {
        console.error('Get overdue notifications error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get all notifications for admin
const getAllNotifications = async (req, res) => {
    try {
        const { page = 1, limit = 10 } = req.query;
        const skip = (page - 1) * limit;

        // Get overdue books
        const overdueBorrowings = await Borrowing.find({
            status: 'borrowed',
            returnDate: { $lt: new Date() }
        })
        .populate(['book', 'user'])
        .sort({ returnDate: 1 })
        .skip(skip)
        .limit(parseInt(limit));

        const notifications = overdueBorrowings.map(borrowing => ({
            id: borrowing._id,
            type: 'overdue',
            message: `Book "${borrowing.book.title}" is overdue by ${Math.floor((new Date() - borrowing.returnDate) / (24 * 60 * 60 * 1000))} days`,
            user: borrowing.user,
            book: borrowing.book,
            returnDate: borrowing.returnDate,
            daysOverdue: Math.floor((new Date() - borrowing.returnDate) / (24 * 60 * 60 * 1000)),
            fine: borrowing.calculateFine()
        }));

        const totalOverdue = await Borrowing.countDocuments({
            status: 'borrowed',
            returnDate: { $lt: new Date() }
        });

        res.status(200).json({
            success: true,
            message: 'All notifications fetched successfully',
            data: {
                notifications,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalOverdue / limit),
                    totalNotifications: totalOverdue,
                    notificationsPerPage: parseInt(limit)
                }
            }
        });

    } catch (error) {
        console.error('Get all notifications error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Get low stock notifications for admin
const getLowStockNotifications = async (req, res) => {
    try {
        const { threshold = 2 } = req.query;

        const lowStockBooks = await Book.find({
            availableCopies: { $lte: parseInt(threshold) },
            isActive: true
        }).sort({ availableCopies: 1 });

        const notifications = lowStockBooks.map(book => ({
            id: book._id,
            type: 'low_stock',
            message: `Book "${book.title}" has only ${book.availableCopies} copies available`,
            book: book,
            availableCopies: book.availableCopies,
            totalCopies: book.copies
        }));

        res.status(200).json({
            success: true,
            message: 'Low stock notifications fetched successfully',
            data: {
                notifications,
                totalLowStock: notifications.length
            }
        });

    } catch (error) {
        console.error('Get low stock notifications error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

// Mark notification as read (for future implementation)
const markNotificationAsRead = async (req, res) => {
    try {
        const { notificationId } = req.params;
        const userId = req.user._id;

        // This would typically update a notification status
        // For now, we'll just return success
 

        res.status(200).json({
            success: true,
            message: 'Notification marked as read'
        });

    } catch (error) {
        console.error('Mark notification as read error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

module.exports = {
    getOverdueNotifications,
    getAllNotifications,
    getLowStockNotifications,
    markNotificationAsRead
};
