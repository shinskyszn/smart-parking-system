function Logo() {
  return (
    <div style={styles.logoContainer}>
      <div style={styles.logoIcon}>🚗</div>
      <div>
        <h2 style={styles.logoTitle}>Smart Parking</h2>
        <p style={styles.logoSub}>Find • Park • Pay</p>
      </div>
    </div>
  );
}

function App() {
  const PRICE_PER_MIN = 50;
  const MAX_PER_HOUR = 3000;

  // ================= AUTH =================
  const [user, setUser] = React.useState(null);
  const [mode, setMode] = React.useState("login");

  const [form, setForm] = React.useState({
    name: "",
    email: "",
    password: "",
  });

  const [loginForm, setLoginForm] = React.useState({
    email: "",
    password: "",
  });

  // ================= ADMIN =================
  const isAdmin = user?.email === "admin@parking.com";
  const [newSlot, setNewSlot] = React.useState("");

  // ================= PARKING =================
  const [slots, setSlots] = React.useState(() => {
    return (
      JSON.parse(localStorage.getItem("slots")) ||
      Array.from({ length: 12 }, (_, i) => ({
        id: "P" + (i + 1),
        status: "available",
      }))
    );
  });

  const [selectedSlot, setSelectedSlot] = React.useState(null);
  const [minutes, setMinutes] = React.useState(0);

  const [bookings, setBookings] = React.useState(() => {
    return JSON.parse(localStorage.getItem("bookings")) || [];
  });

  // ================= STORAGE =================
  React.useEffect(() => {
    localStorage.setItem("slots", JSON.stringify(slots));
  }, [slots]);

  React.useEffect(() => {
    localStorage.setItem("bookings", JSON.stringify(bookings));
  }, [bookings]);

  // ================= AUTH =================
  const register = () => {
    localStorage.setItem("user", JSON.stringify(form));
    alert("Registered! Now login.");
    setMode("login");
  };

  const login = () => {
    const saved = JSON.parse(localStorage.getItem("user"));

    if (
      saved &&
      saved.email === loginForm.email &&
      saved.password === loginForm.password
    ) {
      setUser(saved);
    } else {
      alert("Invalid credentials");
    }
  };

  const logout = () => setUser(null);

  // ================= PAYMENT =================
  const calculatePrice = (mins) => {
    const price = mins * PRICE_PER_MIN;
    return price > MAX_PER_HOUR ? MAX_PER_HOUR : price;
  };

  // ================= SLOT CLICK =================
  const handleSlotClick = (slot) => {
    if (slot.status === "occupied") return;
    setSelectedSlot(slot);
  };

  // ================= BOOKING =================
  const confirmBooking = () => {
    if (!selectedSlot || minutes <= 0) return;

    const price = calculatePrice(minutes);

    const newBooking = {
      id: Date.now(),
      user: user.email,
      slot: selectedSlot.id,
      minutes,
      price,
      status: "PAID",
    };

    const updatedSlots = slots.map((s) =>
      s.id === selectedSlot.id ? { ...s, status: "occupied" } : s
    );

    setSlots(updatedSlots);
    setBookings([...bookings, newBooking]);

    setSelectedSlot(null);
    setMinutes(0);
  };

  // ================= ADMIN: ADD SLOT =================
  const addSlot = () => {
    if (!isAdmin || !newSlot) return;

    const exists = slots.find(
      (s) => s.id.toLowerCase() === newSlot.toLowerCase()
    );

    if (exists) {
      alert("Slot already exists");
      return;
    }

    setSlots([
      ...slots,
      { id: newSlot.toUpperCase(), status: "available" },
    ]);

    setNewSlot("");
  };

  // ================= ADMIN: DELETE SLOT =================
  const deleteSlot = (id) => {
    if (!isAdmin) return;

    const slot = slots.find((s) => s.id === id);

    if (slot.status === "occupied") {
      alert("Cannot delete occupied slot!");
      return;
    }

    setSlots(slots.filter((s) => s.id !== id));
  };

  // ================= STATS =================
  const stats = {
    total: slots.length,
    available: slots.filter((s) => s.status === "available").length,
    occupied: slots.filter((s) => s.status === "occupied").length,
  };

  // ================= LOGIN SCREEN =================
  if (!user) {
    return (
      <div style={styles.authPage}>
        <Logo />

        {mode === "login" ? (
          <div style={styles.authBox}>
            <h2>Login</h2>

            <input
              placeholder="Email"
              onChange={(e) =>
                setLoginForm({ ...loginForm, email: e.target.value })
              }
            />

            <input
              type="password"
              placeholder="Password"
              onChange={(e) =>
                setLoginForm({ ...loginForm, password: e.target.value })
              }
            />

            <button onClick={login}>Login</button>

            <p onClick={() => setMode("register")}>
              No account? Register
            </p>

            <p style={{ color: "red" }}>
              Admin: admin@parking.com
            </p>
          </div>
        ) : (
          <div style={styles.authBox}>
            <h2>Register</h2>

            <input
              placeholder="Name"
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
            />

            <input
              placeholder="Email"
              onChange={(e) =>
                setForm({ ...form, email: e.target.value })
              }
            />

            <input
              type="password"
              onChange={(e) =>
                setForm({ ...form, password: e.target.value })
              }
            />

            <button onClick={register}>Register</button>

            <p onClick={() => setMode("login")}>Back to login</p>
          </div>
        )}
      </div>
    );
  }

  // ================= MAIN UI =================
  return (
    <div style={styles.page}>
      <Logo />

      <p>
        Welcome <b>{user.name}</b>{" "}
        <button onClick={logout}>Logout</button>
        {isAdmin && <b style={{ color: "green" }}> (ADMIN)</b>}
      </p>

      {/* STATS */}
      <div style={styles.stats}>
        <div>Available: {stats.available}</div>
        <div>Occupied: {stats.occupied}</div>
        <div>Total: {stats.total}</div>
      </div>

      {/* GRID */}
      <div style={styles.grid}>
        {slots.map((slot) => (
          <div key={slot.id} style={{ position: "relative" }}>
            <div
              onClick={() => handleSlotClick(slot)}
              style={{
                ...styles.slot,
                background:
                  slot.status === "available" ? "green" : "red",
              }}
            >
              {slot.id}
            </div>

            {isAdmin && (
              <button
                onClick={() => deleteSlot(slot.id)}
                style={styles.deleteBtn}
              >
                X
              </button>
            )}
          </div>
        ))}
      </div>

      {/* ADMIN PANEL */}
      {isAdmin && (
        <div style={styles.adminBox}>
          <h3>🧑‍💼 Admin Panel</h3>

          <input
            placeholder="New Slot (e.g P13)"
            value={newSlot}
            onChange={(e) => setNewSlot(e.target.value)}
          />

          <button onClick={addSlot}>Add Slot</button>
        </div>
      )}

      {/* POPUP */}
      {selectedSlot && (
        <div style={styles.popup}>
          <h2>{selectedSlot.id}</h2>

          <input
            type="number"
            placeholder="Minutes"
            value={minutes}
            onChange={(e) => setMinutes(Number(e.target.value))}
          />

          <p>Price: ₦{calculatePrice(minutes)}</p>

          <button onClick={confirmBooking}>Pay & Book</button>
          <button onClick={() => setSelectedSlot(null)}>
            Cancel
          </button>
        </div>
      )}

      {/* BOOKINGS */}
      <h2>📄 Booking History</h2>

      {bookings
        .filter((b) => b.user === user.email)
        .map((b) => (
          <div key={b.id} style={styles.booking}>
            Slot {b.slot} | {b.minutes} mins | ₦{b.price}
          </div>
        ))}
    </div>
  );
}

