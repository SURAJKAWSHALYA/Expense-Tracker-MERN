const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Category = require('../models/Category');
const mongoose = require('mongoose');
const moment = require('moment');

// @desc    Get all analytics data
// @route   GET /api/analytics
// @access  Private
const getAnalyticsData = async (req, res) => {
    try {
        const { timeRange } = req.query; // '7d', '30d', '3m', '6m', '1y', 'all'
        
        let startDate = new Date(0); // Epoch
        const endDate = new Date();
        
        if (timeRange === '7d') startDate = moment().subtract(7, 'days').toDate();
        else if (timeRange === '30d') startDate = moment().subtract(30, 'days').toDate();
        else if (timeRange === '3m') startDate = moment().subtract(3, 'months').toDate();
        else if (timeRange === '6m') startDate = moment().subtract(6, 'months').toDate();
        else if (timeRange === '1y') startDate = moment().subtract(1, 'years').toDate();
        else startDate = moment().subtract(1, 'years').toDate(); // default to 1 year if 'all' not specified or invalid

        if (timeRange === 'all') startDate = new Date(0);

        const matchStage = {
            user: req.user._id,
            date: { $gte: startDate, $lte: endDate }
        };

        // 1. SUMMARY & OVERVIEW
        const summaryAggr = await Transaction.aggregate([
            { $match: matchStage },
            { $group: {
                _id: '$type',
                total: { $sum: '$amount' }
            }}
        ]);

        let totalIncome = 0;
        let totalExpense = 0;
        summaryAggr.forEach(item => {
            if (item._id === 'income') totalIncome = item.total;
            if (item._id === 'expense') totalExpense = item.total;
        });

        const netSavings = totalIncome - totalExpense;
        const savingsRate = totalIncome > 0 ? ((netSavings / totalIncome) * 100).toFixed(2) : 0;
        const daysDiff = Math.max(1, moment(endDate).diff(moment(startDate), 'days'));
        const avgDailySpending = totalExpense / daysDiff;

        // 2. CATEGORY DISTRIBUTION (EXPENSES ONLY)
        const categoryAggr = await Transaction.aggregate([
            { $match: { ...matchStage, type: 'expense' } },
            { $group: {
                _id: '$category',
                amount: { $sum: '$amount' },
                count: { $sum: 1 }
            }},
            { $lookup: {
                from: 'categories',
                localField: '_id',
                foreignField: '_id',
                as: 'catInfo'
            }},
            { $unwind: { path: '$catInfo', preserveNullAndEmptyArrays: true } },
            { $project: {
                name: { $ifNull: ['$catInfo.name', 'Uncategorized'] },
                color: { $ifNull: ['$catInfo.color', '#ccc'] },
                amount: 1,
                count: 1
            }},
            { $sort: { amount: -1 } }
        ]);

        const topCategory = categoryAggr.length > 0 ? categoryAggr[0].name : 'N/A';

        // 3. DAILY SPENDING
        const dailyAggr = await Transaction.aggregate([
            { $match: matchStage },
            { $group: {
                _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
                income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
                expense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } }
            }},
            { $sort: { _id: 1 } }
        ]);
        const dailyData = dailyAggr.map(d => ({ date: d._id, income: d.income, expense: d.expense }));

        // 4. MONTHLY (INCOME VS EXPENSE)
        const monthlyAggr = await Transaction.aggregate([
            { $match: matchStage },
            { $group: {
                _id: {
                    month: { $month: "$date" },
                    year: { $year: "$date" }
                },
                income: { $sum: { $cond: [{ $eq: ['$type', 'income'] }, '$amount', 0] } },
                expense: { $sum: { $cond: [{ $eq: ['$type', 'expense'] }, '$amount', 0] } }
            }},
            { $sort: { '_id.year': 1, '_id.month': 1 } }
        ]);
        const monthlyData = monthlyAggr.map(m => {
            const monthName = moment(`${m._id.year}-${m._id.month}`, 'YYYY-MM').format('MMM YY');
            return { month: monthName, income: m.income, expense: m.expense };
        });

        // 5. INSIGHTS GENERATION
        const insights = [];
        if (savingsRate > 20) {
            insights.push(`Great job! You saved ${savingsRate}% of your income in this period.`);
        } else if (savingsRate < 0) {
            insights.push(`Warning: You spent more than you earned during this period.`);
        }

        if (categoryAggr.length > 0) {
            const topPercentage = ((categoryAggr[0].amount / totalExpense) * 100).toFixed(0);
            insights.push(`You spent ${topPercentage}% of your total expenses on ${categoryAggr[0].name}.`);
        }
        
        if (categoryAggr.length > 1) {
            insights.push(`${categoryAggr[1].name} is your second-highest expense category.`);
        }

        res.status(200).json({
            success: true,
            data: {
                summary: {
                    totalIncome,
                    totalExpense,
                    netSavings,
                    avgDailySpending,
                    savingsRate: parseFloat(savingsRate),
                    topCategory
                },
                categoryData: categoryAggr,
                dailyData,
                monthlyData,
                insights
            }
        });

    } catch (error) {
        console.error('getAnalyticsData Error:', error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { getAnalyticsData };
