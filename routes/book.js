const express = require('express');
const { addBook, updateBook, deleteBook, listBooks, getBookById } = require('../Controller/BookController');
const { authenticateToken, authorizeRole } = require('../middleware/auth');


const router = express.Router();

// Public routes (no authentication required)
router.get('/', listBooks);
router.get('/:id', getBookById);

// Protected routes (authentication required)
router.post('/', authenticateToken, authorizeRole('admin'), addBook);
router.put('/:id', authenticateToken, authorizeRole('admin'), updateBook);
router.delete('/:id', authenticateToken, authorizeRole('admin'), deleteBook);

module.exports = router;