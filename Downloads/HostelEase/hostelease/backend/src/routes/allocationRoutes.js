const router = require('express').Router();
const ctrl = require('../controllers/allocationController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/', authorize('student'), ctrl.requestRoom);
router.get('/me', authorize('student'), ctrl.myAllocations);
router.get('/', authorize('warden', 'admin'), ctrl.listAllocations);
router.patch('/:id/allot', authorize('warden', 'admin'), ctrl.allot);
router.patch('/:id/reject', authorize('warden', 'admin'), ctrl.reject);
router.patch('/:id/cancel', authorize('student'), ctrl.cancel);
router.patch('/:id/vacate', authorize('student', 'warden', 'admin'), ctrl.vacate);

module.exports = router;
