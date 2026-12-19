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
            const rawPct = budget.limitAmount > 0 ? (spent / budget.limitAmount) * 100 : 0;
            const alertPct = budget.alertPercentage || 80;
            let status = 'Safe';
            if (spent > budget.limitAmount) status = 'Exceeded';
            else if (spent === budget.limitAmount && budget.limitAmount > 0) status = 'Limit Reached';
            else if (rawPct >= alertPct) status = 'Warning';

            return {
                ...budget._doc,
                spent,
                remaining: budget.limitAmount - spent,
                percentageUsed: Math.min(rawPct, 100),
                actualPercentage: Math.round(rawPct * 10) / 10,
                status
            };
        }));

        res.status(200).json({ success: true, data: summary });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const createBudget = async (req, res) => {
    try {
        const { name, category, limitAmount, period, startDate, endDate, alertPercentage } = req.body;
        if (!String(name || '').trim() || !category) {
            return res.status(400).json({ message: 'Budget name and category are required.' });
        }
        const limitNum = Number(limitAmount);
        if (!Number.isFinite(limitNum) || limitNum <= 0) {
            return res.status(400).json({ message: 'Budget limit must be greater than 0.' });
        }
        const start = new Date(startDate);
        const end = new Date(endDate);
        if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || end < start) {
            return res.status(400).json({ message: 'Please provide a valid budget date range.' });
        }
        const budget = await Budget.create({
            name: String(name).trim(),
            category,
            limitAmount: limitNum,
            period: period || 'monthly',
            startDate: start,
            endDate: end,
            alertPercentage: alertPercentage ? Number(alertPercentage) : 80,
            user: req.user.id
        });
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

        const { limitAmount, startDate, endDate } = req.body;
        if (limitAmount !== undefined && (!Number.isFinite(Number(limitAmount)) || Number(limitAmount) <= 0)) {
            return res.status(400).json({ message: 'Budget limit must be greater than 0.' });
        }
        if (startDate && endDate && new Date(endDate) < new Date(startDate)) {
            return res.status(400).json({ message: 'End date must be on or after start date.' });
        }

        budget = await Budget.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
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
