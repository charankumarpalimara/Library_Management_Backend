const mongoose = require('mongoose');

const borrowingSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    book: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Book',
        required: true
    },
    borrowDate: {
        type: Date,
        default: Date.now,
        required: true
    },
    returnDate: {
        type: Date,
        required: true
    },
    actualReturnDate: {
        type: Date,
        default: null
    },
    status: {
        type: String,
        enum: ['borrowed', 'returned', 'overdue'],
        default: 'borrowed'
    },
    fine: {
        type: Number,
        default: 0
    }
}, {
    timestamps: true
});

// Calculate return date (14 days from borrow date)
borrowingSchema.pre('save', function(next) {
    if (!this.returnDate) {
        this.returnDate = new Date(this.borrowDate.getTime() + (14 * 24 * 60 * 60 * 1000)); // 14 days
    }
    next();
});

// Check if book is overdue
borrowingSchema.methods.isOverdue = function() {
    if (this.status === 'returned') return false;
    return new Date() > this.returnDate;
};

// Calculate fine ($1 per day)
borrowingSchema.methods.calculateFine = function() {
    if (this.status === 'returned') return 0;
    if (!this.isOverdue()) return 0;
    
    const daysOverdue = Math.floor((new Date() - this.returnDate) / (24 * 60 * 60 * 1000));
    return daysOverdue * 1; // $1 per day
};

module.exports = mongoose.model('Borrowing', borrowingSchema);