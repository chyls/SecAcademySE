const express = require("express");
const { protect } = require("../middleware/authMiddleware");
const { getMySubscription } = require("../controllers/paymentController");

const router = express.Router();
router.get("/my-subscription", protect, getMySubscription);

module.exports = router;
