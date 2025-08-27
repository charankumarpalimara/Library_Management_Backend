// const express = require('express');
const Book = require('../models/Book');
const { authenticateToken, authorizeRole } = require('../middleware/auth');


const addBook = async (req, res) => {
    try {
        const { title, author, isbn, publicationDate, genre, copies, description } = req.body;

        // Check if book with same ISBN already exists
        const existingBook = await Book.findOne({ isbn });

        if (existingBook) {
            // Update existing book copies
            const updatedBook = await Book.findByIdAndUpdate(
                existingBook._id,
                {
                    copies: existingBook.copies + (copies || 1),
                    availableCopies: existingBook.availableCopies + (copies || 1)
                },
                { new: true }
            );

            return res.status(200).json({
                success: true,
                message: 'Book copies updated successfully',
                data: updatedBook
            });
        }

        // Create new book if it doesn't exist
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

        res.status(201).json({
            success: true,
            message: 'Book added successfully',
            data: book
        });

    } catch (error) {
        console.error('Add book error:', error);
        res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const updateBook = async (req, res) => {
    try {
        const { id } = req.params;

        const { title, author, isbn, publicationDate, genre, copies, availableCopies, description, isActive } = req.body;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Book ID is required'
            })
        }

        const updatedBook = await Book.findByIdAndUpdate(id, { title, author, isbn, publicationDate, genre, copies, availableCopies, description, isActive }, { new: true });

        return res.status(200).json({
            success: true,
            message: 'Book updated successfully',
            book: updatedBook
        })

    }
    catch (error) {
        console.log('Error in updating book', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }

}


const deleteBook = async (req, res) => {

    try {
        const { id } = req.params;

        if (!id) {
            return res.status(400).json({
                success: false,
                message: 'Book ID is required'
            })
        }

        // let _id = id;
        const existingBook = await Book.findById(id);

        if (!existingBook) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            });
        }

        const deletedBook = await Book.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: 'Book deleted successfully',
            book: deletedBook
        })
    }
    catch (error) {
        console.log('Error in deleting book', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}


const listBooks = async (req, res) => {
    try {
        const { 
            search, 
            genre, 
            author, 
            page = 1, 
            limit = 10,
            sortBy = 'title',
            sortOrder = 'asc'
        } = req.query;

        // Build query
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

        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        // Calculate pagination
        const skip = (page - 1) * limit;

        // Execute query with pagination and sorting
        const books = await Book.find(query)
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit));

        // Get total count for pagination
        const totalBooks = await Book.countDocuments(query);

        return res.status(200).json({
            success: true,
            message: 'Books fetched successfully',
            data: {
                books,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(totalBooks / limit),
                    totalBooks,
                    booksPerPage: parseInt(limit)
                },
                filters: {
                    search: search || null,
                    genre: genre || null,
                    author: author || null
                }
            }
        });

    } catch (error) {
        console.log('Error in listing books', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        });
    }
};

const getBookById = async (req, res) => {
    try {
        const { id } = req.params;
        const book = await Book.findById(id);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: 'Book not found'
            })
        }
        return res.status(200).json({
            success: true,
            message: 'Book fetched successfully',
            book: book
        })

    } catch (error) {
        console.log('Error in getting book by id', error);
        return res.status(500).json({
            success: false,
            message: 'Internal server error'
        })
    }
}

module.exports = {
    addBook,
    updateBook,
    deleteBook,
    listBooks,
    getBookById
}