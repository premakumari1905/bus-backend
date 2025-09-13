const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./db");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const PORT = process.env.PORT || 3000;

// Driver validation
app.post("/api/validate/driver", async (req, res) => {
  const { plateNumber } = req.body;
  const [rows] = await db.query("SELECT * FROM drivers WHERE plateNumber=?", [plateNumber]);
  if (rows.length > 0) res.json({ success: true, busId: rows[0].busId });
  else res.json({ success: false });
});

// Student validation
app.post("/api/validate/student", async (req, res) => {
  const { regNumber } = req.body;
  const [rows] = await db.query("SELECT * FROM students WHERE regNumber=?", [regNumber]);
  res.json({ success: rows.length > 0 });
});

// Get all bus stops
app.get("/api/busstops", async (req, res) => {
  const [rows] = await db.query("SELECT DISTINCT stopName FROM bus_stops");
  res.json(rows.map(r => r.stopName));
});

// Get busId for a stop
app.get("/api/busidForStop/:stopName", async (req, res) => {
  const { stopName } = req.params;
  const [rows] = await db.query("SELECT busId FROM bus_stops WHERE stopName=?", [stopName]);
  if (rows.length > 0) res.json({ busId: rows[0].busId });
  else res.json({ busId: null });
});

// Update bus location
app.put("/api/bus/:id", async (req, res) => {
  const busId = req.params.id;
  const { latitude, longitude } = req.body;
  await db.query("REPLACE INTO bus_locations(busId, latitude, longitude) VALUES (?, ?, ?)", [busId, latitude, longitude]);
  res.sendStatus(200);
});

// Get bus location
app.get("/api/bus/:id", async (req, res) => {
  const busId = req.params.id;
  const [rows] = await db.query("SELECT latitude, longitude FROM bus_locations WHERE busId=?", [busId]);
  if (rows.length > 0) res.json(rows[0]);
  else res.status(404).json({ message: "Bus not found" });
});

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
