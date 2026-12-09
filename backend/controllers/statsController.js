const User = require("../models/User");
const { modules } = require("../content/modules");
const progress = require("../services/progress");

// GET /api/stats/me → { xp, level, streak, rank }
const getMyStats = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const xp = user.exp || 0;
    const rank = (await User.countDocuments({ exp: { $gt: xp } })) + 1;

    return res.status(200).json({ xp, level: user.level || 1, streak: progress.currentStreak(user), rank });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// GET /api/course-progress → { items: [{ moduleSlug, completedNodes, currentNode }] }
// Used by the dashboard's "Resume mission" button.
const getCourseProgress = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    const items = modules.map((module) => {
      const completedNodes = module.steps
        .filter((step) => progress.isDone(progress.findEntry(user, module.slug, step.id)))
        .map((step) => step.id);
      const next = module.steps.find((step) => !completedNodes.includes(step.id));
      return { moduleSlug: module.slug, completedNodes, currentNode: next ? next.id : "completed" };
    });

    return res.status(200).json({ items });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getMyStats, getCourseProgress };
