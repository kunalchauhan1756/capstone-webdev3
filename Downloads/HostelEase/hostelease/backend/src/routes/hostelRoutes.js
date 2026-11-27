const router = require('express').Router();
const ctrl = require('../controllers/hostelController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getHostels);
router.post('/', authorize('warden', 'admin'), ctrl.createHostel);
router.patch('/:id', authorize('warden', 'admin'), ctrl.updateHostel);
router.delete('/:id', authorize('warden', 'admin'), ctrl.deleteHostel);

module.exports = router;
