const pool = require('../config/db');

const getUsers = async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT user_id, email, first_name, last_name, role, phone, created_at FROM users ORDER BY created_at DESC'
    );
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const updateUserRole = async (req, res) => {
  const { role } = req.body;
  
  try {
    if (!['attendee', 'organizer', 'admin'].includes(role)) {
      return res.status(400).json({ error: 'Invalid role' });
    }

    await pool.query('UPDATE users SET role = ? WHERE user_id = ?', [role, req.params.id]);
    res.json({ message: 'User role updated successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, u.first_name, u.last_name, u.email, e.title as event_title
       FROM bookings b
       JOIN users u ON b.user_id = u.user_id
       JOIN events e ON b.event_id = e.event_id
       ORDER BY b.booking_date DESC`
    );
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getReports = async (req, res) => {
  try {
    const [totalUsers] = await pool.query('SELECT COUNT(*) as count FROM users');
    const [totalEvents] = await pool.query('SELECT COUNT(*) as count FROM events');
    const [totalBookings] = await pool.query('SELECT COUNT(*) as count FROM bookings');
    
    const [revenue] = await pool.query(
      `SELECT SUM(p.amount) as total_revenue
       FROM payments p
       WHERE p.status = 'paid'`
    );

    const [eventRevenue] = await pool.query(
      `SELECT e.title, COUNT(b.booking_id) as total_bookings, SUM(p.amount) as revenue
       FROM events e
       LEFT JOIN bookings b ON e.event_id = b.event_id AND b.status = 'confirmed'
       LEFT JOIN payments p ON b.booking_id = p.booking_id AND p.status = 'paid'
       GROUP BY e.event_id
       ORDER BY revenue DESC`
    );

    res.json({
      summary: {
        total_users: totalUsers[0].count,
        total_events: totalEvents[0].count,
        total_bookings: totalBookings[0].count,
        total_revenue: revenue[0].total_revenue || 0
      },
      event_revenue: eventRevenue
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getUsers, updateUserRole, getBookings, getReports };
