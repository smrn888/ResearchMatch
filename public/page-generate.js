/* ═══════════════════════════════════════════════
   page-generate.js  —  Step 4: Generate Documents
   Tabs: Cover Letter | Email Template | Interview Questions
   ═══════════════════════════════════════════════ */

const TAB_LABELS = ['Cover Letter', 'Email Template', 'Interview Questions'];

// ─── MAIN RENDER ─────────────────────────────────
function renderGenerate() {
  const activeTab = state.genTab || 0;

  return `
    <div class="page-header">
      <div class="page-title">Generate Documents</div>
      <div class="page-sub">
        AI-powered personalized documents based on your profile and the position.
      </div>
    </div>

    <div class="tabs">
      ${TAB_LABELS.map((label, i) => `
        <div class="tab ${i === activeTab ? 'active' : ''}"
             onclick="switchTab(${i})">${label}</div>
      `).join('')}
    </div>

    <div id="tab-content">
      ${activeTab === 0 ? renderCoverLetterTab()   : ''}
      ${activeTab === 1 ? renderEmailTab()          : ''}
      ${activeTab === 2 ? renderInterviewTab()      : ''}
    </div>
  `;
}

function switchTab(i) {
  state.genTab = i;
  render();
}

// ═══════════════════════════════════════════════
// TAB 1 — COVER LETTER
// ═══════════════════════════════════════════════
function renderCoverLetterTab() {
  return `
    <div class="grid2">

      <!-- Options panel -->
      <div style="display:flex;flex-direction:column;gap:1rem">
        <div class="card">
          <div class="card-label">
            <div class="card-label-dot"></div>Options
          </div>
          <div class="gen-options">
            <div>
              <div class="gen-opt-label">Tone</div>
              <select id="tone-sel" onchange="state.tone = this.value">
                <option value="professional"  ${state.tone === 'professional'  ? 'selected' : ''}>Professional</option>
                <option value="enthusiastic"  ${state.tone === 'enthusiastic'  ? 'selected' : ''}>Enthusiastic</option>
                <option value="concise"       ${state.tone === 'concise'       ? 'selected' : ''}>Concise</option>
              </select>
            </div>
            <div>
              <div class="gen-opt-label">Focus</div>
              <select id="focus-sel" onchange="state.focus = this.value">
                <option value="research"    ${state.focus === 'research'    ? 'selected' : ''}>Research Fit</option>
                <option value="technical"   ${state.focus === 'technical'   ? 'selected' : ''}>Technical Skills</option>
                <option value="motivation"  ${state.focus === 'motivation'  ? 'selected' : ''}>Motivation</option>
              </select>
            </div>
          </div>
          <button class="btn btn-primary btn-full" id="gen-letter-btn"
                  onclick="generateCoverLetter()">
            <span>✦</span> Generate Cover Letter
          </button>
        </div>

        <div class="card" style="font-size:12px;color:var(--text3);line-height:1.7">
          <div style="font-weight:500;color:var(--text2);margin-bottom:.5rem">What's included:</div>
          <div>✓ Personalized opening tied to your research</div>
          <div>✓ Highlight matching skills &amp; publications</div>
          <div>✓ Address position-specific requirements</div>
          <div>✓ Professional closing with clear intent</div>
        </div>
      </div>

      <!-- Output panel -->
      <div class="card" style="position:relative">
        <div class="card-label">
          <div class="card-label-dot"></div>Cover Letter
        </div>
        ${state.coverLetter ? `
          <div class="letter-output">
            <button class="copy-btn" onclick="copyText('cover-text')">Copy</button>
            <div id="cover-text">${state.coverLetter}</div>
          </div>
        ` : `
          <div class="empty">
            <div class="empty-icon">✉️</div>
            <p>Click generate to create your personalized cover letter</p>
          </div>
        `}
      </div>

    </div>
  `;
}

