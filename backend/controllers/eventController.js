const pool = require('../config/db');

const getEvents = async (req, res) => {
  try {
    const { search, category_id, date_from, date_to } = req.query;
    let query = `
      SELECT e.*, c.name as category_name, u.first_name as organizer_first_name, u.last_name as organizer_last_name
      FROM events e
      LEFT JOIN categories c ON e.category_id = c.category_id
      LEFT JOIN users u ON e.organizer_id = u.user_id
      WHERE e.status = 'published'
    `;
    const params = [];

    if (search) {
      query += ' AND (e.title LIKE ? OR e.description LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (category_id) {
      query += ' AND e.category_id = ?';
      params.push(category_id);
    }
    if (date_from) {
      query += ' AND e.event_date >= ?';
      params.push(date_from);
    }
    if (date_to) {
      query += ' AND e.event_date <= ?';
      params.push(date_to);
    }

    query += ' ORDER BY e.event_date ASC';
    const [events] = await pool.query(query, params);
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getEventById = async (req, res) => {
  try {
    const [events] = await pool.query(
      `SELECT e.*, c.name as category_name, u.first_name, u.last_name 
       FROM events e
       LEFT JOIN categories c ON e.category_id = c.category_id
       LEFT JOIN users u ON e.organizer_id = u.user_id
       WHERE e.event_id = ?`,
      [req.params.id]
    );
    
    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    res.json(events[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const createEvent = async (req, res) => {
  const { title, description, event_date, location, ticket_price, seat_limit, category_id } = req.body;
  
  try {
    const [result] = await pool.query(
      `INSERT INTO events (organizer_id, category_id, title, description, event_date, location, ticket_price, seat_limit, available_seats)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.user_id, category_id, title, description, event_date, location, ticket_price, seat_limit, seat_limit]
    );
    res.status(201).json({ event_id: result.insertId, message: 'Event created successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateEvent = async (req, res) => {
  const { title, description, event_date, location, ticket_price, seat_limit, category_id, status } = req.body;
  
  try {
    const [events] = await pool.query('SELECT * FROM events WHERE event_id = ?', [req.params.id]);
    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    if (events[0].organizer_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to update this event' });
    }

    await pool.query(
      `UPDATE events SET title = ?, description = ?, event_date = ?, location = ?, ticket_price = ?, seat_limit = ?, category_id = ?, status = ?
       WHERE event_id = ?`,
      [title, description, event_date, location, ticket_price, seat_limit, category_id, status, req.params.id]
    );
    res.json({ message: 'Event updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const deleteEvent = async (req, res) => {
  try {
    const [events] = await pool.query('SELECT * FROM events WHERE event_id = ?', [req.params.id]);
    if (events.length === 0) {
      return res.status(404).json({ error: 'Event not found' });
    }
    if (events[0].organizer_id !== req.user.user_id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to delete this event' });
    }

    await pool.query('DELETE FROM events WHERE event_id = ?', [req.params.id]);
    res.json({ message: 'Event deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getMyEvents = async (req, res) => {
  try {
    const [events] = await pool.query(
      'SELECT * FROM events WHERE organizer_id = ? ORDER BY event_date DESC',
      [req.user.user_id]
    );
    res.json(events);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getEvents, getEventById, createEvent, updateEvent, deleteEvent, getMyEvents };
