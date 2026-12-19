const Goal = require('../models/Goal');
const { notifyGoalEvent } = require('../services/notificationService');

const getGoals = async (req, res) => {
    try {
        const goals = await Goal.find({ user: req.user.id });
        res.status(200).json({ success: true, data: goals });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const createGoal = async (req, res) => {
    try {
        const goal = await Goal.create({ ...req.body, user: req.user.id });
        await notifyGoalEvent(req.user._id, 'created', goal, req.user.currency);
        res.status(201).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const updateGoal = async (req, res) => {
    try {
        let goal = await Goal.findById(req.params.id);
        if (!goal) return res.status(404).json({ message: 'Goal not found' });
        if (goal.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

        const previousAmount = goal.currentAmount;
        goal = await Goal.findByIdAndUpdate(req.params.id, req.body, { new: true });
        if (goal.currentAmount !== previousAmount || goal.currentAmount >= goal.targetAmount) {
            await notifyGoalEvent(req.user._id, 'progress', goal, req.user.currency);
        }
        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const deleteGoal = async (req, res) => {
    try {
        const goal = await Goal.findById(req.params.id);
        if (!goal) return res.status(404).json({ message: 'Goal not found' });
        if (goal.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

        await goal.deleteOne();
        res.status(200).json({ success: true, message: 'Goal deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

const addMoney = async (req, res) => {
    try {
        const { amount } = req.body;
        if (!amount || isNaN(amount)) {
            return res.status(400).json({ message: 'Valid amount is required' });
        }

        let goal = await Goal.findById(req.params.id);
        if (!goal) return res.status(404).json({ message: 'Goal not found' });
        if (goal.user.toString() !== req.user.id) return res.status(401).json({ message: 'Not authorized' });

        goal.currentAmount += Number(amount);
        await goal.save();

        await notifyGoalEvent(req.user._id, 'progress', goal, req.user.currency);

        res.status(200).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { getGoals, createGoal, updateGoal, deleteGoal, addMoney };
