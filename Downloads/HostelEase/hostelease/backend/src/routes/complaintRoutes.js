const router = require('express').Router();
const ctrl = require('../controllers/complaintController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.post('/', authorize('student'), ctrl.createComplaint);
router.get('/me', authorize('student'), ctrl.myComplaints);
router.get('/', authorize('warden', 'admin'), ctrl.listComplaints);
router.patch('/:id', authorize('warden', 'admin'), ctrl.updateComplaint);

module.exports = router;
