const router = require('express').Router();
const { getStats } = require('../controllers/statsController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', protect, authorize('warden', 'admin'), getStats);

module.exports = router;
