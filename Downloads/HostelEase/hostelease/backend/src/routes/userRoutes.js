const router = require('express').Router();
const ctrl = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin')); // RBAC: admin only
router.post('/warden', ctrl.createWarden);
router.get('/', ctrl.listUsers);

module.exports = router;
