const express = require('express');
const { 
    getOverdueNotifications,
    getAllNotifications,
    getLowStockNotifications,
    markNotificationAsRead
} = require('../Controller/notificationController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');

const router = express.Router();

// All routes require authentication
router.use(authenticateToken);

// Member routes
router.get('/overdue', authorizeRole('member'), getOverdueNotifications);

// Admin routes
router.get('/all', authorizeRole('admin'), getAllNotifications);
router.get('/low-stock', authorizeRole('admin'), getLowStockNotifications);
router.put('/:notificationId/read', authorizeRole('admin'), markNotificationAsRead);

module.exports = router;
