const Transaction = require('../models/Transaction');
const Category = require('../models/Category');
const Budget = require('../models/Budget');

// @desc    Global search across transactions, expenses, income, categories, and budgets
// @route   GET /api/search?q=
// @access  Private
const globalSearch = async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    if (!q) {
      return res.status(200).json({
        success: true,
        results: {
          transactions: [],
          expenses: [],
          income: [],
          categories: [],
          budgets: [],
        },
      });
    }

    const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    const userId = req.user._id;

    const [matchingCategories, matchingBudgets, matchingTransactions] = await Promise.all([
      Category.find({ user: userId, name: regex }).limit(5).lean(),
      Budget.find({ user: userId, name: regex }).populate('category', 'name color').limit(5).lean(),
      Transaction.find({
        user: userId,
        $or: [{ title: regex }, { description: regex }, { paymentMethod: regex }],
      })
        .populate('category', 'name color')
        .sort({ date: -1 })
        .limit(15)
        .lean(),
    ]);

    const expenses = matchingTransactions.filter((t) => t.type === 'expense').slice(0, 5);
    const income = matchingTransactions.filter((t) => t.type === 'income').slice(0, 5);

    res.status(200).json({
      success: true,
      results: {
        transactions: matchingTransactions.slice(0, 5),
        expenses,
        income,
        categories: matchingCategories,
        budgets: matchingBudgets,
      },
    });
  } catch (error) {
    res.status(500).json({ message: 'Search failed', error: error.message });
  }
};

module.exports = { globalSearch };
