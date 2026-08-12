const Budget = require('../models/Budget');
const Transaction = require('../models/Transaction');

const getBudgetSummary = async (req, res) => {
    try {
        const monthYear = new Date().toISOString().slice(0, 7); // YYYY-MM
        const budgets = await Budget.find({ user: req.user.id, monthYear }).populate('category');
        
        const summary = await Promise.all(budgets.map(async (budget) => {
            const expenses = await Transaction.aggregate([
                {
                    $match: {
                        user: req.user._id,
                        category: budget.category._id,
                        type: 'expense',
                        date: {
                            $gte: new Date(`${monthYear}-01T00:00:00.000Z`),
                            $lt: new Date(`${monthYear}-31T23:59:59.999Z`)
                        }
                    }
                },
                { $group: { _id: null, total: { $sum: '$amount' } } }
            ]);
            const spent = expenses.length > 0 ? expenses[0].total : 0;
            return {
                id: budget._id,
                category: budget.category.name,
                limit: budget.limitAmount,
                spent,
                remaining: budget.limitAmount - spent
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
        res.status(201).json({ success: true, data: budget });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { getBudgetSummary, createBudget };
