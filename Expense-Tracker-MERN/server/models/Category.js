const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  icon: {
    type: String,
    default: 'LayoutDashboard'
  },
  color: {
    type: String,
    default: '#8b5cf6'
  }
}, { timestamps: true });

module.exports = mongoose.model('Category', categorySchema);
