const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getModule, completeLesson, submitChallenge, revealChallenge } = require("../controllers/moduleController");

const router = express.Router();

router.get("/:slug", protect, getModule);
router.post("/:slug/steps/:stepId/complete", protect, completeLesson);
router.post("/:slug/steps/:stepId/submit", protect, submitChallenge);
router.post("/:slug/steps/:stepId/reveal", protect, revealChallenge);

module.exports = router;
