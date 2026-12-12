const { AiError, startCompletion, chatOnce, readTokens } = require("../services/aiAssistant");

const MAX_MESSAGES = 20; // older messages are dropped, so long chats stay cheap
const MAX_CHARS = 2000;
const LIMIT_PER_HOUR = 30; // per student, to keep API costs under control
const HOUR_MS = 60 * 60 * 1000;

// In-memory limit: resets when the server restarts. Good enough for a class project.
const recentRequests = new Map(); // userId -> timestamps of recent requests

function withinLimit(userId) {
  const now = Date.now();
  const times = (recentRequests.get(userId) || []).filter((time) => now - time < HOUR_MS);
  if (times.length >= LIMIT_PER_HOUR) {
    recentRequests.set(userId, times);
    return false;
  }
  times.push(now);
  recentRequests.set(userId, times);
  return true;
}

function parseMessages(body) {
  const list = body && Array.isArray(body.messages) ? body.messages.slice(-MAX_MESSAGES) : null;
  if (!list || list.length === 0) {
    return { error: "Send at least one message" };
  }

  const messages = [];
  for (const item of list) {
    if (!item || (item.role !== "user" && item.role !== "assistant") || typeof item.content !== "string") {
      return { error: "Each message needs a role (user or assistant) and some text" };
    }
    const content = item.content.trim();
    if (!content) continue;
    if (content.length > MAX_CHARS) {
      return { error: `Messages must be ${MAX_CHARS} characters or fewer` };
    }
    messages.push({ role: item.role, content });
  }

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return { error: "The last message must be from you" };
  }
  return { messages };
}

function sendError(res, error) {
  const status = error instanceof AiError ? error.status : 500;
  const message = error instanceof AiError ? error.message : "Something went wrong with the AI assistant";
  if (!(error instanceof AiError)) console.error(error);
  return res.status(status).json({ message });
}

// POST /api/ai/chat → { reply }
const chat = async (req, res) => {
  const parsed = parseMessages(req.body);
  if (parsed.error) return res.status(400).json({ message: parsed.error });
  if (!withinLimit(req.user.id)) {
    return res.status(429).json({ message: `You've used all ${LIMIT_PER_HOUR} assistant messages for this hour. Try again later.` });
  }

  try {
    const reply = await chatOnce(parsed.messages);
    return res.status(200).json({ reply });
  } catch (error) {
    return sendError(res, error);
  }
};

// POST /api/ai/chat/stream → text/event-stream, one `data: {"token": "..."}` per piece, then `data: [DONE]`
const chatStream = async (req, res) => {
  const parsed = parseMessages(req.body);
  if (parsed.error) return res.status(400).json({ message: parsed.error });
  if (!withinLimit(req.user.id)) {
    return res.status(429).json({ message: `You've used all ${LIMIT_PER_HOUR} assistant messages for this hour. Try again later.` });
  }

  // Stop calling OpenAI if the student closes the page or navigates away.
  const controller = new AbortController();
  res.on("close", () => controller.abort());

  try {
    // Connecting happens before the stream starts, so errors can still return a normal JSON message.
    const upstream = await startCompletion(parsed.messages, { stream: true, signal: controller.signal });

    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    });
    await readTokens(upstream, (token) => {
      res.write(`data: ${JSON.stringify({ token })}\n\n`);
    });
    res.write("data: [DONE]\n\n");
    res.end();
  } catch (error) {
    if (controller.signal.aborted) return undefined; // the student left; nothing to send

    if (res.headersSent) {
      // Already streaming, so the error has to go into the reply itself.
      res.write(`data: ${JSON.stringify({ token: "\n\n_The reply was interrupted. Please try again._" })}\n\n`);
      res.write("data: [DONE]\n\n");
      return res.end();
    }
    return sendError(res, error);
  }
  return undefined;
};

module.exports = { chat, chatStream };
