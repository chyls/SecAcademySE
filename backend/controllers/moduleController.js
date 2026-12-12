const User = require("../models/User");
const { findModule } = require("../content/modules");
const { runSubmission } = require("../services/codeRunner/runSubmission");
const progress = require("../services/progress");

const MAX_CODE_LENGTH = 5000;

// Loads the user, module and step for /api/modules/:slug/steps/:stepId/* and
// checks the step exists, is the right type and is unlocked.
async function loadStep(req, res, expectedType) {
  const module = findModule(req.params.slug);
  if (!module) {
    res.status(404).json({ message: "Module not found" });
    return null;
  }
  const stepIndex = module.steps.findIndex((step) => step.id === req.params.stepId);
  if (stepIndex === -1) {
    res.status(404).json({ message: "Step not found" });
    return null;
  }
  const step = module.steps[stepIndex];
  if (step.type !== expectedType) {
    res.status(400).json({ message: `This step is a ${step.type}, not a ${expectedType}` });
    return null;
  }
  const user = await User.findById(req.user.id);
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return null;
  }
  if (!progress.isUnlocked(module, user, stepIndex)) {
    res.status(403).json({ message: "Finish the previous steps first" });
    return null;
  }
  return { module, step, user };
}

async function saveUser(user, res) {
  try {
    await user.save();
    return true;
  } catch (error) {
    if (error.name === "VersionError") {
      res.status(409).json({ message: "Your progress was updated in another request. Please try again." });
      return false;
    }
    throw error;
  }
}

// GET /api/modules/:slug
const getModule = async (req, res) => {
  try {
    const module = findModule(req.params.slug);
    if (!module) return res.status(404).json({ message: "Module not found" });
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    return res.status(200).json(progress.buildModuleView(module, user));
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// POST /api/modules/:slug/steps/:stepId/complete   (lessons)
const completeLesson = async (req, res) => {
  try {
    const loaded = await loadStep(req, res, "lesson");
    if (!loaded) return undefined;
    const { module, step, user } = loaded;

    const entry = progress.getOrCreateEntry(user, module.slug, step.id);
    const alreadyCompleted = progress.isDone(entry);
    let awardedXp = 0;
    if (!alreadyCompleted) {
      entry.status = "completed";
      entry.completedAt = new Date();
      entry.xpAwarded = step.xp;
      awardedXp = step.xp;
      progress.awardXp(user, step.xp);
      progress.touchStreak(user);
      if (!(await saveUser(user, res))) return undefined;
    }

    return res.status(200).json({
      alreadyCompleted,
      awardedXp,
      totalXp: user.exp,
      module: progress.buildModuleView(module, user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// POST /api/modules/:slug/steps/:stepId/submit   body: { code }
// Runs the code against every check. Passing for the first time awards the
// step's XP, unless the answer was revealed first.
const submitChallenge = async (req, res) => {
  try {
    const { code } = req.body;
    if (typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ message: "Please write some code before submitting" });
    }
    if (code.length > MAX_CODE_LENGTH) {
      return res.status(400).json({ message: `Code is too long (max ${MAX_CODE_LENGTH} characters)` });
    }

    const loaded = await loadStep(req, res, "challenge");
    if (!loaded) return undefined;
    const { module, step, user } = loaded;

    const run = await runSubmission({
      code,
      functionName: step.functionName,
      tests: step.tests,
      needsDb: step.needsDb !== false,
    });
    const results = run.ok ? run.results : [];
    const passed = run.ok && results.length > 0 && results.every((result) => result.passed);

    // Reload after the (slow) run so a parallel request can't be overwritten.
    const fresh = await User.findById(user._id);
    const entry = progress.getOrCreateEntry(fresh, module.slug, step.id);
    entry.attempts += 1;

    let awardedXp = 0;
    const wasSolved = entry.status === "solved";
    if (passed && entry.status !== "solved" && entry.status !== "revealed") {
      entry.status = "solved";
      entry.completedAt = new Date();
      entry.xpAwarded = step.xp;
      awardedXp = step.xp;
      progress.awardXp(fresh, step.xp);
      progress.touchStreak(fresh);
    }
    if (!(await saveUser(fresh, res))) return undefined;

    return res.status(200).json({
      passed,
      error: run.ok ? undefined : run.error,
      results,
      awardedXp,
      alreadySolved: wasSolved,
      answerWasRevealed: entry.status === "revealed",
      totalXp: fresh.exp,
      module: progress.buildModuleView(module, fresh),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

// POST /api/modules/:slug/steps/:stepId/reveal
// Only after at least one attempt. Shows the answer, unlocks the next step,
// and means this challenge no longer gives XP.
const revealChallenge = async (req, res) => {
  try {
    const loaded = await loadStep(req, res, "challenge");
    if (!loaded) return undefined;
    const { module, step, user } = loaded;

    const entry = progress.getOrCreateEntry(user, module.slug, step.id);
    if (entry.attempts < 1 && !progress.isDone(entry)) {
      return res.status(400).json({ message: "Try the challenge at least once before revealing the answer" });
    }
    if (!progress.isDone(entry)) {
      entry.status = "revealed";
      entry.completedAt = new Date();
      progress.touchStreak(user);
      if (!(await saveUser(user, res))) return undefined;
    }

    return res.status(200).json({
      solution: step.solution,
      explanation: step.explanation,
      module: progress.buildModuleView(module, user),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { getModule, completeLesson, submitChallenge, revealChallenge };
