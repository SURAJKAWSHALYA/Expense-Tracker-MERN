const Transaction = require('../models/Transaction');
const mongoose = require('mongoose');

// @desc    Get Analytics Summary (Income, Expense, Balance)
// @route   GET /api/analytics/summary
// @access  Private
const getSummary = async (req, res) => {
  try {
    const summary = await Transaction.aggregate([
      { 
        // Filter by logged-in user
        $match: { user: req.user._id } 
      },
      {
        // Group by transaction type (income/expense) and sum the amounts
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);

    let totalIncome = 0;
    let totalExpense = 0;

    // Loop through the aggregation result to assign totals
    summary.forEach((item) => {
      if (item._id === 'income') {
        totalIncome = item.totalAmount;
      } else if (item._id === 'expense') {
        totalExpense = item.totalAmount;
      }
    });

    const totalBalance = totalIncome - totalExpense;
    const totalSavings = totalBalance > 0 ? totalBalance : 0;

    res.status(200).json({
      success: true,
      data: {
        totalIncome,
        totalExpense,
        totalBalance,
        totalSavings
      }
    });
  } catch (error) {
    console.error('getSummary Error:', error);
    res.status(500).json({ message: 'Server Error in Analytics Summary', error: error.message });
  }
};

// @desc    Get Category Breakdown for Expenses
// @route   GET /api/analytics/categories
// @access  Private
const getCategoryBreakdown = async (req, res) => {
  try {
    const categoryData = await Transaction.aggregate([
      { 
        $match: { 
          user: req.user._id,
          type: 'expense' // We usually break down expenses by category
        } 
      },
      {
        // Group by category ID and sum amounts
        $group: {
          _id: '$category',
          totalAmount: { $sum: '$amount' }
        }
      },
      {
        // Join with Category collection to get category names and colors
        $lookup: {
          from: 'categories', // The collection name in MongoDB (pluralized by default)
          localField: '_id',
          foreignField: '_id',
          as: 'categoryInfo'
        }
      },
      {
        // Unwind the array created by $lookup into an object
        $unwind: '$categoryInfo'
      },
      {
        // Select which fields to return
        $project: {
          _id: 1,
          totalAmount: 1,
          name: '$categoryInfo.name',
          color: '$categoryInfo.color'
        }
      },
      {
        // Sort by amount descending
        $sort: { totalAmount: -1 }
      }
    ]);

    res.status(200).json({
      success: true,
      data: categoryData
    });
  } catch (error) {
    console.error('getCategoryBreakdown Error:', error);
    res.status(500).json({ message: 'Server Error in Category Breakdown', error: error.message });
  }
};

// @desc    Get Monthly Income vs Expense Data
// @route   GET /api/analytics/monthly
// @access  Private
const getMonthlyData = async (req, res) => {
  try {
    const monthlyData = await Transaction.aggregate([
      { 
        $match: { user: req.user._id } 
      },
      {
        // Group by month and year, calculating separate sums for income and expense
        $group: {
          _id: {
            month: { $month: '$date' },
            year: { $year: '$date' }
          },
          income: {
            $sum: {
              $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0]
            }
          },
          expense: {
            $sum: {
              $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0]
            }
          }
        }
      },
      {
        // Sort chronologically
        $sort: { '_id.year': 1, '_id.month': 1 }
      }
    ]);

    // Format the output for the frontend charts
    const formattedData = monthlyData.map(item => ({
      month: item._id.month,
      year: item._id.year,
      income: item.income,
      expense: item.expense
    }));

    res.status(200).json({
      success: true,
      data: formattedData
    });
  } catch (error) {
    console.error('getMonthlyData Error:', error);
    res.status(500).json({ message: 'Server Error in Monthly Analytics', error: error.message });
  }
};

module.exports = {
  getSummary,
  getCategoryBreakdown,
  getMonthlyData
};
