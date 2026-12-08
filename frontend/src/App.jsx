
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5001/api/v1";

function App() {
  const [token, setToken] = useState(localStorage.getItem("token") || "");
  const [user, setUser] = useState(null);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
  const [mode, setMode] = useState("login");
  const [message, setMessage] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    phone: ""
  });

  const [booking, setBooking] = useState({
    doctorId: "",
    date: "",
    timeSlot: "09:00",
    visitType: "in-person"
  });

  const headers = {
    Authorization: `Bearer ${token}`
  };

  const loadDoctors = async () => {
    try {
      const res = await axios.get(`${API}/doctors`);
      setDoctors(res.data.doctors);
    } catch {
      setMessage("Unable to load doctors");
    }
  };

  const loadAppointments = async () => {
    if (!token) return;
    try {
      const res = await axios.get(`${API}/appointments/my`, { headers });
      setAppointments(res.data.appointments);
    } catch {
      setMessage("Unable to load appointments");
    }
  };

  useEffect(() => {
    loadDoctors();
  }, []);

  useEffect(() => {
    loadAppointments();
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setMessage("");

    try {
      const endpoint = mode === "login" ? "login" : "register";
      const res = await axios.post(`${API}/auth/${endpoint}`, form);

      if (mode === "register") {
        setMessage("Registration successful! Please login.");
        setMode("login");
      } else {
        localStorage.setItem("token", res.data.token);
        setToken(res.data.token);
        setUser(res.data.user);
        setMessage("Login successful!");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Authentication failed");
    }
  };

  const bookAppointment = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${API}/appointments`, booking, { headers });
      setMessage("Appointment booked successfully!");
      loadAppointments();
    } catch (error) {
      setMessage(error.response?.data?.message || "Booking failed");
    }
  };

  const cancelAppointment = async (id) => {
    try {
      await axios.patch(`${API}/appointments/${id}/cancel`, {}, { headers });
      setMessage("Appointment cancelled!");
      loadAppointments();
    } catch (error) {
      setMessage(error.response?.data?.message || "Cancellation failed");
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    setToken("");
    setUser(null);
    setAppointments([]);
    setMessage("Logged out successfully");
  };

  return (
    <div className="app">
      <header>
        <h1>🏥 MediSlot</h1>
        <p>Clinic Appointment Booking System</p>
        {token && <button onClick={logout}>Logout</button>}
      </header>

      <main>
        {message && <div className="message">{message}</div>}

        {!token ? (
          <section className="panel auth">
            <h2>{mode === "login" ? "Patient Login" : "Create Account"}</h2>

            <form onSubmit={handleAuth}>
              {mode === "register" && (
                <>
                  <input
                    placeholder="Full Name"
                    required
                    value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                  />
                  <input
                    placeholder="10 digit Phone"
                    required
                    value={form.phone}
                    onChange={e => setForm({...form, phone: e.target.value})}
                  />
                </>
              )}

              <input
                type="email"
                placeholder="Email Address"
                required
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
              />

              <input
                type="password"
                placeholder="Password"
                required
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
              />

              <button type="submit">
                {mode === "login" ? "Login" : "Register"}
              </button>
            </form>

            <p>
              {mode === "login" ? "New patient?" : "Already registered?"}
              <button className="link" onClick={() => setMode(mode === "login" ? "register" : "login")}>
                {mode === "login" ? " Register" : " Login"}
              </button>
            </p>
          </section>
        ) : (
          <>
            <section className="panel">
              <h2>Welcome to MediSlot 👋</h2>
              <p>Book your clinic appointment online.</p>
            </section>

            <section className="panel">
              <h2>Book Appointment</h2>

              <form onSubmit={bookAppointment}>
                <select
                  required
                  value={booking.doctorId}
                  onChange={e => setBooking({...booking, doctorId: e.target.value})}
                >
                  <option value="">Select Doctor</option>
                  {doctors.filter(d => d.isAvailable).map(d => (
                    <option key={d._id} value={d._id}>
                      {d.name} - {d.specialization} (₹{d.consultationFee})
                    </option>
                  ))}
                </select>

                <input
                  type="date"
                  required
                  min={new Date().toISOString().split("T")[0]}
                  value={booking.date}
                  onChange={e => setBooking({...booking, date: e.target.value})}
                />

                <select
                  value={booking.timeSlot}
                  onChange={e => setBooking({...booking, timeSlot: e.target.value})}
                >
                  {["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30"].map(t => (
                    <option key={t}>{t}</option>
                  ))}
                </select>

                <select
                  value={booking.visitType}
                  onChange={e => setBooking({...booking, visitType: e.target.value})}
                >
                  <option value="in-person">In Person</option>
                  <option value="video">Video Consultation (20% off)</option>
                </select>

                <button type="submit">Book Appointment</button>
              </form>
            </section>

            <section className="panel">
              <h2>My Appointments</h2>
              {appointments.length === 0 && <p>No appointments found.</p>}

              {appointments.map(a => (
                <div className="appointment" key={a._id}>
                  <h3>{a.doctorId?.name}</h3>
                  <p>{a.doctorId?.specialization}</p>
                  <p>Date: {new Date(a.date).toLocaleDateString()}</p>
                  <p>Time: {a.timeSlot}</p>
                  <p>Fee: ₹{a.fee}</p>
                  <p>Status: <strong>{a.status}</strong></p>
                  {a.status === "booked" && (
                    <button className="cancel" onClick={() => cancelAppointment(a._id)}>
                      Cancel Appointment
                    </button>
                  )}
                </div>
              ))}
            </section>
          </>
        )}

        <section className="panel">
          <h2>Our Doctors</h2>
          <div className="doctors">
            {doctors.map(d => (
              <div className="doctor" key={d._id}>
                <h3>👨‍⚕️ {d.name}</h3>
                <p>{d.specialization}</p>
                <p>Consultation: ₹{d.consultationFee}</p>
                <p className={d.isAvailable ? "available" : "unavailable"}>
                  {d.isAvailable ? "Available" : "Unavailable"}
                </p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer>MediSlot © 2026 | Advanced Web Development Frameworks</footer>
    </div>
  );
}

export default App;
