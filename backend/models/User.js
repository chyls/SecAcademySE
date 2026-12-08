const mongoose = require("mongoose");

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
    progress: [{type: mongoose.Schema.Types.ObjectId, ref:"Lesson"}]
}, {timestamps: true} );

module.exports = mongoose.model("User", userSchema);
