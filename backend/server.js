require('dns').setServers(['8.8.8.8', '1.1.1.1']);
require("dotenv").config();
const path = require("path");
const fs = require("fs");
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const lessonRoutes = require("./routes/lessonRoutes");
const chapterRoutes = require("./routes/chapterRoutes")
const leaderboardRoutes = require("./routes/leaderboardRoutes");
const moduleRoutes = require("./routes/moduleRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const aiRoutes = require("./routes/aiRoutes");
const { statsRouter, courseProgressRouter } = require("./routes/statsRoutes");

for (const key of ["MONGO_URI", "JWT_SECRET"]) {
  if (!process.env[key]) {
    console.error(`Missing ${key}. Create a .env file in the backend folder (see .env.example).`);
    process.exit(1);
  }
}

const app = express();
const PORT =  process.env.PORT || 5000;
connectDB();

app.use(cors());
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes); // path the frontend uses
app.use("/api/user", userRoutes);  // old path, kept so nothing else breaks
app.use("/api/lessons", lessonRoutes);
app.use("/api/chapters", chapterRoutes);
app.use("/api/leaderboard", leaderboardRoutes);
app.use("/api/modules", moduleRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/stats", statsRouter);
app.use("/api/course-progress", courseProgressRouter);

// In production (after `npm run build`), serve the built frontend from the same server,
// so the whole site runs on one port. In development, Vite serves the frontend instead.
const frontendDist = path.join(__dirname, "..", "frontend", "dist");
if (process.env.NODE_ENV === "production" && fs.existsSync(frontendDist)) {
  app.use(express.static(frontendDist));
  // Any non-API URL (e.g. /dashboard/courses/introduction) returns the React app.
  app.get(/^\/(?!api\/).*/, (req, res) => res.sendFile(path.join(frontendDist, "index.html")));
} else {
  app.get("/", (req, res) => 
  {
    res.send("SecAcademy Backend Running 🚀");
  });
}

app.listen(PORT, () => 
{
  console.log(`Server running on port ${PORT}`);
});