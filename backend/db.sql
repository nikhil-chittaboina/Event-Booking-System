-- Create the database if it doesn't exist
CREATE DATABASE IF NOT EXISTS event_booking_system;

-- Use the new database
USE event_booking_system;

-- Drop tables if they exist to start fresh
DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS events;

-- Create the 'events' table
CREATE TABLE events (
    id VARCHAR(255) PRIMARY KEY,
    organizer_id VARCHAR(255) NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    date DATE NOT NULL,
    time TIME NOT NULL,
    venue VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    capacity INT NOT NULL,
    tickets_sold INT DEFAULT 0,
    image VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create the 'bookings' table
CREATE TABLE bookings (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    event_id VARCHAR(255) NOT NULL,
    quantity INT NOT NULL,
    total_amount DECIMAL(10, 2) NOT NULL,
    booking_reference VARCHAR(255) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
);

-- Insert some initial data into the 'events' table
INSERT INTO events (id, organizer_id, title, description, date, time, venue, price, capacity, tickets_sold, image) VALUES
('evt1', 'organizer1', 'Tech Conference 2024', 'A two-day conference on the latest trends in technology and software development.', '2025-09-15', '09:00:00', 'Convention Center', 150.00, 500, 120, 'https://placehold.co/600x400/2952A3/FFFFFF?text=Tech+Conference'),
('evt2', 'organizer2', 'Music Festival', 'Enjoy a weekend of live music with various artists and food stalls.', '2025-10-05', '18:00:00', 'City Park', 50.00, 200, 55, 'https://placehold.co/600x400/8B5CF6/FFFFFF?text=Music+Festival'),
('evt3', 'organizer1', 'Art Exhibition', 'A showcase of local artists and their incredible work.', '2025-08-20', '11:00:00', 'Gallery Hall', 25.00, 100, 80, 'https://placehold.co/600x400/0891B2/FFFFFF?text=Art+Exhibition');
