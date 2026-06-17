const express = require('express');
const router = express.Router();
const { getUsers, updateUserRole, getBookings, getReports } = require('../controllers/adminController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

router.get('/users', authMiddleware, roleMiddleware(['admin']), getUsers);
router.put('/users/:id/role', authMiddleware, roleMiddleware(['admin']), updateUserRole);
router.get('/bookings', authMiddleware, roleMiddleware(['admin']), getBookings);
router.get('/reports', authMiddleware, roleMiddleware(['admin']), getReports);

module.exports = router;
