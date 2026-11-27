const router = require('express').Router();
const ctrl = require('../controllers/roomController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);
router.get('/', ctrl.getRooms);
router.post('/', authorize('warden', 'admin'), ctrl.createRoom);
router.patch('/:id', authorize('warden', 'admin'), ctrl.updateRoom);
router.delete('/:id', authorize('warden', 'admin'), ctrl.deleteRoom);

module.exports = router;
