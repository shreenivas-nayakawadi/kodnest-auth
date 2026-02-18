const express = require("express");
const bcrypt = require("bcryptjs");
const { v4: uuidv4 } = require("uuid");
const { pool } = require("./db");

const router = express.Router();

// ─── Validation helpers ───
function validateUsername(u) {
  if (!u || u.trim().length < 3) return "Username must be at least 3 characters";
  if (u.trim().length > 50) return "Username must be under 50 characters";
  if (!/^[a-zA-Z0-9_]+$/.test(u.trim()))
    return "Username can only contain letters, numbers, and underscores";
  return null;
}

function validateEmail(e) {
  if (!e || !e.trim()) return "Email is required";
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(e.trim())) return "Invalid email format";
  return null;
}

function validatePassword(p) {
  if (!p) return "Password is required";
  if (p.length < 6) return "Password must be at least 6 characters";
  if (p.length > 100) return "Password is too long";
  if (!/[A-Z]/.test(p)) return "Password must contain at least one uppercase letter";
  if (!/[0-9]/.test(p)) return "Password must contain at least one number";
  return null;
}

function validatePhone(ph) {
  if (!ph || !ph.trim()) return "Phone number is required";
  const cleaned = ph.trim().replace(/[\s\-()]/g, "");
  if (!/^\+?\d{10,15}$/.test(cleaned)) return "Invalid phone number (10-15 digits)";
  return null;
}

// ─── POST /api/register ───
router.post("/register", async (req, res) => {
  try {
    const { username, email, password, phone } = req.body;

    // Validate all fields
    const errors = {};
    const uErr = validateUsername(username);
    if (uErr) errors.username = uErr;
    const eErr = validateEmail(email);
    if (eErr) errors.email = eErr;
    const pErr = validatePassword(password);
    if (pErr) errors.password = pErr;
    const phErr = validatePhone(phone);
    if (phErr) errors.phone = phErr;

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // Check if username or email already exists
    const [existing] = await pool.execute(
      "SELECT id FROM users WHERE username = ? OR email = ?",
      [username.trim(), email.trim().toLowerCase()]
    );
    if (existing.length > 0) {
      return res.status(409).json({
        success: false,
        errors: { general: "Username or email already registered" },
      });
    }

    // Hash password & insert
    const id = uuidv4();
    const hashedPassword = await bcrypt.hash(password, 12);
    await pool.execute(
      "INSERT INTO users (id, username, email, password, phone) VALUES (?, ?, ?, ?, ?)",
      [id, username.trim(), email.trim().toLowerCase(), hashedPassword, phone.trim()]
    );

    res.status(201).json({
      success: true,
      message: "Registration successful! Please login.",
    });
  } catch (err) {
    console.error("Register error:", err);
    res.status(500).json({ success: false, errors: { general: "Server error. Try again." } });
  }
});

// ─── POST /api/login ───
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        errors: { general: "Email and password are required" },
      });
    }

    const [rows] = await pool.execute(
      "SELECT * FROM users WHERE email = ?",
      [email.trim().toLowerCase()]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        errors: { general: "Invalid email or password" },
      });
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        errors: { general: "Invalid email or password" },
      });
    }

    res.json({
      success: true,
      message: "Login successful!",
      redirectUrl: process.env.REDIRECT_URL || "https://movie-app-chi-three-73.vercel.app/",
      user: { id: user.id, username: user.username, email: user.email },
    });
  } catch (err) {
    console.error("Login error:", err);
    res.status(500).json({ success: false, errors: { general: "Server error. Try again." } });
  }
});

module.exports = router;
