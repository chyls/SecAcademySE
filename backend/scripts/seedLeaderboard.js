// Creates dummy accounts with varying XP so the leaderboard has data to show.
//
//   npm run seed           create (or refresh) the demo accounts
//   npm run seed:remove    delete them again
//
// Every demo account uses an @demo.secacademy.io email, so real accounts are never touched.
// All demo accounts share the password below, so you can log in as any of them.

const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "..", ".env") });
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const { levelForXp } = require("../utils/levels");

const DEMO_DOMAIN = "demo.secacademy.io";
const DEMO_PASSWORD = "demo12345";

// Spread across all ten levels, from Quantum Vanguard down to brand-new Script Rookies.
const demoUsers = [
  { username: "ZeroDayZara", exp: 14250, bio: "Breaks things so you don't have to." },
  { username: "rizky.sec", exp: 11800, bio: "Blue team by day, CTF player by night." },
  { username: "NullPointerNadia", exp: 9950, bio: "Input validation evangelist." },
  { username: "packet_pirate", exp: 8100, bio: "Wireshark is my love language." },
  { username: "dimas_firewall", exp: 6420, bio: "" },
  { username: "CipherSiti", exp: 5030, bio: "Learning crypto (the math kind)." },
  { username: "h4ckerman_budi", exp: 4100, bio: "" },
  { username: "xss_hunter", exp: 3400, bio: "Every input field is a puzzle." },
  { username: "SaltedHashAyu", exp: 2750, bio: "" },
  { username: "query_breaker_joko", exp: 2200, bio: "Parameterize your queries, please." },
  { username: "byte_bandit", exp: 1640, bio: "" },
  { username: "RootAccessRani", exp: 1300, bio: "Just started the SQLi module." },
  { username: "tegar.recon", exp: 920, bio: "" },
  { username: "sudo_sari", exp: 700, bio: "" },
  { username: "newbie_nanda", exp: 450, bio: "Day 3 of learning security!" },
  { username: "fajar_404", exp: 300, bio: "" },
  { username: "ScriptKiddoKevin", exp: 120, bio: "" },
  { username: "maya.learns", exp: 0, bio: "Just joined." },
];

const emailFor = (username) =>
  `${username.toLowerCase().replace(/[^a-z0-9]+/g, ".").replace(/^\.|\.$/g, "")}@${DEMO_DOMAIN}`;

async function seed() {
  const hashedPassword = await bcrypt.hash(DEMO_PASSWORD, 10);

  for (const demo of demoUsers) {
    await User.findOneAndUpdate(
      { email: emailFor(demo.username) },
      {
        $set: {
          username: demo.username,
          exp: demo.exp,
          level: levelForXp(demo.exp),
          bio: demo.bio,
          avatarInitial: demo.username.charAt(0).toUpperCase(),
          password: hashedPassword,
        },
      },
      { upsert: true, setDefaultsOnInsert: true }
    );
  }

  console.log(`Seeded ${demoUsers.length} demo accounts (password for all: ${DEMO_PASSWORD})`);
  console.table(
    demoUsers.map((d) => ({ username: d.username, email: emailFor(d.username), xp: d.exp, level: levelForXp(d.exp) }))
  );
}

async function remove() {
  const result = await User.deleteMany({ email: { $regex: `@${DEMO_DOMAIN.replace(/\./g, "\\.")}$` } });
  console.log(`Removed ${result.deletedCount} demo accounts.`);
}

async function main() {
  if (!process.env.MONGO_URI) {
    console.error("Missing MONGO_URI. Create backend/.env first (see .env.example).");
    process.exit(1);
  }

  await mongoose.connect(process.env.MONGO_URI);
  try {
    if (process.argv.includes("--remove")) {
      await remove();
    } else {
      await seed();
    }
  } finally {
    await mongoose.disconnect();
  }
}

main().catch((error) => {
  console.error(`Seeding failed: ${error.message}`);
  process.exit(1);
});
