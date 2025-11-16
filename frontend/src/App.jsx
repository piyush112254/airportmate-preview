import React, { useState, useEffect } from 'react';

const API_BASE = 'http://localhost:4000/api';

function Auth({ onAuth }) {
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [sentMsg, setSentMsg] = useState('');

  async function sendOtp(){
    const r = await fetch(API_BASE + '/send-otp', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ phone }) });
    const j = await r.json();
    if(r.ok){ setSentMsg(j.message); alert(j.message); } else alert(j.error || 'error');
  }
  async function verify(){
    const r = await fetch(API_BASE + '/verify-otp', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ phone, otp }) });
    const j = await r.json();
    if(r.ok){ onAuth(j.user); } else alert(j.error || 'verification failed');
  }

  return (<div style={{padding:20, maxWidth:520, margin:'20px auto', background:'#fff', borderRadius:8}}>
    <h3>Sign in / Verify (demo)</h3>
    <div style={{marginBottom:10}}>
      <input placeholder="+919876543210" value={phone} onChange={e=>setPhone(e.target.value)} style={{width:'100%', padding:8}} />
    </div>
    <div style={{display:'flex', gap:8}}>
      <button onClick={sendOtp}>Send OTP</button>
      <input placeholder="Enter OTP" value={otp} onChange={e=>setOtp(e.target.value)} style={{padding:8}} />
      <button onClick={verify}>Verify</button>
    </div>
    <div style={{marginTop:10, color:'#666'}}>{sentMsg}</div>
  </div>);
}

function CreateTrip({ user, onCreated }){
  const [origin, setOrigin] = useState('DEL');
  const [destination, setDestination] = useState('Pune');
  const [from, setFrom] = useState('2025-11-17T10:00');
  const [to, setTo] = useState('2025-11-17T12:00');
  const [seats, setSeats] = useState(3);
  const [fare, setFare] = useState(2500);
  const [flight, setFlight] = useState('AI011');
  const [arrival, setArrival] = useState('2025-11-17T09:40');
  async function create(){
    const body = { hostUserId: user.id, originIata: origin, originName: origin, destinationCity: destination, departWindowStart: from, departWindowEnd: to, seats, estFare: fare, hostFlight: flight, hostArrival: arrival, notes: '' };
    const r = await fetch(API_BASE + '/trips', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify(body) });
    const j = await r.json();
    if(r.ok){ alert('Trip created'); onCreated(); } else alert(j.error || 'create failed');
  }
  return (<div style={{padding:20, maxWidth:520, margin:'20px auto', background:'#fff', borderRadius:8}}>
    <h3>Create Trip</h3>
    <div style={{display:'grid', gap:8}}>
      <input value={origin} onChange={e=>setOrigin(e.target.value)} placeholder="Origin IATA e.g. DEL" />
      <input value={destination} onChange={e=>setDestination(e.target.value)} placeholder="Destination city e.g. Pune" />
      <input type="datetime-local" value={from} onChange={e=>setFrom(e.target.value)} />
      <input type="datetime-local" value={to} onChange={e=>setTo(e.target.value)} />
      <input type="number" value={seats} onChange={e=>setSeats(e.target.value)} />
      <input type="number" value={fare} onChange={e=>setFare(e.target.value)} />
      <input value={flight} onChange={e=>setFlight(e.target.value)} placeholder="Host flight" />
      <input type="datetime-local" value={arrival} onChange={e=>setArrival(e.target.value)} />
      <div><button onClick={create}>Create</button></div>
    </div>
  </div>);
}

function TripList({ user }){
  const [trips, setTrips] = useState([]);
  async function load(){
    const r = await fetch(API_BASE + '/trips');
    const j = await r.json();
    if(r.ok) setTrips(j.trips);
  }
  useEffect(()=>{ load(); }, []);
  async function join(tripId){
    const flight = prompt('Your flight number? (e.g. 6E234)');
    const arrival = prompt('Your arrival (YYYY-MM-DDTHH:MM)');
    if(!flight || !arrival) return;
    const r = await fetch(API_BASE + '/trips/' + tripId + '/join', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ userId: user.id, flightNumber: flight, arrivalTime: arrival }) });
    const j = await r.json();
    if(r.ok){ alert('Joined'); load(); } else alert(j.error||'join failed');
  }
  return (<div style={{padding:20, maxWidth:900, margin:'20px auto'}}>
    <h3>Available Trips</h3>
    {trips.length===0 && <div>No trips</div>}
    {trips.map(t=> (
      <div key={t.id} style={{padding:12, background:'#fff', marginBottom:10, borderRadius:8, display:'flex', justifyContent:'space-between'}}>
        <div>
          <div style={{fontWeight:600}}>{t.origin} → {t.destinationCity}</div>
          <div>Host: {t.host.name} · Flight: {t.host.flightNumber} · Arrival: {t.host.arrivalTime}</div>
          <div>Seats: {t.seats} · Passengers: {t.passengers.length}</div>
        </div>
        <div style={{display:'flex', gap:8}}>
          <button onClick={()=>join(t.id)}>Join</button>
        </div>
      </div>
    ))}
  </div>);
}

export default function App(){
  const [user, setUser] = useState(null);
  return (<div style={{fontFamily:'system-ui,Arial', background:'#f3f4f6', minHeight:'100vh', paddingBottom:40}}>
    <header style={{padding:20, borderBottom:'1px solid #e5e7eb', background:'#fff'}}>
      <div style={{maxWidth:900, margin:'0 auto', display:'flex', justifyContent:'space-between'}}>
        <h2>AirportRideShare — Preview</h2>
        <div>{user ? user.name : 'Not signed in'}</div>
      </div>
    </header>
    <main style={{maxWidth:900, margin:'20px auto'}}>
      {!user && <Auth onAuth={(u)=>setUser(u)} />}
      {user && <CreateTrip user={user} onCreated={()=>{}} />}
      {user && <TripList user={user} />}
    </main>
  </div>);
}
