const mongoose = require('mongoose');

const budgetSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  category: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Category',
    required: true
  },
  limitAmount: {
    type: Number,
    required: true
  },
  monthYear: {
    type: String, // Format: 'YYYY-MM'
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Budget', budgetSchema);
