const mongoose = require("mongoose");

// One entry per lesson or challenge the user has touched.
const stepProgressSchema = new mongoose.Schema(
  {
    moduleSlug: { type: String, required: true },
    stepId: { type: String, required: true },
    // completed = lesson read, solved = challenge passed,
    // revealed = answer shown (no XP), in_progress = attempted but not passed yet
    status: { type: String, enum: ["in_progress", "completed", "solved", "revealed"], default: "in_progress" },
    attempts: { type: Number, default: 0 },
    xpAwarded: { type: Number, default: 0 },
    completedAt: { type: Date },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema( {
    // The frontend calls this "username" (sign-up form, profile page, dashboard).
    username: {type: String, required: true, trim: true},
    // Older accounts created before this change stored the display name here.
    name: {type: String, trim: true},
    email: {type: String, required: true, unique: true, lowercase: true, trim: true},
    password: {type: String, required: true},
    bio: {type: String, default: ""},
    avatarInitial: {type: String, default: ""},
    level: {type: Number, default: 1},
    exp: {type:Number, default: 0, index: true},
    streak: {type: Number, default: 0},
    lastActiveDate: {type: String, default: null}, // "YYYY-MM-DD" (UTC) of the last lesson/challenge completed
    stepProgress: [stepProgressSchema],
    progress: [{type: mongoose.Schema.Types.ObjectId, ref:"Lesson"}]
}, {
    timestamps: true,
    // Two requests saving the same user at once (e.g. a double-click on "Submit Fix")
    // make the second save fail instead of silently awarding XP twice.
    optimisticConcurrency: true,
} );

// Accounts created by the old backend only have `name`; copy it so they can still be saved.
userSchema.pre("validate", function () {
    if (!this.username && this.name) this.username = this.name;
});

module.exports = mongoose.model("User", userSchema);
