/* ═══════════════════════════════════════════════
   state.js  —  App state + Claude API helper
   ═══════════════════════════════════════════════ */

// ─── GLOBAL STATE ───────────────────────────────
const state = {
  page: 0,

  // Step 1 — CV
  cvText: '',
  cvFile: null,
  profile: null,

  // Step 2 — Job
  jobText: '',
  jobAnalysis: null,

  // Step 3 — Results
  matchResult: null,

  // Step 4 — Generate
  genTab: 0,
  tone: 'professional',
  focus: 'research',
  coverLetter: null,
  emailTemplate: null,
  emailSubject: null,
  interviewQs: null,
};

// ─── CLAUDE API ──────────────────────────────────

/**
 * Calls our secure Node.js backend proxy instead of exposing the API key.
 *
 * @param {string} systemPrompt
 * @param {string} userPrompt
 * @param {number} maxTokens
 * @returns {Promise<string>} raw text response
 */
async function callClaude(systemPrompt, userPrompt, maxTokens = 1500) {
  // اگر در پورت لوکال بودیم از آدرس localhost و در غیر این صورت از آدرس نسبی سرور Render استفاده می‌کند
  const BACKEND_URL = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'
    ? 'http://localhost:3000/api/claude'
    : '/api/claude'; // در حالت آنلاین، چون فرانت و بک‌اَند روی یک سرور هستند آدرس نسبی کافیست

  const response = await fetch(BACKEND_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      systemPrompt,
      userPrompt,
      maxTokens
    }),
  });

  if (!response.ok) {
    throw new Error(`خطا در سرور بک‌اَند: ${response.status}`);
  }

  const data = await response.json();
  
  // استخراج متن پاسخ هوش مصنوعی بر اساس ساختار استاندارد خروجی Anthropic
  if (data.content && data.content[0] && data.content[0].text) {
    return data.content[0].text;
  }
  
  throw new Error('فرمت پاسخ دریافتی از هوش مصنوعی معتبر نیست.');
}

/**
 * Safely parses a JSON response from Claude.
 * Strips ```json fences if present.
 */
function safeJSON(text) {
  try {
    const clean = text.replace(/```json|```/g, '').trim();
    return JSON.parse(clean);
  } catch (e) {
    return null;
  }
}
