// Minimal Express backend for AirportRideShare preview
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const { v4: uuidv4 } = require('uuid');

const app = express();
app.use(cors());
app.use(bodyParser.json());

// In-memory stores (demo only)
const otps = {}; // phone -> { otp, expiresAt }
const users = {}; // userId -> user
const phoneToUser = {}; // phone -> userId
const trips = {}; // tripId -> trip

// util
function nowPlusMinutes(m){ return Date.now() + m*60*1000; }

// send OTP (mock)
app.post('/api/send-otp', (req, res) => {
  const { phone } = req.body;
  if (!phone) return res.status(400).json({ error: 'phone required' });
  const otp = Math.floor(100000 + Math.random()*900000).toString();
  otps[phone] = { otp, expiresAt: nowPlusMinutes(5) };
  console.log('[MOCK OTP]', phone, otp);
  return res.json({ ok: true, message: 'Mock OTP sent (check backend logs). Use OTP: ' + otp });
});

// verify OTP (mock)
app.post('/api/verify-otp', (req, res) => {
  const { phone, otp } = req.body;
  if (!phone || !otp) return res.status(400).json({ error: 'phone and otp required' });
  const rec = otps[phone];
  if (!rec) return res.status(400).json({ error: 'otp not found or expired' });
  if (Date.now() > rec.expiresAt) { delete otps[phone]; return res.status(400).json({ error: 'otp expired' }); }
  if (rec.otp !== otp) return res.status(400).json({ error: 'invalid otp' });
  // create or return user
  let userId = phoneToUser[phone];
  if (!userId){
    userId = uuidv4();
    const user = { id: userId, name: 'User-' + phone.slice(-4), phone, emailVerified: false, phoneVerified: true, aadhaarVerified: false };
    users[userId] = user;
    phoneToUser[phone] = userId;
  } else {
    users[userId].phoneVerified = true;
  }
  delete otps[phone];
  return res.json({ ok: true, user: users[userId] });
});

// basic user update (Aadhaar mocked)
app.post('/api/verify-aadhaar', (req, res) => {
  const { userId, aadhaar } = req.body;
  if (!userId || !aadhaar) return res.status(400).json({ error: 'userId and aadhaar required' });
  if (!users[userId]) return res.status(404).json({ error: 'user not found' });
  // demo: accept if 12 digits
  if (!/^\d{12}$/.test(aadhaar)) return res.status(400).json({ error: 'aadhaar must be 12 digits (demo)' });
  users[userId].aadhaarVerified = true;
  return res.json({ ok: true, user: users[userId] });
});

// trips endpoints (CRUD minimal)
app.post('/api/trips', (req, res) => {
  const { hostUserId, originIata, originName, destinationCity, departWindowStart, departWindowEnd, seats, estFare, hostFlight, hostArrival, notes } = req.body;
  if (!hostUserId || !users[hostUserId]) return res.status(400).json({ error: 'valid hostUserId required' });
  const id = uuidv4();
  const trip = {
    id, hostUserId, originIata, originName, destinationCity, departWindowStart, departWindowEnd, seats: seats||1, estFare: estFare||0, host: { id: hostUserId, name: users[hostUserId].name, flightNumber: hostFlight, arrivalTime: hostArrival }, passengers: [], notes: notes||'', createdAt: Date.now()
  };
  trips[id] = trip;
  return res.json({ ok: true, trip });
});

app.get('/api/trips', (req, res) => {
  // simple search by airport and destination (case-insensitive)
  const { airport, destination } = req.query;
  let results = Object.values(trips);
  if (airport) results = results.filter(t => t.originIata === airport);
  if (destination) results = results.filter(t => t.destinationCity && t.destinationCity.toLowerCase().includes(destination.toLowerCase()));
  return res.json({ ok: true, trips: results });
});

app.post('/api/trips/:id/join', (req, res) => {
  const { id } = req.params;
  const { userId, flightNumber, arrivalTime } = req.body;
  if (!trips[id]) return res.status(404).json({ error: 'trip not found' });
  if (!userId || !users[userId]) return res.status(400).json({ error: 'valid userId required' });
  trips[id].passengers.push({ id: userId, name: users[userId].name, flightNumber, arrivalTime });
  return res.json({ ok: true, trip: trips[id] });
});

app.get('/api/health', (req, res) => res.json({ ok: true }));

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log('Preview backend running on port', PORT));
