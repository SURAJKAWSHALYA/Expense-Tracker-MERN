const mongoose = require('mongoose');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const { notifyTransactionEvent } = require('../services/notificationService');

// @desc    Create new transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res) => {
    try {
        const { title, amount, category, type, date, description, paymentMethod, isRecurring, status } = req.body;

        const trimmedTitle = String(title || '').trim();
        const numericAmount = Number(amount);
        if (!trimmedTitle || !category || !['income', 'expense'].includes(type)) {
            return res.status(400).json({ message: 'Please provide valid title, category, and transaction type.' });
        }
        if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
            return res.status(400).json({ message: 'Amount must be a valid number greater than 0.' });
        }

        const parsedDate = date ? new Date(date) : new Date();
        if (Number.isNaN(parsedDate.getTime())) {
            return res.status(400).json({ message: 'Please provide a valid date.' });
        }

        // Handle category (if it's a string name vs an ObjectId)
        let categoryId = category;
        if (typeof category === 'string' && !category.match(/^[0-9a-fA-F]{24}$/)) {
            // It's a name, find or create category
            const catName = category.trim();
            let catDoc = await Category.findOne({ name: catName, user: req.user.id });
            if (!catDoc) {
                catDoc = await Category.create({ name: catName, user: req.user.id, icon: 'LayoutDashboard' });
            }
            categoryId = catDoc._id;
        } else {
            const existingCat = await Category.findOne({ _id: categoryId, user: req.user.id });
            if (!existingCat) {
                return res.status(400).json({ message: 'Selected category does not exist.' });
            }
        }

        const transaction = new Transaction({
            user: req.user.id,
            title: trimmedTitle,
            amount: numericAmount,
            category: categoryId,
            type,
            date: parsedDate,
            description,
            paymentMethod,
            isRecurring,
            status
        });

        const savedTransaction = await transaction.save();
        
        // Populate category for response
        await savedTransaction.populate('category', 'name icon');

        await notifyTransactionEvent(req.user._id, 'added', savedTransaction, req.user.currency);

        res.status(201).json(savedTransaction);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get all transactions for a user
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
    try {
        const { limit, page = 1, type, category, startDate, endDate, search, sortBy = 'date', sortOrder = 'desc', paymentMethod } = req.query;
        
        let queryObj = { user: req.user._id || new mongoose.Types.ObjectId(req.user.id) };

        // Filters
        if (type) queryObj.type = type;
        if (paymentMethod) queryObj.paymentMethod = paymentMethod;
        
        // Date range
        if (startDate || endDate) {
            queryObj.date = {};
            if (startDate) queryObj.date.$gte = new Date(startDate);
            if (endDate) queryObj.date.$lte = new Date(endDate);
        }

        // Search logic
        if (search) {
            const searchRegex = new RegExp(search, 'i');
            
            // Find categories matching search to include in $or
            const matchingCategories = await Category.find({ name: searchRegex, user: req.user.id }).select('_id');
            const categoryIds = matchingCategories.map(cat => cat._id);

            queryObj.$or = [
                { title: searchRegex },
                { description: searchRegex },
                { paymentMethod: searchRegex }
            ];

            if (categoryIds.length > 0) {
                queryObj.$or.push({ category: { $in: categoryIds } });
            }
        }

        // Specific category filter (if category ID is passed directly)
        if (category && category !== 'All' && category !== '') {
             if (category.match(/^[0-9a-fA-F]{24}$/)) {
                 queryObj.category = new mongoose.Types.ObjectId(category);
             } else {
                 // if name is passed
                 const catDoc = await Category.findOne({ name: category, user: req.user.id });
                 if (catDoc) queryObj.category = catDoc._id;
             }
        }

        let query = Transaction.find(queryObj).populate('category', 'name icon');

        // Sorting
        const sortOptions = {};
        sortOptions[sortBy] = sortOrder === 'desc' ? -1 : 1;
        query = query.sort(sortOptions);

        // Pagination
        const pageNum = parseInt(page, 10);
        let limitNum = parseInt(limit, 10) || 50; // default 50
        
        if (limitNum > 0) {
            const startIndex = (pageNum - 1) * limitNum;
            query = query.skip(startIndex).limit(limitNum);
        }

        const transactions = await query;
        
        // Get total count for pagination metadata
        const total = await Transaction.countDocuments(queryObj);

        // Also calculate totals for the filtered set (Income, Expense, Balance)
        const totalsAggr = await Transaction.aggregate([
            { $match: queryObj },
            { $group: { _id: '$type', totalAmount: { $sum: '$amount' } } }
        ]);

        let totalIncome = 0;
        let totalExpense = 0;
        totalsAggr.forEach(item => {
            if (item._id === 'income') totalIncome = item.totalAmount;
            if (item._id === 'expense') totalExpense = item.totalAmount;
        });

        res.status(200).json({
            success: true,
            count: transactions.length,
            total,
            page: pageNum,
            pages: Math.ceil(total / limitNum),
            totals: {
                income: totalIncome,
                expense: totalExpense,
                balance: totalIncome - totalExpense
            },
            data: transactions
        });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Get single transaction by ID
// @route   GET /api/transactions/:id
// @access  Private
const getTransactionById = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id).populate('category', 'name icon');

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        if (transaction.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        res.status(200).json(transaction);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Update transaction
// @route   PUT /api/transactions/:id
// @access  Private
const updateTransaction = async (req, res) => {
    try {
        let transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        if (transaction.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        let updateData = { ...req.body };

        if (updateData.title !== undefined) {
            const trimmedTitle = String(updateData.title).trim();
            if (!trimmedTitle) {
                return res.status(400).json({ message: 'Title cannot be empty.' });
            }
            updateData.title = trimmedTitle;
        }

        if (updateData.amount !== undefined) {
            const numericAmount = Number(updateData.amount);
            if (!Number.isFinite(numericAmount) || numericAmount <= 0) {
                return res.status(400).json({ message: 'Amount must be a valid number greater than 0.' });
            }
            updateData.amount = numericAmount;
        }

        if (updateData.date !== undefined) {
            const parsedDate = new Date(updateData.date);
            if (Number.isNaN(parsedDate.getTime())) {
                return res.status(400).json({ message: 'Please provide a valid date.' });
            }
            updateData.date = parsedDate;
        }

        // Handle category if name is passed
        if (updateData.category && typeof updateData.category === 'string' && !updateData.category.match(/^[0-9a-fA-F]{24}$/)) {
            let catDoc = await Category.findOne({ name: updateData.category.trim(), user: req.user.id });
            if (!catDoc) {
                catDoc = await Category.create({ name: updateData.category.trim(), user: req.user.id });
            }
            updateData.category = catDoc._id;
        } else if (updateData.category) {
            const existingCat = await Category.findOne({ _id: updateData.category, user: req.user.id });
            if (!existingCat) {
                return res.status(400).json({ message: 'Selected category does not exist.' });
            }
        }

        transaction = await Transaction.findByIdAndUpdate(
            req.params.id,
            updateData,
            { new: true, runValidators: true }
        ).populate('category', 'name icon');

        await notifyTransactionEvent(req.user._id, 'updated', transaction, req.user.currency);

        res.status(200).json(transaction);
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

// @desc    Delete transaction
// @route   DELETE /api/transactions/:id
// @access  Private
const deleteTransaction = async (req, res) => {
    try {
        const transaction = await Transaction.findById(req.params.id);

        if (!transaction) {
            return res.status(404).json({ message: 'Transaction not found' });
        }

        if (transaction.user.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Not authorized' });
        }

        await transaction.deleteOne();
        await notifyTransactionEvent(req.user._id, 'deleted', transaction, req.user.currency);
        res.status(200).json({ message: 'Transaction removed successfully', id: req.params.id });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = {
    createTransaction,
    getTransactions,
    getTransactionById,
    updateTransaction,
    deleteTransaction
};
