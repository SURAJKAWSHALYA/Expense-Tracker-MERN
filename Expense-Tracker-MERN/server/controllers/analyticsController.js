const Transaction = require('../models/Transaction');
const Budget = require('../models/Budget');
const Goal = require('../models/Goal');
const Category = require('../models/Category');
const mongoose = require('mongoose');
const moment = require('moment');

const FOOD_CATEGORIES = new Set(['food', 'food & dining', 'groceries', 'restaurant', 'coffee', 'fast food']);
const TRANSPORT_CATEGORIES = new Set(['transport', 'transportation', 'fuel', 'bus', 'train', 'taxi', 'vehicle maintenance']);

// @desc    Get all analytics data
// @route   GET /api/analytics
// @access  Private
const getAnalyticsData = async (req, res) => {
    try {
        const { timeRange } = req.query; // '7d', '30d', '3m', '6m', '1y', 'all'
        const isDemoUser = Boolean(req.user?.isDemo || req.user?.accountType === 'demo');

        let startDate = new Date(0);
        const endDate = new Date();

        if (timeRange === '7d') startDate = moment().subtract(7, 'days').startOf('day').toDate();
        else if (timeRange === '30d') startDate = moment().subtract(30, 'days').startOf('day').toDate();
        else if (timeRange === '3m') startDate = moment().subtract(3, 'months').startOf('day').toDate();
        else if (timeRange === '6m') startDate = moment().subtract(6, 'months').startOf('day').toDate();
        else if (timeRange === '1y') startDate = moment().subtract(1, 'years').startOf('day').toDate();
        else if (timeRange === 'all') startDate = new Date(0);
        else startDate = moment().subtract(1, 'years').startOf('day').toDate();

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

        // Calculate effective span in days (for 'all', anchor to user's earliest transaction date instead of Unix epoch)
        let effectiveStart = startDate;
        if (timeRange === 'all') {
            const earliestTx = await Transaction.findOne({ user: req.user._id }).sort({ date: 1 }).select('date');
            effectiveStart = earliestTx?.date ? moment(earliestTx.date).startOf('day').toDate() : moment().subtract(30, 'days').startOf('day').toDate();
        }
        const daysDiff = Math.max(1, moment(endDate).diff(moment(effectiveStart), 'days') + 1);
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
                color: { $ifNull: ['$catInfo.color', '#8b5cf6'] },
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

        // 5. DATA-DRIVEN SMART INSIGHTS & FORECASTS (FROM REAL MONGODB RECORDS)
        const currencyLabel = req.user?.currency || 'LKR';
        const insights = [];
        const prefix = isDemoUser ? '[Demo Analysis] ' : '';

        if (parseFloat(savingsRate) >= 20) {
            insights.push(`${prefix}Strong savings rate: you saved ${savingsRate}% of your income during this period.`);
        } else if (parseFloat(savingsRate) < 0) {
            insights.push(`${prefix}Cash flow alert: your expenses exceeded your income by ${currencyLabel} ${Math.abs(netSavings).toLocaleString()} in this period.`);
        } else if (totalIncome > 0) {
            insights.push(`${prefix}Net savings stand at ${savingsRate}% (${currencyLabel} ${netSavings.toLocaleString()}).`);
        }

        if (categoryAggr.length > 0 && totalExpense > 0) {
            const topPercentage = ((categoryAggr[0].amount / totalExpense) * 100).toFixed(0);
            insights.push(`${prefix}${categoryAggr[0].name} is your largest expense category at ${topPercentage}% (${currencyLabel} ${categoryAggr[0].amount.toLocaleString()}).`);
        }

        // Compare current 30d vs previous 30d for Food & Transportation spending trends
        const cur30Start = moment().subtract(30, 'days').startOf('day').toDate();
        const prev30Start = moment().subtract(60, 'days').startOf('day').toDate();
        const [cur30Cats, prev30Cats, allRecentExpenses, recurringAggr, activeBudgets, userGoals] = await Promise.all([
            Transaction.aggregate([
                { $match: { user: req.user._id, type: 'expense', date: { $gte: cur30Start, $lte: endDate } } },
                { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'catInfo' } },
                { $unwind: { path: '$catInfo', preserveNullAndEmptyArrays: true } },
                { $group: { _id: { $toLower: { $ifNull: ['$catInfo.name', 'other'] } }, total: { $sum: '$amount' } } }
            ]),
            Transaction.aggregate([
                { $match: { user: req.user._id, type: 'expense', date: { $gte: prev30Start, $lt: cur30Start } } },
                { $lookup: { from: 'categories', localField: 'category', foreignField: '_id', as: 'catInfo' } },
                { $unwind: { path: '$catInfo', preserveNullAndEmptyArrays: true } },
                { $group: { _id: { $toLower: { $ifNull: ['$catInfo.name', 'other'] } }, total: { $sum: '$amount' } } }
            ]),
            Transaction.find({ ...matchStage, type: 'expense' }).sort({ amount: -1 }).limit(25).select('title amount date'),
            Transaction.aggregate([
                { $match: { user: req.user._id, type: 'expense', isRecurring: true, date: { $gte: cur30Start, $lte: endDate } } },
                { $group: { _id: null, total: { $sum: '$amount' }, count: { $sum: 1 } } }
            ]),
            Budget.find({ user: req.user._id }).populate('category', 'name'),
            Goal.find({ user: req.user._id }).select('name targetAmount currentAmount')
        ]);

        const sumGroup = (rows, set) => rows.reduce((acc, r) => (set.has(r._id) ? acc + r.total : acc), 0);
        const curFood = sumGroup(cur30Cats, FOOD_CATEGORIES);
        const prevFood = sumGroup(prev30Cats, FOOD_CATEGORIES);
        if (prevFood > 0 && curFood > prevFood * 1.1) {
            const pct = (((curFood - prevFood) / prevFood) * 100).toFixed(0);
            insights.push(`${prefix}Food & Dining spending increased by ${pct}% in the last 30 days (${currencyLabel} ${Math.round(curFood).toLocaleString()} vs ${currencyLabel} ${Math.round(prevFood).toLocaleString()}).`);
        }

        const curTransport = sumGroup(cur30Cats, TRANSPORT_CATEGORIES);
        const prevTransport = sumGroup(prev30Cats, TRANSPORT_CATEGORIES);
        if (prevTransport > 0 && curTransport > prevTransport * 1.1) {
            const pct = (((curTransport - prevTransport) / prevTransport) * 100).toFixed(0);
            insights.push(`${prefix}Transportation expenses rose by ${pct}% in the last 30 days (${currencyLabel} ${Math.round(curTransport).toLocaleString()} vs ${currencyLabel} ${Math.round(prevTransport).toLocaleString()}).`);
        }

        // Unusually high transactions relative to average expense
        if (allRecentExpenses.length >= 3) {
            const txCountRes = await Transaction.aggregate([
                { $match: { ...matchStage, type: 'expense' } },
                { $group: { _id: null, avg: { $avg: '$amount' }, count: { $sum: 1 } } }
            ]);
            const avgExp = txCountRes[0]?.avg || 0;
            const outlier = allRecentExpenses.find(tx => avgExp > 0 && tx.amount >= avgExp * 2.5);
            if (outlier) {
                insights.push(`${prefix}Unusually high expense detected: "${outlier.title}" (${currencyLabel} ${outlier.amount.toLocaleString()}) vs period average of ${currencyLabel} ${Math.round(avgExp).toLocaleString()}.`);
            }
        }

        // Recurring payments detected
        if (recurringAggr[0]?.count > 0) {
            insights.push(`${prefix}Detected ${recurringAggr[0].count} recurring payments totaling ${currencyLabel} ${recurringAggr[0].total.toLocaleString()} over the last 30 days.`);
        }

        // Budget overruns
        if (activeBudgets.length > 0) {
            const budgetChecks = await Promise.all(activeBudgets.map(async (b) => {
                const agg = await Transaction.aggregate([
                    { $match: { user: req.user._id, category: b.category?._id || null, type: 'expense', date: { $gte: b.startDate, $lte: b.endDate } } },
                    { $group: { _id: null, total: { $sum: '$amount' } } }
                ]);
                const spent = agg[0]?.total || 0;
                return { name: b.name, limitAmount: b.limitAmount, spent };
            }));
            const exceededCount = budgetChecks.filter(b => b.spent >= b.limitAmount).length;
            const warningCount = budgetChecks.filter(b => b.spent < b.limitAmount && b.spent >= b.limitAmount * 0.8).length;
            if (exceededCount > 0 || warningCount > 0) {
                insights.push(`${prefix}Budget check: ${exceededCount} exceeded and ${warningCount} approaching limit across ${activeBudgets.length} active budgets.`);
            }
        }

        // Savings goal progress
        if (userGoals.length > 0) {
            const totalTarget = userGoals.reduce((s, g) => s + (g.targetAmount || 0), 0);
            const totalSaved = userGoals.reduce((s, g) => s + (g.currentAmount || 0), 0);
            const completed = userGoals.filter(g => g.currentAmount >= g.targetAmount).length;
            const goalPct = totalTarget > 0 ? Math.round((totalSaved / totalTarget) * 100) : 0;
            insights.push(`${prefix}Savings goals progress: ${goalPct}% overall (${completed}/${userGoals.length} completed, ${currencyLabel} ${totalSaved.toLocaleString()} saved).`);
        }

        // Predicted monthly expense & cash flow trend
        let predictedMonthlyExpense = 0;
        if (monthlyData.length > 0) {
            predictedMonthlyExpense = Math.round(monthlyData.reduce((s, m) => s + m.expense, 0) / monthlyData.length);
            const lastMonth = monthlyData[monthlyData.length - 1];
            const prevMonth = monthlyData.length > 1 ? monthlyData[monthlyData.length - 2] : null;
            const trendNote = prevMonth
                ? (lastMonth.income - lastMonth.expense >= prevMonth.income - prevMonth.expense ? 'improving' : 'tightening')
                : 'steady';
            insights.push(`${prefix}Predicted monthly spending is ~${currencyLabel} ${predictedMonthlyExpense.toLocaleString()} based on your ${monthlyData.length}-month history (cash flow trend: ${trendNote}).`);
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
                    topCategory,
                    predictedMonthlyExpense,
                    isDemoAnalysis: isDemoUser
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
