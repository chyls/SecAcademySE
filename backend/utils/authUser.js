const jwt = require("jsonwebtoken");

// Shape the frontend expects for a user (see src/shared/types/auth.ts → AuthUser).
const toAuthUser = (user) => {
  const username = user.username || user.name || "";
  return {
    id: user._id.toString(),
    username,
    email: user.email,
    avatarInitial: user.avatarInitial || username.charAt(0).toUpperCase(),
    bio: user.bio || "",
  };
};

const signToken = (user) =>
  jwt.sign({ id: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: "7d" });

module.exports = { toAuthUser, signToken };
