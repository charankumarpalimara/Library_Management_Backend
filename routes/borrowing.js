const express = require('express');
const { 
    borrowBook, 
    returnBook, 
    getBorrowingHistory, 
    getAllBorrowings 
} = require('../Controller/borrowingController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Member routes
router.post('/borrow', authorizeRole('member'), borrowBook);
router.post('/return', authorizeRole('member'), returnBook);
router.get('/history', authorizeRole('member'), getBorrowingHistory);

// Admin routes
router.get('/all', authorizeRole('admin'), getAllBorrowings);

module.exports = router;