// ================= STYLES =================
const styles = {
  authPage: {
    fontFamily: "Arial",
    textAlign: "center",
    padding: "40px",
  },

  authBox: {
    width: "300px",
    margin: "auto",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },

  page: {
    fontFamily: "Arial",
    padding: "20px",
    background: "#f4f6f9",
    minHeight: "100vh",
  },

  stats: {
    display: "flex",
    gap: "20px",
    marginBottom: "20px",
  },

  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(4, 1fr)",
    gap: "10px",
  },

  slot: {
    padding: "30px",
    color: "white",
    textAlign: "center",
    borderRadius: "10px",
    cursor: "pointer",
  },

  popup: {
    position: "fixed",
    top: "30%",
    left: "35%",
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    width: "300px",
  },

  booking: {
    background: "white",
    padding: "10px",
    marginTop: "10px",
  },

  adminBox: {
    marginTop: "20px",
    padding: "10px",
    background: "white",
  },

  deleteBtn: {
    position: "absolute",
    top: 0,
    right: 0,
    background: "red",
    color: "white",
    border: "none",
    cursor: "pointer",
  },

  logoContainer: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    padding: "12px 16px",
    background: "white",
    borderRadius: "12px",
    width: "fit-content",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
    marginBottom: "20px",
  },

  logoIcon: {
    fontSize: "30px",
    background: "linear-gradient(135deg, #22c55e, #2563eb)",
    padding: "10px",
    borderRadius: "12px",
    color: "white",
  },

  logoTitle: {
    margin: 0,
    fontSize: "18px",
    color: "#1f2937",
  },

  logoSub: {
    margin: 0,
    fontSize: "12px",
    color: "#6b7280",
  },
};

ReactDOM.render(<App />, document.getElementById("root"));
