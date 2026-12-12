// Runs ONE Code-Fixer submission. This file is started as its own Node process by
// runSubmission.js. It never runs inside the main backend, so a crash, infinite
// loop or memory blow-up in a student's code can't take the API down.
//
// Input  (stdin, JSON):  { code, functionName, tests }
// Output (stdout, JSON): { ok: true, results: [{ name, passed, message }] }
//                     or { ok: false, error }

const vm = require("vm");
const initSqlJs = require("sql.js");

const SEED_USERS = [
  [1, "admin", "S3cure!Admin#2026", "admin"],
  [2, "alice", "wonderland123", "student"],
  [3, "bob", "builder456", "student"],
  [4, "o'brien", "shamrock7", "student"],
];
const CALL_TIMEOUT_MS = 1000;

function readStdin() {
  return new Promise((resolve, reject) => {
    let data = "";
    process.stdin.setEncoding("utf8");
    process.stdin.on("data", (chunk) => (data += chunk));
    process.stdin.on("end", () => resolve(data));
    process.stdin.on("error", reject);
  });
}

function freshDatabase(SQL) {
  const db = new SQL.Database();
  db.run("CREATE TABLE users (id INTEGER PRIMARY KEY, username TEXT NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL)");
  const insert = db.prepare("INSERT INTO users (id, username, password, role) VALUES (?, ?, ?, ?)");
  for (const row of SEED_USERS) insert.run(row);
  insert.free();
  return db;
}

function rowsFromExec(results) {
  // db.exec returns one entry per statement that produced rows; use the first.
  if (!results.length) return [];
  const { columns, values } = results[0];
  return values.map((value) => Object.fromEntries(columns.map((column, i) => [column, value[i]])));
}

// The `db` object the student's code receives: db.query(sql, params) → array of rows.
// Without params, the SQL runs as-is (several statements separated by ";" included),
// which is exactly what makes string-built queries dangerous.
function makeQueryApi(db) {
  return {
    query(sql, params) {
      if (typeof sql !== "string") throw new TypeError("db.query: sql must be a string");
      const hasParams =
        params !== undefined && params !== null && !(Array.isArray(params) && params.length === 0);
      if (!hasParams) return rowsFromExec(db.exec(sql));

      const stmt = db.prepare(sql);
      try {
        stmt.bind(Array.isArray(params) || typeof params === "object" ? params : [params]);
        const rows = [];
        while (stmt.step()) rows.push(stmt.getAsObject());
        return rows;
      } finally {
        stmt.free();
      }
    },
  };
}

function tableIntact(db) {
  try {
    const rows = rowsFromExec(db.exec("SELECT COUNT(*) AS n FROM users"));
    return rows[0] && rows[0].n === SEED_USERS.length;
  } catch {
    return false; // table was dropped
  }
}

function describe(value) {
  try {
    const text = JSON.stringify(value);
    return text === undefined ? String(value) : text.length > 120 ? text.slice(0, 117) + "..." : text;
  } catch {
    return String(value);
  }
}

// Entities a browser turns back into plain characters. Ampersand goes last so
// "&amp;lt;" becomes "&lt;" (shown as text) and not "<".
function decodeEntities(text) {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&amp;/g, "&");
}

// A raw "<" starts a tag in the browser, so escaped output ("&lt;") is safe.
// In an attribute, a raw double quote or angle bracket can break out of the value.
const UNSAFE_PATTERN = {
  text: /</,
  attribute: /["<>]/,
};

function htmlCheck(expect, returned) {
  if (typeof returned !== "string") {
    return { passed: false, message: `Expected text but got ${describe(returned)}` };
  }
  if ("safe" in expect) {
    const pattern = UNSAFE_PATTERN[expect.safe];
    return pattern.test(returned)
      ? { passed: false, message: `Still contains active HTML: ${describe(returned)}` }
      : { passed: true, message: "No active HTML in the output" };
  }
  // expect.text: the text a visitor would see must still include the normal words.
  const shown = decodeEntities(returned);
  return shown.includes(expect.text)
    ? { passed: true, message: `Shows "${expect.text}"` }
    : { passed: false, message: `Expected the page to show "${expect.text}" but it shows ${describe(shown)}` };
}

function check(test, returned, db) {
  const { expect } = test;

  if ("safe" in expect || "text" in expect) {
    return htmlCheck(expect, returned);
  }

  if ("value" in expect) {
    const actual = Boolean(returned);
    return actual === expect.value
      ? { passed: true, message: `Returned ${actual}` }
      : { passed: false, message: `Expected ${expect.value} but got ${describe(returned)}` };
  }

  if (!Array.isArray(returned)) {
    return { passed: false, message: `Expected an array of rows but got ${describe(returned)}` };
  }
  if (returned.length !== expect.rows) {
    const leaked = returned.map((row) => row && row.username).filter(Boolean);
    return {
      passed: false,
      message:
        expect.rows === 0
          ? `Expected no rows but got ${returned.length}${leaked.length ? ` (${leaked.join(", ")})` : ""}`
          : `Expected ${expect.rows} row but got ${returned.length}`,
    };
  }
  if (expect.username && (!returned[0] || returned[0].username !== expect.username)) {
    return { passed: false, message: `Expected the row for "${expect.username}" but got ${describe(returned[0])}` };
  }
  if (expect.tableIntact && !tableIntact(db)) {
    return { passed: false, message: "The users table was deleted or changed by the attack" };
  }
  return { passed: true, message: expect.rows === 0 ? "Returned no rows" : `Returned ${expect.username}` };
}

async function main() {
  const { code, functionName, tests, needsDb = true } = JSON.parse(await readStdin());
  const callExpression = needsDb ? `${functionName}(__db, ...__args)` : `${functionName}(...__args)`;
  const SQL = await initSqlJs();

  // Compile once to catch syntax errors and a missing function up front.
  try {
    const probe = vm.createContext({});
    vm.runInContext(code, probe, { timeout: CALL_TIMEOUT_MS, filename: "your-code.js" });
    if (typeof probe[functionName] !== "function") {
      return { ok: false, error: `Your code must define a function named ${functionName}.` };
    }
  } catch (error) {
    return { ok: false, error: `Your code has an error: ${error.message}` };
  }

  const results = [];
  let timedOut = false;
  for (const test of tests) {
    if (timedOut) {
      results.push({ name: test.name, passed: false, message: "Skipped: an earlier check took too long" });
      continue;
    }
    // Fresh database and fresh context for every check, so one attack can't affect the next.
    const db = freshDatabase(SQL);
    const context = vm.createContext({
      console: { log() {}, error() {}, warn() {} },
      __db: makeQueryApi(db),
      __args: test.args,
    });
    try {
      vm.runInContext(code, context, { timeout: CALL_TIMEOUT_MS, filename: "your-code.js" });
      const returned = vm.runInContext(callExpression, context, {
        timeout: CALL_TIMEOUT_MS,
        filename: "your-code.js",
      });
      results.push({ name: test.name, ...check(test, returned, db) });
    } catch (error) {
      timedOut = /timed out/i.test(error.message);
      const message = timedOut ? "Took too long (is there an infinite loop?)" : `Threw an error: ${error.message}`;
      results.push({ name: test.name, passed: false, message });
    } finally {
      db.close();
    }
  }
  return { ok: true, results };
}

main()
  .then((output) => process.stdout.write(JSON.stringify(output)))
  .catch((error) => process.stdout.write(JSON.stringify({ ok: false, error: error.message })));
