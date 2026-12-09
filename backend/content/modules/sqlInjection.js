// SQL Injection module: three short lessons followed by two Code-Fixer challenges.
//
// Steps unlock in order. Lessons are completed by reading them; challenges are
// completed by submitting code that passes every check in `tests` (run for real
// against an SQLite database by services/codeRunner).
//
// Fields that never leave the server until the user chooses "Reveal answer":
// `solution` and `explanation`. `tests` never leave the server at all; only each
// check's `name` is shown with its pass/fail result.

module.exports = {
  slug: "sql-injection",
  title: "SQL Injection",
  subtitle: "Module 02",
  objective:
    "Learn how attackers hijack database queries through user input, then fix vulnerable code with parameterized queries.",
  steps: [
    {
      id: "what-is-sqli",
      type: "lesson",
      title: "What is SQL injection?",
      xp: 50,
      body: `Most web apps keep their data in a database and talk to it in **SQL**. When you log in, the app might run something like:

\`\`\`sql
SELECT * FROM users WHERE username = 'alice'
\`\`\`

The problem starts when an app builds that query by **gluing user input into the SQL text**:

\`\`\`js
const sql = "SELECT * FROM users WHERE username = '" + username + "'";
\`\`\`

The database can't tell which part of the string came from the developer and which part came from the user. So if the user types SQL instead of a name, the database runs it.

That's **SQL injection**: the attacker's input stops being *data* and becomes part of the *command*.

### Why it matters
- Attackers can read data they shouldn't see (other users, passwords, payment info).
- They can log in as someone else without a password.
- They can change or delete data, even whole tables.

SQL injection has been one of the most common and damaging web vulnerabilities for over twenty years, and it's still found in real apps today.`,
    },
    {
      id: "how-attacks-work",
      type: "lesson",
      title: "How attackers exploit it",
      xp: 50,
      body: `Take the vulnerable query from the last lesson:

\`\`\`js
const sql = "SELECT * FROM users WHERE username = '" + username + "'";
\`\`\`

### Attack 1: always-true condition
The attacker types \`' OR '1'='1\` as the username. The query becomes:

\`\`\`sql
SELECT * FROM users WHERE username = '' OR '1'='1'
\`\`\`

\`'1'='1'\` is always true, so the database returns **every user**.

### Attack 2: commenting out the rest
\`--\` starts a comment in SQL, so everything after it is ignored. Typing \`admin' --\` on a login form turns:

\`\`\`sql
SELECT id FROM users WHERE username = 'admin' --' AND password = '...'
\`\`\`

The password check is now a comment. The attacker is logged in as **admin**.

### Attack 3: UNION
\`UNION SELECT\` glues the results of a second query onto the first, letting an attacker pull data from any table, for example \`' UNION SELECT id, username, password, role FROM users --\`.

### Attack 4: stacked queries
Some databases run several statements separated by \`;\`. Typing \`'; DROP TABLE users; --\` can delete the whole users table.

Notice the pattern: every attack starts with a **quote** to "break out" of the string the developer wrote.`,
    },
    {
      id: "the-fix",
      type: "lesson",
      title: "The fix: parameterized queries",
      xp: 50,
      body: `The reliable fix is to **never put user input into the SQL text at all**. Instead, write the query with placeholders and pass the values separately:

\`\`\`js
const sql = "SELECT * FROM users WHERE username = ?";
db.query(sql, [username]);
\`\`\`

This is called a **parameterized query** (or prepared statement). The database receives the SQL and the values separately, so the value is always treated as plain data. Even if someone types \`' OR '1'='1\`, the database just looks for a user literally named \`' OR '1'='1\` and finds nobody.

### Why not just remove quotes?
Filtering or escaping input by hand is fragile:
- It breaks real data. A user named **O'Brien** can't log in any more.
- It's easy to miss a case (different quote characters, encodings, numeric fields with no quotes at all).

Placeholders handle all of this for you.

### Good habits
- Use \`?\` placeholders (or \`$1\`, \`:name\`, depending on the database library) for **every** value that comes from a user.
- If you use an ORM or query builder, stick to its normal methods; avoid "raw SQL" helpers with string concatenation.
- Give the app's database account only the permissions it needs, so even a mistake can't drop tables.

Next up: two Code-Fixer challenges. In this module, \`db.query(sql, params)\` runs \`sql\` and fills each \`?\` with the matching value from the \`params\` array.`,
    },
    {
      id: "fix-user-lookup",
      type: "challenge",
      title: "Code-Fixer: user lookup",
      xp: 150,
      functionName: "findUser",
      scenario: `This function looks up a user by username for a profile page. It's vulnerable to SQL injection.

**Fix it** so it still finds real users, including names with apostrophes like \`o'brien\`, but attackers can't change the query.

\`db.query(sql, params)\` runs \`sql\` and returns an array of rows. Put \`?\` in the SQL where a value goes and pass the values in the \`params\` array.`,
      hint: "Replace the glued-in username with a ? placeholder, then pass [username] as the second argument to db.query.",
      starterCode: `function findUser(db, username) {
  const sql = "SELECT * FROM users WHERE username = '" + username + "'";
  return db.query(sql);
}`,
      solution: `function findUser(db, username) {
  const sql = "SELECT * FROM users WHERE username = ?";
  return db.query(sql, [username]);
}`,
      explanation: `The username is no longer part of the SQL text. The query has a \`?\` placeholder, and the value is passed separately in \`[username]\`.

The database always treats that value as plain data, so \`' OR '1'='1\`, \`alice' --\`, \`UNION SELECT\` and \`DROP TABLE\` payloads are just strange usernames that match nobody. A real name like \`o'brien\` still works, because nothing is stripped out.`,
      tests: [
        { name: "Finds an existing user", args: ["alice"], expect: { rows: 1, username: "alice" } },
        { name: "Returns nothing for an unknown user", args: ["nobody"], expect: { rows: 0 } },
        { name: "Still finds names with apostrophes (o'brien)", args: ["o'brien"], expect: { rows: 1, username: "o'brien" } },
        { name: "Blocks the ' OR '1'='1 attack", args: ["' OR '1'='1"], expect: { rows: 0 } },
        { name: "Blocks the comment attack (alice' --)", args: ["alice' --"], expect: { rows: 0 } },
        {
          name: "Blocks the UNION SELECT attack",
          args: ["' UNION SELECT id, username, password, role FROM users --"],
          expect: { rows: 0 },
        },
        { name: "Survives the DROP TABLE attack", args: ["'; DROP TABLE users; --"], expect: { rows: 0, tableIntact: true } },
      ],
    },
    {
      id: "fix-login",
      type: "challenge",
      title: "Code-Fixer: login check",
      xp: 200,
      boss: true,
      functionName: "login",
      scenario: `This login check returns \`true\` when the username and password match. Right now an attacker can log in as anyone, including the admin, without knowing a password.

**Fix it** so only correct username and password pairs log in.

(Passwords are stored as plain text here only to keep the example short. Real apps store hashed passwords, for example with bcrypt.)`,
      hint: "Both the username and the password are user input. Use a ? placeholder for each and pass [username, password].",
      starterCode: `function login(db, username, password) {
  const sql = "SELECT id FROM users WHERE username = '" + username +
    "' AND password = '" + password + "'";
  return db.query(sql).length > 0;
}`,
      solution: `function login(db, username, password) {
  const sql = "SELECT id FROM users WHERE username = ? AND password = ?";
  return db.query(sql, [username, password]).length > 0;
}`,
      explanation: `Both values now go through placeholders: \`?\` for the username, \`?\` for the password, with \`[username, password]\` passed separately.

\`admin' --\` can no longer comment out the password check, and \`' OR '1'='1\` can no longer make the condition always true. The database simply looks for a user with that exact name **and** that exact password.`,
      tests: [
        { name: "Logs in with the correct password", args: ["alice", "wonderland123"], expect: { value: true } },
        { name: "Rejects a wrong password", args: ["alice", "wrong-password"], expect: { value: false } },
        { name: "Rejects an unknown user", args: ["nobody", "anything"], expect: { value: false } },
        { name: "Still works for names with apostrophes (o'brien)", args: ["o'brien", "shamrock7"], expect: { value: true } },
        { name: "Blocks logging in as admin with admin' --", args: ["admin' --", "anything"], expect: { value: false } },
        { name: "Blocks ' OR '1'='1' -- in the username", args: ["' OR '1'='1' --", "anything"], expect: { value: false } },
        { name: "Blocks ' OR '1'='1 in the password", args: ["admin", "' OR '1'='1"], expect: { value: false } },
      ],
    },
  ],
};
