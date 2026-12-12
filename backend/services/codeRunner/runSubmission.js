// Starts sandboxRunner.js in a separate Node process for each submission.
//
// Isolation (what this protects against):
//   - Separate process: a crash or runaway loop can't take the API down.
//   - Empty environment: the student's code can't read MONGO_URI or JWT_SECRET.
//   - Hard time limit and memory cap; the process is killed if it exceeds them.
//
// This is enough for running SecAcademy locally or in class. Before opening the
// site to the public internet, run this "execution service" inside a container
// (e.g. Docker with no network) as described in the report's Microservices section.

const { spawn } = require("child_process");
const path = require("path");

const RUNNER = path.join(__dirname, "sandboxRunner.js");
const BACKEND_DIR = path.join(__dirname, "..", "..");
const TIME_LIMIT_MS = 8000;
const MAX_OUTPUT_BYTES = 200_000;

function runSubmission({ code, functionName, tests, needsDb = true }) {
  return new Promise((resolve) => {
    const env = {};
    // Windows needs SystemRoot for Node to start; nothing else is passed through.
    if (process.env.SystemRoot) env.SystemRoot = process.env.SystemRoot;

    const child = spawn(process.execPath, ["--max-old-space-size=64", RUNNER], {
      cwd: BACKEND_DIR,
      env,
      stdio: ["pipe", "pipe", "pipe"],
      windowsHide: true,
    });

    let stdout = "";
    let stderr = "";
    let settled = false;
    const finish = (result) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      resolve(result);
    };

    const timer = setTimeout(() => {
      child.kill("SIGKILL");
      finish({ ok: false, error: "Your code took too long to run (time limit reached)." });
    }, TIME_LIMIT_MS);

    child.stdout.on("data", (chunk) => {
      stdout += chunk;
      if (stdout.length > MAX_OUTPUT_BYTES) {
        child.kill("SIGKILL");
        finish({ ok: false, error: "Your code produced too much output." });
      }
    });
    child.stderr.on("data", (chunk) => {
      if (stderr.length < 10_000) stderr += chunk;
    });
    child.on("error", (error) => finish({ ok: false, error: `Could not start the code runner: ${error.message}` }));
    child.on("close", (exitCode) => {
      try {
        finish(JSON.parse(stdout));
      } catch {
        const reason = /heap out of memory|allocation failed/i.test(stderr)
          ? "Your code used too much memory."
          : `The code runner stopped unexpectedly (exit code ${exitCode}).`;
        finish({ ok: false, error: reason });
      }
    });

    child.stdin.on("error", () => {}); // runner may exit before reading everything
    child.stdin.end(JSON.stringify({ code, functionName, tests, needsDb }));
  });
}

module.exports = { runSubmission };
