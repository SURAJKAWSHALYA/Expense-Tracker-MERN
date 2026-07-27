const mongoose = require('mongoose');
const Transaction = require('./models/Transaction');
require('dotenv').config();

mongoose.connect(process.env.MONGO_URI).then(async () => {
  try {
    const summary = await Transaction.aggregate([
      { 
        $group: {
          _id: '$type',
          totalAmount: { $sum: '$amount' }
        }
      }
    ]);
    console.log('Summary:', summary);
  } catch(e) {
    console.error('Agg error:', e);
  }
  process.exit(0);
}).catch(console.error);
