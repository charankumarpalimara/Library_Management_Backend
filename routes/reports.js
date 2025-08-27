const express = require('express');
const { 
    getLibraryStats,
    getPopularBooks,
    getOverdueBooks,
    getUserActivity,
    getGenreStats
} = require('../Controller/reportController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticateToken);
router.use(authorizeRole('admin'));

// Library statistics
router.get('/stats', getLibraryStats);

// Popular books
router.get('/popular-books', getPopularBooks);

// Overdue books report
router.get('/overdue-books', getOverdueBooks);

// User activity report
router.get('/user-activity', getUserActivity);

// Genre statistics
router.get('/genre-stats', getGenreStats);

module.exports = router;
