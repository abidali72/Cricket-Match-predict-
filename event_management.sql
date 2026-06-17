CREATE DATABASE IF NOT EXISTS event_management;
USE event_management;

-- ==================== USERS ====================
CREATE TABLE users (
    user_id INT PRIMARY KEY AUTO_INCREMENT,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    role ENUM('attendee', 'organizer', 'admin') NOT NULL DEFAULT 'attendee',
    phone VARCHAR(20),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ==================== CATEGORIES ====================
CREATE TABLE categories (
    category_id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- ==================== EVENTS ====================
CREATE TABLE events (
    event_id INT PRIMARY KEY AUTO_INCREMENT,
    organizer_id INT NOT NULL,
    category_id INT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_date DATETIME NOT NULL,
    location VARCHAR(255) NOT NULL,
    ticket_price DECIMAL(10, 2) NOT NULL CHECK (ticket_price >= 0),
    seat_limit INT NOT NULL CHECK (seat_limit > 0),
    available_seats INT NOT NULL CHECK (available_seats >= 0),
    status ENUM('draft', 'published', 'cancelled', 'completed') NOT NULL DEFAULT 'draft',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (organizer_id) REFERENCES users(user_id) ON DELETE RESTRICT,
    FOREIGN KEY (category_id) REFERENCES categories(category_id) ON DELETE SET NULL,
    CHECK (available_seats <= seat_limit),
    CHECK (event_date > CURRENT_TIMESTAMP)
);

DELIMITER $$
CREATE TRIGGER before_event_insert
BEFORE INSERT ON events
FOR EACH ROW
BEGIN
    IF NEW.available_seats IS NULL THEN
        SET NEW.available_seats = NEW.seat_limit;
    END IF;
END$$
DELIMITER ;

-- ==================== BOOKINGS ====================
CREATE TABLE bookings (
    booking_id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    event_id INT NOT NULL,
    booking_date DATETIME DEFAULT CURRENT_TIMESTAMP,
    total_amount DECIMAL(10, 2) NOT NULL CHECK (total_amount >= 0),
    status ENUM('pending', 'confirmed', 'cancelled') NOT NULL DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
    FOREIGN KEY (event_id) REFERENCES events(event_id) ON DELETE CASCADE
);

-- ==================== TICKETS ====================
CREATE TABLE tickets (
    ticket_id INT PRIMARY KEY AUTO_INCREMENT,
    booking_id INT NOT NULL,
    ticket_price DECIMAL(10, 2) NOT NULL CHECK (ticket_price >= 0),
    qr_code VARCHAR(255) UNIQUE,
    seat_number VARCHAR(50),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);

-- ==================== PAYMENTS ====================
CREATE TABLE payments (
    payment_id INT PRIMARY KEY AUTO_INCREMENT,
    booking_id INT NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL CHECK (amount >= 0),
    payment_method VARCHAR(50) NOT NULL,
    status ENUM('pending', 'paid', 'failed') NOT NULL DEFAULT 'pending',
    transaction_id VARCHAR(255) UNIQUE,
    payment_date DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE
);

-- ==================== INDEXES ====================
CREATE INDEX idx_events_organizer ON events(organizer_id);
CREATE INDEX idx_events_category ON events(category_id);
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_bookings_user ON bookings(user_id);
CREATE INDEX idx_bookings_event ON bookings(event_id);
CREATE INDEX idx_tickets_booking ON tickets(booking_id);
CREATE INDEX idx_payments_status ON payments(status);

-- ==================== SAMPLE DATA ====================
INSERT INTO categories (name, description) VALUES
('Music', 'Concerts and music festivals'),
('Sports', 'Sporting events and tournaments'),
('Tech', 'Technology conferences'),
('Art', 'Art exhibitions and workshops');

INSERT INTO users (email, password_hash, first_name, last_name, role, phone) VALUES
('admin@event.com', '$2b$10$rG8xGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGx', 'Admin', 'User', 'admin', '1234567890'),
('organizer@event.com', '$2b$10$rG8xGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGx', 'Organizer', 'One', 'organizer', '2345678901'),
('attendee1@event.com', '$2b$10$rG8xGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGxGx', 'Attendee', 'One', 'attendee', '3456789012');

INSERT INTO events (organizer_id, category_id, title, description, event_date, location, ticket_price, seat_limit, available_seats, status) VALUES
(2, 3, 'Node.js Conference 2026', 'Annual developer conference', '2026-06-15 09:00:00', 'Convention Center, NY', 150.00, 500, 500, 'published'),
(2, 1, 'Summer Music Festival', 'Outdoor music event', '2026-07-20 14:00:00', 'Central Park, NY', 80.00, 1000, 1000, 'published');

INSERT INTO bookings (user_id, event_id, total_amount, status) VALUES
(3, 1, 300.00, 'confirmed'),
(3, 2, 160.00, 'pending');

INSERT INTO tickets (booking_id, ticket_price, qr_code, seat_number) VALUES
(1, 150.00, 'QR_NODE_001', 'A12'),
(1, 150.00, 'QR_NODE_002', 'A13'),
(2, 80.00, 'QR_MUSIC_001', 'C10'),
(2, 80.00, 'QR_MUSIC_002', 'C11');

INSERT INTO payments (booking_id, amount, payment_method, status, transaction_id, payment_date) VALUES
(1, 300.00, 'credit_card', 'paid', 'TXN_001', '2026-04-29 10:00:00'),
(2, 160.00, 'credit_card', 'pending', 'TXN_002', NULL);