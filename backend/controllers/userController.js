const User = require("../models/User");
const { toAuthUser } = require("../utils/authUser");

// GET /api/users/me — the frontend calls this on every page load to restore the login.
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    return res.status(200).json(toAuthUser(user));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const USERNAME_MAX = 30;
const BIO_MAX = 300;

// PUT /api/users/me — body: { username, bio, avatarInitial }
// Responds with the updated user, in the same shape as GET /api/users/me.
const updateMe = async (req, res) => {
  try {
    const username = typeof req.body.username === "string" ? req.body.username.trim() : "";
    const bio = typeof req.body.bio === "string" ? req.body.bio.trim() : "";
    const avatarInitial = typeof req.body.avatarInitial === "string" ? req.body.avatarInitial.trim() : "";

    if (!username) {
      return res.status(400).json({ message: "Username is required" });
    }
    if (username.length > USERNAME_MAX) {
      return res.status(400).json({ message: `Username must be ${USERNAME_MAX} characters or fewer` });
    }
    if (bio.length > BIO_MAX) {
      return res.status(400).json({ message: `Bio must be ${BIO_MAX} characters or fewer` });
    }
    if (avatarInitial.length > 1) {
      return res.status(400).json({ message: "Avatar initial must be a single character" });
    }

    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.username = username;
    user.bio = bio;
    // Empty initial falls back to the first letter of the username.
    user.avatarInitial = avatarInitial.toUpperCase() || username.charAt(0).toUpperCase();
    await user.save();

    return res.status(200).json(toAuthUser(user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getMe, updateMe };
