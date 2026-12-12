const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { chat, chatStream } = require("../controllers/aiController");

const router = express.Router();

router.post("/chat", protect, chat);
router.post("/chat/stream", protect, chatStream);

module.exports = router;
