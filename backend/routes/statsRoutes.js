const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getMyStats, getCourseProgress } = require("../controllers/statsController");

const statsRouter = express.Router();
statsRouter.get("/me", protect, getMyStats);

const courseProgressRouter = express.Router();
courseProgressRouter.get("/", protect, getCourseProgress);

module.exports = { statsRouter, courseProgressRouter };
