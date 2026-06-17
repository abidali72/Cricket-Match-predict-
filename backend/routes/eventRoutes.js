const express = require('express');
const router = express.Router();
const { getEvents, getEventById, createEvent, updateEvent, deleteEvent, getMyEvents } = require('../controllers/eventController');
const authMiddleware = require('../middlewares/authMiddleware');
const roleMiddleware = require('../middlewares/roleMiddleware');

router.get('/', getEvents);
router.get('/my-events', authMiddleware, roleMiddleware(['organizer', 'admin']), getMyEvents);
router.get('/:id', getEventById);
router.post('/', authMiddleware, roleMiddleware(['organizer', 'admin']), createEvent);
router.put('/:id', authMiddleware, roleMiddleware(['organizer', 'admin']), updateEvent);
router.delete('/:id', authMiddleware, roleMiddleware(['organizer', 'admin']), deleteEvent);

module.exports = router;
