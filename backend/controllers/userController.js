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

module.exports = { getMe };
