const { levelForXp } = require("../utils/levels");

const DONE_STATUSES = new Set(["completed", "solved", "revealed"]);

const isDone = (entry) => Boolean(entry && DONE_STATUSES.has(entry.status));

function findEntry(user, moduleSlug, stepId) {
  return (user.stepProgress || []).find((entry) => entry.moduleSlug === moduleSlug && entry.stepId === stepId) || null;
}

function getOrCreateEntry(user, moduleSlug, stepId) {
  let entry = findEntry(user, moduleSlug, stepId);
  if (!entry) {
    if (!user.stepProgress) user.stepProgress = [];
    user.stepProgress.push({ moduleSlug, stepId, status: "in_progress", attempts: 0, xpAwarded: 0 });
    entry = findEntry(user, moduleSlug, stepId); // Mongoose wraps pushed objects; re-read the stored one
  }
  return entry;
}

// A step is unlocked when every step before it is done.
function isUnlocked(module, user, stepIndex) {
  return module.steps.slice(0, stepIndex).every((step) => isDone(findEntry(user, module.slug, step.id)));
}

const utcDay = (date) => date.toISOString().slice(0, 10);

// Call whenever the user finishes something. Same day: no change; the day after
// their last activity: +1; any longer gap: start again at 1.
function touchStreak(user, now = new Date()) {
  const today = utcDay(now);
  if (user.lastActiveDate === today) return;
  const yesterday = utcDay(new Date(now.getTime() - 24 * 60 * 60 * 1000));
  user.streak = user.lastActiveDate === yesterday ? (user.streak || 0) + 1 : 1;
  user.lastActiveDate = today;
}

// The stored streak goes stale if the user skips a day; report 0 in that case.
function currentStreak(user, now = new Date()) {
  const yesterday = utcDay(new Date(now.getTime() - 24 * 60 * 60 * 1000));
  return user.lastActiveDate === utcDay(now) || user.lastActiveDate === yesterday ? user.streak || 0 : 0;
}

function awardXp(user, amount) {
  user.exp = (user.exp || 0) + amount;
  user.level = levelForXp(user.exp);
}

// What the frontend is allowed to see about a module for this user.
// Locked steps only show their title; answers only appear once revealed.
function buildModuleView(module, user) {
  let doneCount = 0;
  let xpEarned = 0;

  const steps = module.steps.map((step, index) => {
    const entry = findEntry(user, module.slug, step.id);
    if (isDone(entry)) doneCount += 1;
    xpEarned += entry ? entry.xpAwarded || 0 : 0;

    const unlocked = isUnlocked(module, user, index);
    const base = {
      id: step.id,
      type: step.type,
      title: step.title,
      xp: step.xp,
      boss: Boolean(step.boss),
      status: !unlocked ? "locked" : entry ? (entry.status === "in_progress" ? "available" : entry.status) : "available",
      attempts: entry ? entry.attempts : 0,
      xpAwarded: entry ? entry.xpAwarded : 0,
    };
    if (!unlocked) return base;

    if (step.type === "lesson") return { ...base, body: step.body };

    const view = {
      ...base,
      scenario: step.scenario,
      starterCode: step.starterCode,
      functionName: step.functionName,
      hint: step.hint,
      checks: step.tests.map((test) => test.name),
      canReveal: Boolean(entry && (entry.attempts > 0 || isDone(entry))),
    };
    if (entry && (entry.status === "revealed" || entry.status === "solved")) {
      view.solution = step.solution;
      view.explanation = step.explanation;
    }
    return view;
  });

  return {
    slug: module.slug,
    title: module.title,
    subtitle: module.subtitle,
    objective: module.objective,
    progress: {
      done: doneCount,
      total: module.steps.length,
      xpEarned,
      xpAvailable: module.steps.reduce((sum, step) => sum + step.xp, 0),
    },
    steps,
  };
}

module.exports = {
  isDone,
  findEntry,
  getOrCreateEntry,
  isUnlocked,
  touchStreak,
  currentStreak,
  awardXp,
  buildModuleView,
};