async function generateCoverLetter() {
  const btn = document.getElementById('gen-letter-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Generating...';

  try {
    const systemPrompt = `You are an expert academic writing assistant for PhD applications.
Write compelling, highly personalized cover letters. Be specific and avoid generic phrases.`;

    const userPrompt = `Write a ${state.tone} cover letter for a PhD application, focusing on ${state.focus}.

Applicant profile: ${JSON.stringify(state.profile || DEMO_PROFILE)}
Position: ${JSON.stringify(state.jobAnalysis || DEMO_JOB)}
Match strengths: ${JSON.stringify((state.matchResult || {}).strengths || [])}

Requirements:
- 3 paragraphs, 200–250 words total
- Start with "Dear Professor / Admissions Committee,"
- Mention the position title explicitly
- Reference specific publications or projects from the profile
- End with a professional closing
- Do NOT use placeholder text like [Name] — use the actual profile data`;

    const letter = await callClaude(systemPrompt, userPrompt, 900);
    state.coverLetter = letter.trim();
  } catch (err) {
    console.error('Cover letter error:', err);
    state.coverLetter = FALLBACK_COVER_LETTER;
  }

  btn.disabled = false;
  btn.innerHTML = '<span>✦</span> Generate Cover Letter';
  render();
}

// ═══════════════════════════════════════════════
// TAB 2 — EMAIL TEMPLATE
// ═══════════════════════════════════════════════
function renderEmailTab() {
  return `
    <div class="grid2">
      <div>
        <div class="card">
          <div class="card-label">
            <div class="card-label-dot"></div>Email Template
          </div>
          <p style="font-size:13px;color:var(--text2);margin-bottom:1rem;line-height:1.6">
            Generate a professional cold-email to reach out to the supervisor or lab directly.
          </p>
          <button class="btn btn-primary btn-full" id="gen-email-btn" onclick="generateEmail()">
            <span>✦</span> Generate Email
          </button>
        </div>
      </div>

      <div class="card">
        <div class="card-label">
          <div class="card-label-dot"></div>Email Draft
        </div>
        ${state.emailTemplate ? `
          <div style="margin-bottom:.5rem">
            <div style="font-size:11px;color:var(--text3);margin-bottom:3px">Subject</div>
            <div style="font-size:13px;color:var(--accent2);font-weight:500">
              ${state.emailSubject || 'PhD Application Inquiry'}
            </div>
          </div>
          <hr class="divider">
          <div class="letter-output" style="min-height:150px">
            <button class="copy-btn" onclick="copyText('email-text')">Copy</button>
            <div id="email-text">${state.emailTemplate}</div>
          </div>
        ` : `
          <div class="empty">
            <div class="empty-icon">📬</div>
            <p>Click generate to create your email template</p>
          </div>
        `}
      </div>
    </div>
  `;
}

async function generateEmail() {
  const btn = document.getElementById('gen-email-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Generating...';

  try {
    const systemPrompt = `You are an academic email writing expert.
Write concise, professional emails for PhD inquiries.
Return ONLY valid JSON with no markdown fences.`;

    const userPrompt = `Write a cold-email (150–180 words) from a prospective PhD student to a professor.
Return JSON: { "subject": "...", "body": "..." }

Profile: ${JSON.stringify(state.profile || DEMO_PROFILE)}
Position: ${JSON.stringify(state.jobAnalysis || DEMO_JOB)}

Requirements:
- Subject line is specific (mention the position and a key skill)
- Body is formal but warm
- Mention 1–2 specific publications or projects
- End with a clear call to action`;

    const raw    = await callClaude(systemPrompt, userPrompt, 700);
    const parsed = safeJSON(raw);

    if (parsed && parsed.body) {
      state.emailTemplate = parsed.body;
      state.emailSubject  = parsed.subject;
    } else {
      state.emailTemplate = raw;
      state.emailSubject  = 'PhD Inquiry';
    }
  } catch (err) {
    console.error('Email error:', err);
    state.emailTemplate = FALLBACK_EMAIL;
    state.emailSubject  = `Inquiry: PhD in ${(state.jobAnalysis || {}).title || 'Robotics'}`;
  }

  btn.disabled = false;
  btn.innerHTML = '<span>✦</span> Generate Email';
  render();
}

// ═══════════════════════════════════════════════
// TAB 3 — INTERVIEW QUESTIONS
// ═══════════════════════════════════════════════
function renderInterviewTab() {
  return `
    <div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1.25rem">
        <div style="font-size:13px;color:var(--text2)">
          Personalized interview prep based on your profile and the position
        </div>
        <button class="btn btn-outline" id="gen-iq-btn" onclick="generateInterviewQs()">
          ${state.interviewQs ? '↻ Regenerate' : '✦ Generate Questions'}
        </button>
      </div>
      ${state.interviewQs ? renderInterviewQs() : `
        <div class="empty" style="padding:4rem">
          <div class="empty-icon">🎯</div>
          <p>Generate AI-powered interview questions tailored to this position</p>
        </div>
      `}
    </div>
  `;
}

function renderInterviewQs() {
  const qs = state.interviewQs;
  const categories = [
    { label: 'Technical',   key: 'technical',   tagClass: 'tag-purple' },
    { label: 'Research',    key: 'research',    tagClass: 'tag-blue'   },
    { label: 'Motivation',  key: 'motivation',  tagClass: 'tag-green'  },
    { label: 'Behavioral',  key: 'behavioral',  tagClass: 'tag-amber'  },
  ];

  let questionNumber = 1;

  return categories
    .map(({ label, key, tagClass }) => {
      const questions = qs[key] || [];
      if (!questions.length) return '';
      return `
        <div style="margin-bottom:1.5rem">
          <div style="display:flex;align-items:center;gap:.5rem;margin-bottom:.75rem">
            <span class="tag ${tagClass}">${label}</span>
          </div>
          ${questions.map(q => `
            <div class="q-item">
              <div class="q-num">${questionNumber++}.</div>
              <div class="q-text">${q}</div>
            </div>
          `).join('')}
        </div>
      `;
    })
    .join('');
}

async function generateInterviewQs() {
  const btn = document.getElementById('gen-iq-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Generating...';

  try {
    const systemPrompt = `You are a PhD interview preparation expert.
Generate targeted, specific interview questions. Return ONLY valid JSON with no markdown fences.`;

    const userPrompt = `Generate 12 interview questions for this PhD application.
Return a JSON object with exactly these 4 arrays of 3 questions each:
- technical   (coding, algorithms, methods)
- research    (papers, methodology, contributions)
- motivation  (why this lab/topic, future goals)
- behavioral  (teamwork, failure, communication)

Make each question specific to the applicant's profile and the position.

Profile: ${JSON.stringify(state.profile || DEMO_PROFILE)}
Position: ${JSON.stringify(state.jobAnalysis || DEMO_JOB)}`;

    const raw    = await callClaude(systemPrompt, userPrompt, 1000);
    const parsed = safeJSON(raw);

    state.interviewQs = parsed || FALLBACK_INTERVIEW_QS;
  } catch (err) {
    console.error('Interview Qs error:', err);
    state.interviewQs = FALLBACK_INTERVIEW_QS;
  }

  btn.disabled = false;
  btn.innerHTML = '↻ Regenerate';
  render();
}

// ─── UTILITY ─────────────────────────────────────
function copyText(elementId) {
  const el = document.getElementById(elementId);
  if (!el) return;
  navigator.clipboard.writeText(el.textContent || el.innerText);
  const btn = el.parentElement.querySelector('.copy-btn');
  if (btn) {
    btn.textContent = 'Copied!';
    setTimeout(() => (btn.textContent = 'Copy'), 2000);
  }
}

// ─── FALLBACK DATA ────────────────────────────────
const DEMO_PROFILE = {
  name: 'Alex Chen', email: 'alex@university.edu',
  skills: ['Python', 'ROS', 'Machine Learning', 'C++'],
  research: ['Autonomous Robotics', 'Adaptive Control'],
  publications: ['Chen et al. (2023) L1 Adaptive Control for UAVs — ICRA'],
};

const DEMO_JOB = {
  title: 'PhD in Agricultural Robotics',
  required: ['Python', 'ROS', 'Machine Learning'],
};

const FALLBACK_COVER_LETTER = `Dear Professor / Admissions Committee,

I am writing to express my strong interest in the PhD position in Agricultural Robotics at your institution. With a background in autonomous robotics and two publications at ICRA and IROS, I am confident in my ability to contribute meaningfully to your research on safe robot operation in agricultural environments.

My technical expertise in Python, ROS, and reinforcement learning directly addresses the core requirements of this position. My published work on L1 Adaptive Control for UAVs demonstrates the kind of rigorous, application-focused research methodology your group values. I am particularly excited about the challenge of deploying autonomous systems in unstructured field environments, an area where my control systems background provides a strong foundation.

I would welcome the opportunity to discuss how my research experience aligns with your group's goals. I am available for an interview at your convenience and can provide code repositories and full publication details upon request.

Sincerely,
Alex Chen`;

const FALLBACK_EMAIL = `Dear Professor,

I am writing to inquire about the PhD position in Agricultural Robotics at your lab. My research background in autonomous robotics and adaptive control, combined with publications at ICRA 2023 and IROS 2022, aligns closely with your group's focus on safe field robot deployment.

I believe my expertise in Python, ROS, and reinforcement learning would allow me to contribute effectively from the first semester. I have attached my CV and would be happy to arrange a brief call at your convenience.

Thank you for your time and consideration.

Best regards,
Alex Chen`;

const FALLBACK_INTERVIEW_QS = {
  technical: [
    'Explain L1 Adaptive Control and its advantages in uncertain or time-varying environments.',
    'Describe your experience implementing ROS navigation stacks — what were the main challenges?',
    'How would you formally verify safety guarantees for a robot operating near humans in a field?',
  ],
  research: [
    'Walk me through your ICRA 2023 paper — what was the key contribution and how did you validate it?',
    'What gap in the agricultural robotics literature does this PhD project address?',
    'How do you approach experimental design when ground-truth is hard to obtain in field settings?',
  ],
  motivation: [
    'Why this specific lab and supervisor for your PhD rather than other groups in this area?',
    'What concrete problem in agricultural automation do you want to have solved by the end of your PhD?',
    'Where do you see yourself professionally 10 years after completing this degree?',
  ],
  behavioral: [
    'Tell me about a time a robot experiment failed badly — how did you debug it and what did you learn?',
    'How do you stay productive on a long-term project when progress is slow or unclear?',
    'Describe a situation where you had to collaborate closely with engineers from a different discipline.',
  ],
};
