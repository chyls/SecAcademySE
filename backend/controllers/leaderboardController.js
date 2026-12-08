const User = require("../models/User");

const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

// GET /api/leaderboard?limit=50
// Public. Responds with { items: [{ rank, userId, name, xp, avatarInitial }] },
// highest XP first. Only display names and XP are shared; no emails.
const getLeaderboard = async (req, res) => {
  try {
    const requested = Number.parseInt(req.query.limit, 10);
    const limit = Number.isFinite(requested) && requested > 0 ? Math.min(requested, MAX_LIMIT) : DEFAULT_LIMIT;

    const users = await User.find({})
      .sort({ exp: -1, createdAt: 1 }) // ties: whoever got there first ranks higher
      .limit(limit)
      .select("username name exp avatarInitial")
      .lean();

    const items = users.map((user, index) => {
      const name = user.username || user.name || "Anonymous";
      return {
        rank: index + 1,
        userId: user._id.toString(),
        name,
        xp: user.exp || 0,
        avatarInitial: user.avatarInitial || name.charAt(0).toUpperCase(),
      };
    });

    return res.status(200).json({ items });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getLeaderboard };
