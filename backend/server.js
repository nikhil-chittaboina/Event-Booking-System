// Import necessary modules
const express = require('express');
const mysql = require('mysql2/promise'); // Using promise-based version for async/await
const cors = require('cors');

// Create the Express app
const app = express();
const port = 3000;

// Middleware
app.use(cors()); // Enable CORS for all routes
app.use(express.json()); // Parse incoming JSON requests

// MySQL connection pool
const dbConfig = {
    host: 'localhost',
    user: 'root',      // Replace with your MySQL username
    password: '',      // Replace with your MySQL password
    database: 'event_booking_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};
const pool = mysql.createPool(dbConfig);

// Test the database connection on startup
async function testDbConnection() {
    try {
        const connection = await pool.getConnection();
        console.log('Successfully connected to MySQL database!');
        connection.release();
    } catch (err) {
        console.error('Error connecting to the database:', err.stack);
        process.exit(1); // Exit the process if the database connection fails
    }
}
testDbConnection();

// --- API Routes for Events ---

// GET all events
app.get('/api/events', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM events');
        res.json(rows);
    } catch (err) {
        console.error('Error fetching events:', err);
        res.status(500).json({ error: 'Failed to fetch events' });
    }
});

// POST a new event
app.post('/api/events', async (req, res) => {
    const { id, organizer_id, title, description, date, time, venue, price, capacity, image } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO events (id, organizer_id, title, description, date, time, venue, price, capacity, image) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
            [id, organizer_id, title, description, date, time, venue, price, capacity, image]
        );
        res.status(201).json({ message: 'Event created successfully', eventId: id });
    } catch (err) {
        console.error('Error creating event:', err);
        res.status(500).json({ error: 'Failed to create event' });
    }
});

// DELETE an event
app.delete('/api/events/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const [result] = await pool.query('DELETE FROM events WHERE id = ?', [id]);
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json({ message: 'Event deleted successfully' });
    } catch (err) {
        console.error('Error deleting event:', err);
        res.status(500).json({ error: 'Failed to delete event' });
    }
});

// --- API Routes for Bookings ---

// GET bookings for a specific user
app.get('/api/bookings/:userId', async (req, res) => {
    const { userId } = req.params;
    try {
        const [rows] = await pool.query('SELECT * FROM bookings WHERE user_id = ?', [userId]);
        res.json(rows);
    } catch (err) {
        console.error('Error fetching bookings:', err);
        res.status(500).json({ error: 'Failed to fetch bookings' });
    }
});

// POST a new booking
app.post('/api/bookings', async (req, res) => {
    const { id, user_id, event_id, quantity, total_amount, booking_reference } = req.body;
    try {
        await pool.query('START TRANSACTION');

        // Check for available tickets
        const [eventRows] = await pool.query('SELECT capacity, tickets_sold FROM events WHERE id = ? FOR UPDATE', [event_id]);
        const event = eventRows[0];

        if (!event || event.capacity - event.tickets_sold < quantity) {
            await pool.query('ROLLBACK');
            return res.status(400).json({ error: 'Not enough tickets available' });
        }

        // Insert the new booking
        await pool.query(
            'INSERT INTO bookings (id, user_id, event_id, quantity, total_amount, booking_reference) VALUES (?, ?, ?, ?, ?, ?)',
            [id, user_id, event_id, quantity, total_amount, booking_reference]
        );

        // Update the tickets_sold count
        await pool.query('UPDATE events SET tickets_sold = tickets_sold + ? WHERE id = ?', [quantity, event_id]);

        await pool.query('COMMIT');
        res.status(201).json({ message: 'Booking successful', bookingId: id });

    } catch (err) {
        await pool.query('ROLLBACK');
        console.error('Error creating booking:', err);
        res.status(500).json({ error: 'Failed to create booking' });
    }
});

// Start the server
app.listen(port, () => {
    console.log(`Server running at http://localhost:${port}`);
});
