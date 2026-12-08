const User = require("../models/User");
const bcrypt = require("bcryptjs");
const { toAuthUser, signToken } = require("../utils/authUser");

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register
// Body from the frontend: { username, email, password, turnstileToken }
// Responds with { token, user } so the user is logged in straight away.
const register = async (req, res) => {
  try {
    const { password } = req.body;
    const username = (req.body.username ?? req.body.name ?? "").trim();
    const email = (req.body.email ?? "").trim().toLowerCase();

    if (!username || !email || !password) {
      return res.status(400).json({ message: "Username, email and password are required" });
    }
    if (!EMAIL_PATTERN.test(email)) {
      return res.status(400).json({ message: "Please enter a valid email address" });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "An account with this email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, password: hashedPassword });

    return res.status(201).json({ token: signToken(user), user: toAuthUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// POST /api/auth/login
// Body from the frontend: { email, password, turnstileToken }
// Responds with { token, user }.
const login = async (req, res) => {
  try {
    const { password } = req.body;
    const email = (req.body.email ?? "").trim().toLowerCase();

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    // Same message for "no such user" and "wrong password" so nobody can
    // use the login form to find out which emails have accounts.
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid email or password" });
    }

    return res.status(200).json({ token: signToken(user), user: toAuthUser(user) });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login };
