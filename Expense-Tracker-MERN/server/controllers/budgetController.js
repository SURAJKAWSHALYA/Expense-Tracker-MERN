const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');
const Category = require('../models/Category'); // for population if needed
const { evaluateBudgetsAndNotify } = require('../services/notificationService');

const getBudgets = async (req, res) => {
    try {
        const budgets = await Budget.find({ user: req.user.id }).populate('category');
        
        const summary = await Promise.all(budgets.map(async (budget) => {
            const expenses = await Transaction.aggregate([
                {
                    $match: {
                        user: req.user._id,
                        category: budget.category ? budget.category._id : null,
                        type: 'expense',
                        date: {
                            $gte: budget.startDate,
                            $lte: budget.endDate
                        }
                    }
                },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ]);
            const spent = expenses.length > 0 ? expenses[0].total : 0;
            return {
                ...budget._doc,
                spent,
                remaining: budget.limitAmount - spent,
                percentageUsed: Math.min((spent / budget.limitAmount) * 100, 100),
                status: spent >= budget.limitAmount ? 'Exceeded' : (spent / budget.limitAmount * 100) >= budget.alertPercentage ? 'Warning' : 'Safe'
            };
        }));

        res.status(200).json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const createBudget = async (req, res) => {
    try {
        const budget = await Budget.create({ ...req.body, user: req.user.id });
        await evaluateBudgetsAndNotify(req.user._id, budget.category, req.user.currency);
        res.status(201).json({ success: true, data: budget });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const updateBudget = async (req, res) => {
    try {
        let budget = await Budget.findById(req.params.id);
        if (!budget) return res.status(404).json({ message: 'Budget not found' });
        if (budget.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

        budget = await Budget.findByIdAndUpdate(req.params.id, req.body, { new: true });
        await evaluateBudgetsAndNotify(req.user._id, budget.category, req.user.currency);
        res.status(200).json({ success: true, data: budget });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const deleteBudget = async (req, res) => {
    try {
        const budget = await Budget.findById(req.params.id);
        if (!budget) return res.status(404).json({ message: 'Budget not found' });
        if (budget.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

        await budget.deleteOne();
        res.status(200).json({ success: true, message: 'Budget deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { getBudgets, createBudget, updateBudget, deleteBudget };
