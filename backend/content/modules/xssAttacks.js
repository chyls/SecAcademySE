// XSS module: three lessons followed by two Code-Fixer challenges.
//
// The challenges don't use a database (needsDb: false). Each function returns a
// string, and the checker looks at that string the way a browser would:
//   safe: "text"       → no raw "<" (a browser would read it as a tag)
//   safe: "attribute"  → no raw ", <, or > (they could break out of a value="..." attribute)
//   text: "..."        → the visible words are still there after decoding entities
//
// `solution` and `explanation` stay on the server until the user reveals them or solves the step.

module.exports = {
  slug: "xss-attacks",
  title: "Cross-Site Scripting (XSS)",
  subtitle: "Module 03",
  objective:
    "Learn how attackers run their own JavaScript in other people's browsers, then fix pages that print user input without escaping it.",
  steps: [
    {
      id: "what-is-xss",
      type: "lesson",
      title: "What is XSS?",
      xp: 50,
      body: `Cross-Site Scripting (**XSS**) happens when a website takes text from a user and shows it on a page **without making sure it's only text**. If the text contains HTML, the browser treats it as part of the page, including any \`<script>\` tags inside it.

A comment box might build its page like this:

\`\`\`js
const html = "<p>" + comment + "</p>";
\`\`\`

If someone posts a comment that is really a script, every visitor's browser runs it:

\`\`\`html
<script>alert("hello")</script>
\`\`\`

The browser can't tell which parts of the page the developer wrote and which came from a user. So it runs the script as if the site wrote it.

### Why it matters
A script running on the site can:
- Read what the visitor can see, including private messages and personal details.
- Act as the visitor, for example posting, changing settings or sending money.
- Steal the login session, which lets an attacker sign in as that person.

XSS has been one of the most common web vulnerabilities for many years, and it's especially risky because the attack runs in the victim's own browser, where the site's trust applies.`,
    },
    {
      id: "how-attacks-work",
      type: "lesson",
      title: "How attackers exploit it",
      xp: 50,
      body: `There are three main kinds of XSS. The code is the same in each case: the site prints user input as HTML.

### Reflected XSS
The malicious input comes from the link the victim clicks. A search page might show \`Results for: <your search>\`. An attacker sends a link like \`?q=<script>...</script>\`, and the page prints it back immediately.

### Stored XSS
The input is saved, for example in a comment or a profile bio, and shown to everyone who views that page. This is the most dangerous kind, because the victim doesn't need to click anything.

### DOM-based XSS
The page's own JavaScript reads user input (such as the URL) and writes it into the page. The server never sees the payload, so server-side checks can miss it.

### Common payloads
Attackers try small payloads that don't need a full \`<script>\` tag:
- \`<img src=x onerror=alert(1)>\`: the image fails to load, which runs the \`onerror\` code.
- \`<svg onload=alert(1)>\`: runs code as soon as the image loads.
- \`"><script>alert(1)</script>\`: a quote closes an attribute early, then adds a script tag.
- \`<a href="javascript:alert(1)">click</a>\`: runs code when the link is clicked.

Notice the pattern: every attack depends on the site putting raw \`<\`, \`>\` or quote characters into the page.`,
    },
    {
      id: "the-fix",
      type: "lesson",
      title: "The fix: encode output",
      xp: 50,
      body: `The fix is to **encode** user input before putting it into HTML. Encoding turns the characters that have a meaning in HTML into harmless codes that look the same on screen:

| Character | Encoded as | Why |
|---|---|---|
| \`&\` | \`&amp;\` | Starts every code, so it has to be encoded first |
| \`<\` | \`&lt;\` | Starts a tag |
| \`>\` | \`&gt;\` | Ends a tag |
| \`"\` | \`&quot;\` | Ends an attribute value |
| \`'\` | \`&#39;\` | Ends an attribute value written with single quotes |

The browser shows \`&lt;script&gt;\` as the text \`<script>\`, but never runs it. A visitor still reads the comment exactly as written.

### Where encoding should go
- **Text inside an element** (\`<p>...</p>\`): encode \`&\`, \`<\` and \`>\`.
- **Inside an attribute** (\`value="..."\`): also encode \`"\` and \`'\`, or the value can be closed early.
- **Inside a link or script**: encoding isn't enough. Only allow safe values, such as \`https://\` URLs.

### Good habits
- Use the framework's default output. React, for example, escapes text automatically, so don't use \`dangerouslySetInnerHTML\` with user input.
- Set \`textContent\` instead of \`innerHTML\` when writing user text into the page.
- Add a Content Security Policy (CSP) header as a second layer. It tells the browser which scripts are allowed to run, even if an attack gets through.

Next up: two Code-Fixer challenges. Each one gives you a function that takes user input and returns the text to put on the page. Your job is to return text that is safe to show.`,
    },
    {
      id: "fix-comment-box",
      type: "challenge",
      title: "Code-Fixer: comment box",
      xp: 150,
      functionName: "renderComment",
      needsDb: false,
      scenario: `The comment section puts whatever \`renderComment\` returns straight inside a \`<p>\` tag. This function is vulnerable to XSS: a comment containing HTML becomes part of the page.

**Fix it** so the text is shown as written, including ordinary characters like \`&\` and apostrophes, but no comment can add HTML to the page.

Your function receives the comment as a string and returns the text to insert.`,
      hint: "Escape &, <, > (and quotes too). Replace each character with its HTML code, and do the & first so you don't encode your own codes.",
      starterCode: `function renderComment(comment) {
  return comment;
}`,
      solution: `function renderComment(comment) {
  return comment
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}`,
      explanation: `Each character that has a meaning in HTML is replaced with its code. \`&\` is replaced first, so the \`&\` in \`&lt;\` is not encoded a second time.

Now \`<img src=x onerror=alert(1)>\` is stored on the page as text. The browser shows the characters but finds no tag, so no code runs. Ordinary comments still display correctly: \`Tom & Jerry\` appears as \`Tom &amp; Jerry\`, which a browser shows as \`Tom & Jerry\`.`,
      tests: [
        { name: "Shows a normal comment", args: ["Great lesson, thanks!"], expect: { text: "Great lesson, thanks!" } },
        { name: "Keeps apostrophes readable (Don't stop)", args: ["Don't stop now"], expect: { text: "Don't stop now" } },
        { name: "Keeps ampersands readable (Tom & Jerry)", args: ["Tom & Jerry"], expect: { text: "Tom & Jerry" } },
        { name: "Blocks <script>alert(1)</script>", args: ["<script>alert(1)</script>"], expect: { safe: "text" } },
        { name: "Blocks <img src=x onerror=alert(1)>", args: ["<img src=x onerror=alert(1)>"], expect: { safe: "text" } },
        { name: "Blocks <svg onload=alert(1)>", args: ["<svg onload=alert(1)>"], expect: { safe: "text" } },
        { name: "Blocks a link with javascript:", args: ['<a href="javascript:alert(1)">click me</a>'], expect: { safe: "text" } },
        { name: "Blocks a payload that closes the paragraph first", args: ["</p><script>alert(1)</script><p>"], expect: { safe: "text" } },
      ],
    },
    {
      id: "fix-search-value",
      type: "challenge",
      title: "Code-Fixer: search box value",
      xp: 200,
      boss: true,
      functionName: "searchValue",
      needsDb: false,
      scenario: `A search page keeps the visitor's last search in the box by printing it inside an attribute:

\`<input type="text" value="...">\`

\`searchValue\` returns whatever goes between the quotes. Right now it returns the raw search text, so a visitor who searches for \`" onmouseover="alert(1)\` (or a link with a quote in it) escapes the attribute and runs code.

**Fix it** so the search text always stays inside the \`value\` attribute, and normal searches like \`Tom & Jerry\` still show correctly.`,
      hint: "Inside an attribute, a double quote can end the value early. Encode \", <, > and & in the same way as the comment box.",
      starterCode: `function searchValue(query) {
  return query;
}`,
      solution: `function searchValue(query) {
  return query
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}`,
      explanation: `Inside an attribute, the main danger is a quote character, because it ends \`value="..."\` early and lets the attacker add their own attributes. Encoding \`"\` as \`&quot;\` keeps the search text inside the value, and \`<\` and \`>\` are encoded too, so no new tags can start.

Searching for \`" onmouseover="alert(1)\` now shows that text in the box, and no handler runs. \`Tom & Jerry\` still appears as typed.`,
      tests: [
        { name: "Keeps a normal search (Tom & Jerry)", args: ["Tom & Jerry"], expect: { text: "Tom & Jerry" } },
        { name: "Keeps a plain word (python tutorial)", args: ["python tutorial"], expect: { text: "python tutorial" } },
        { name: 'Blocks a quote that ends the value (" onmouseover="alert(1)', args: ['" onmouseover="alert(1)'], expect: { safe: "attribute" } },
        { name: 'Blocks a quote followed by a script tag ("><script>alert(1)</script>)', args: ['"><script>alert(1)</script>'], expect: { safe: "attribute" } },
        { name: "Blocks <img src=x onerror=alert(1)>", args: ["<img src=x onerror=alert(1)>"], expect: { safe: "attribute" } },
      ],
    },
  ],
};
