const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./models/User');
const Category = require('./models/Category');
const Budget = require('./models/Budget');
const Goal = require('./models/Goal');
const Transaction = require('./models/Transaction');

const seedDemoData = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Find user by email
        const email = process.argv[2];
        if (!email) {
            console.error('Please provide an email: node seedDemoData.js <email>');
            process.exit(1);
        }

        const user = await User.findOne({ email });
        if (!user) {
            console.error(`User with email ${email} not found.`);
            process.exit(1);
        }

        const userId = user._id;

        // Clear existing data for this user
        await Category.deleteMany({ user: userId });
        await Budget.deleteMany({ user: userId });
        await Goal.deleteMany({ user: userId });
        await Transaction.deleteMany({ user: userId });
        console.log('Cleared existing data for user');

        // Create Categories
        const cats = await Category.insertMany([
            { user: userId, name: 'Groceries', color: '#10b981', icon: 'ShoppingBag' },
            { user: userId, name: 'Transport', color: '#3b82f6', icon: 'Car' },
            { user: userId, name: 'Entertainment', color: '#8b5cf6', icon: 'Film' },
            { user: userId, name: 'Utilities', color: '#f59e0b', icon: 'Zap' },
            { user: userId, name: 'Salary', color: '#22c55e', icon: 'Briefcase' }
        ]);
        console.log('Created categories');

        const catMap = {};
        cats.forEach(c => catMap[c.name] = c._id);

        // Create Budgets
        await Budget.insertMany([
            { user: userId, name: 'Monthly Groceries', category: catMap['Groceries'], limitAmount: 500, spent: 320, period: 'monthly', startDate: new Date('2024-08-01'), endDate: new Date('2024-08-31'), alertPercentage: 80 },
            { user: userId, name: 'Entertainment Budget', category: catMap['Entertainment'], limitAmount: 200, spent: 180, period: 'monthly', startDate: new Date('2024-08-01'), endDate: new Date('2024-08-31'), alertPercentage: 75 },
            { user: userId, name: 'Transport Budget', category: catMap['Transport'], limitAmount: 150, spent: 45, period: 'monthly', startDate: new Date('2024-08-01'), endDate: new Date('2024-08-31'), alertPercentage: 90 }
        ]);
        console.log('Created budgets');

        // Create Goals
        await Goal.insertMany([
            { user: userId, name: 'New Laptop', targetAmount: 2000, currentAmount: 850, deadline: new Date('2024-12-31'), description: 'MacBook Pro M3', icon: 'Laptop' },
            { user: userId, name: 'Vacation', targetAmount: 1500, currentAmount: 1500, deadline: new Date('2024-07-01'), description: 'Trip to Bali', icon: 'Plane' }
        ]);
        console.log('Created goals');

        // Create Transactions (Past 30 days)
        const transactions = [];
        const now = new Date();
        
        // Income
        transactions.push({ user: userId, title: 'August Salary', amount: 4500, type: 'income', category: catMap['Salary'], date: new Date(now.getFullYear(), now.getMonth(), 1) });
        transactions.push({ user: userId, title: 'Freelance Work', amount: 800, type: 'income', category: catMap['Salary'], date: new Date(now.getFullYear(), now.getMonth(), 15) });

        // Expenses
        for (let i = 0; i < 20; i++) {
            const date = new Date(now);
            date.setDate(date.getDate() - Math.floor(Math.random() * 30));
            
            const randomCat = ['Groceries', 'Transport', 'Entertainment', 'Utilities'][Math.floor(Math.random() * 4)];
            let amount = Math.floor(Math.random() * 100) + 10;
            if (randomCat === 'Groceries') amount += 50;

            transactions.push({
                user: userId,
                title: `${randomCat} expense`,
                amount,
                type: 'expense',
                category: catMap[randomCat],
                date
            });
        }

        await Transaction.insertMany(transactions);
        console.log('Created transactions');

        console.log('Demo data seeded successfully!');
        process.exit(0);
    } catch (err) {
        console.error(err);
        process.exit(1);
    }
};

seedDemoData();
