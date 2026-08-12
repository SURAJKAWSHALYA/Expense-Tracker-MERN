const Goal = require('../models/Goal');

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
        res.status(201).json({ success: true, data: goal });
    } catch (error) {
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

module.exports = { getGoals, createGoal };
