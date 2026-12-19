const express = require('express');
const router = express.Router();
const { protect, requireAdmin } = require('../middleware/authMiddleware');
const { getAdminOverview, triggerExpiringNotifications } = require('../controllers/adminController');

router.use(protect, requireAdmin);

router.get('/overview', getAdminOverview);
router.post('/notify-expiring', triggerExpiringNotifications);

module.exports = router;
