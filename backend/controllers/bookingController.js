const pool = require('../config/db');
const { generateQRCode } = require('../utils/generateQR');

const createBooking = async (req, res) => {
  const { event_id, ticket_count } = req.body;
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const [events] = await connection.query(
      'SELECT * FROM events WHERE event_id = ? FOR UPDATE',
      [event_id]
    );
    if (events.length === 0) {
      throw new Error('Event not found');
    }

    const event = events[0];
    if (event.available_seats < ticket_count) {
      throw new Error('Not enough seats available');
    }
    if (event.status !== 'published') {
      throw new Error('Event is not available for booking');
    }

    const total_amount = event.ticket_price * ticket_count;
    const [booking] = await connection.query(
      'INSERT INTO bookings (user_id, event_id, total_amount, status) VALUES (?, ?, ?, ?)',
      [req.user.user_id, event_id, total_amount, 'pending']
    );

    // Performance Optimization: Generate QR codes in parallel using Promise.all and batch insert
    // all ticket records in a single bulk query, reducing database roundtrips from O(N) to O(1).
    const now = Date.now();
    const qrPromises = Array.from({ length: ticket_count }, (_, i) => {
      const qrData = `TICKET_${booking.insertId}_${i}_${now}`;
      return generateQRCode(qrData);
    });
    const qrCodes = await Promise.all(qrPromises);

    if (qrCodes.length > 0) {
      const ticketValues = qrCodes.map((qr_code) => [
        booking.insertId,
        event.ticket_price,
        qr_code
      ]);
      await connection.query(
        'INSERT INTO tickets (booking_id, ticket_price, qr_code) VALUES ?',
        [ticketValues]
      );
    }

    await connection.query(
      'UPDATE events SET available_seats = available_seats - ? WHERE event_id = ?',
      [ticket_count, event_id]
    );

    await connection.commit();
    res.status(201).json({
      booking_id: booking.insertId,
      total_amount,
      ticket_count,
      message: 'Booking created successfully'
    });
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    connection.release();
  }
};

const getMyBookings = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, e.title as event_title, e.event_date, e.location
       FROM bookings b
       JOIN events e ON b.event_id = e.event_id
       WHERE b.user_id = ?
       ORDER BY b.booking_date DESC`,
      [req.user.user_id]
    );
    res.json(bookings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const getBookingById = async (req, res) => {
  try {
    const [bookings] = await pool.query(
      `SELECT b.*, e.title as event_title, e.event_date, e.location, e.ticket_price
       FROM bookings b
       JOIN events e ON b.event_id = e.event_id
       WHERE b.booking_id = ? AND b.user_id = ?`,
      [req.params.id, req.user.user_id]
    );
    
    if (bookings.length === 0) {
      return res.status(404).json({ error: 'Booking not found' });
    }

    const [tickets] = await pool.query(
      'SELECT * FROM tickets WHERE booking_id = ?',
      [req.params.id]
    );

    res.json({ ...bookings[0], tickets });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

const cancelBooking = async (req, res) => {
  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    const [bookings] = await connection.query(
      'SELECT * FROM bookings WHERE booking_id = ? AND user_id = ? FOR UPDATE',
      [req.params.id, req.user.user_id]
    );
    
    if (bookings.length === 0) {
      throw new Error('Booking not found');
    }

    const booking = bookings[0];
    if (booking.status === 'cancelled') {
      throw new Error('Booking already cancelled');
    }

    await connection.query(
      'UPDATE bookings SET status = ? WHERE booking_id = ?',
      ['cancelled', req.params.id]
    );

    const [tickets] = await connection.query(
      'SELECT COUNT(*) as count FROM tickets WHERE booking_id = ?',
      [req.params.id]
    );
    const ticketCount = tickets[0].count;

    await connection.query(
      'UPDATE events SET available_seats = available_seats + ? WHERE event_id = ?',
      [ticketCount, booking.event_id]
    );

    await connection.commit();
    res.json({ message: 'Booking cancelled successfully' });
  } catch (err) {
    await connection.rollback();
    res.status(500).json({ error: err.message });
  } finally {
    connection.release();
  }
};

module.exports = { createBooking, getMyBookings, getBookingById, cancelBooking };
