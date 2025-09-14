// index.js
const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { Pool } = require('pg');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// Database pool
const pool = new Pool({
    user: 'postgres',       // change if needed
    host: 'localhost',
    database: 'busapp',
    password: 'prema',      // change if needed
    port: 5432,
});

// ======================= AUTH APIs =======================

// Student validation
app.post('/api/validate/student', async (req, res) => {
    const { regNumber } = req.body;
    try {
        const result = await pool.query(
            'SELECT * FROM students WHERE regnumber = $1',
            [regNumber]
        );
        if (result.rows.length > 0) {
            res.json({ success: true });
        } else {
            res.json({ success: false });
        }
    } catch (err) {
        console.error('Error validating student:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Driver validation (using plateNumber from Android app)
app.post('/api/validate/driver', async (req, res) => {
    const { plateNumber } = req.body;
    try {
        const result = await pool.query(
            'SELECT * FROM drivers WHERE platenumber = $1',
            [plateNumber]
        );
        if (result.rows.length > 0) {
            res.json({ success: true, busId: result.rows[0].bus_id });
        } else {
            res.json({ success: false });
        }
    } catch (err) {
        console.error('Error validating driver:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// ======================= BUS LOCATION APIs =======================

// Update bus location
app.put('/api/bus/:id', async (req, res) => {
    const { id } = req.params;
    const { latitude, longitude } = req.body;
    try {
        await pool.query(
            'INSERT INTO bus_locations (bus_id, latitude, longitude, updated_at) VALUES ($1, $2, $3, NOW())',
            [id, latitude, longitude]
        );
        res.json({ success: true });
    } catch (err) {
        console.error('Error updating bus location:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Get latest bus location
app.get('/api/bus/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await pool.query(
            'SELECT * FROM bus_locations WHERE bus_id = $1 ORDER BY updated_at DESC LIMIT 1',
            [id]
        );
        if (result.rows.length > 0) {
            res.json({
                latitude: result.rows[0].latitude,
                longitude: result.rows[0].longitude,
                updatedAt: result.rows[0].updated_at
            });
        } else {
            res.status(404).json({ error: 'Bus not found' });
        }
    } catch (err) {
        console.error('Error fetching bus location:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// ======================= BUS STOPS APIs =======================

// Get all bus stops
app.get('/api/busstops', async (req, res) => {
    try {
        const result = await pool.query('SELECT stop_name FROM bus_stops');
        res.json(result.rows.map(r => r.stop_name));
    } catch (err) {
        console.error('Error fetching bus stops:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// Get busId for a stop
app.get('/api/busidForStop/:stopName', async (req, res) => {
    const { stopName } = req.params;
    try {
        const result = await pool.query(
            'SELECT bus_id FROM bus_stops WHERE stop_name = $1',
            [stopName]
        );
        if (result.rows.length > 0) {
            res.json({ busId: result.rows[0].bus_id });
        } else {
            res.status(404).json({ error: 'Stop not found' });
        }
    } catch (err) {
        console.error('Error fetching busId for stop:', err);
        res.status(500).json({ error: 'Database error' });
    }
});

// ======================= START SERVER =======================
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
