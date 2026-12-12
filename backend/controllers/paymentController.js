// Payments aren't built yet, so every account is on the Free plan with no history.
// Replace this when Midtrans subscriptions are added.

// GET /api/payment/my-subscription → { currentPlan, history }
const getMySubscription = (req, res) => res.status(200).json({ currentPlan: null, history: [] });

module.exports = { getMySubscription };
