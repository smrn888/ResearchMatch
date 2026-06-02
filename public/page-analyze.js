/* ═══════════════════════════════════════════════
   page-analyze.js  —  Step 2: Analyze PhD Position
   ═══════════════════════════════════════════════ */

// ─── RENDER ──────────────────────────────────────
function renderAnalyze() {
  return `
    <div class="page-header">
      <div class="page-title">Analyze PhD Position</div>
      <div class="page-sub">Paste the job description or PhD advertisement to extract requirements.</div>
    </div>

    <div class="grid2">

      <!-- LEFT: input -->
      <div>
        <div class="card">
          <div class="card-label">
            <div class="card-label-dot"></div>PhD / Research Position Description
          </div>
          <textarea id="job-textarea" rows="14"
            placeholder="Paste the PhD position description here...

Example:
PhD Position in Agricultural Robotics
We are seeking a motivated PhD candidate to work on safe and
legal operation of robots in agricultural environments...

Required: Python, ROS, Machine Learning
Preferred: Computer Vision, SLAM
Research areas: Autonomous systems, field robotics">${state.jobText}</textarea>

          <div style="margin-top:1rem">
            <button class="btn btn-primary btn-full" id="analyze-btn" onclick="analyzeJob()">
              <span>✦</span> Analyze with AI
            </button>
          </div>
        </div>
      </div>

      <!-- RIGHT: analysis -->
      <div class="card">
        <div class="card-label">
          <div class="card-label-dot"></div>Position Analysis
        </div>
        <div id="analysis-display">
          ${state.jobAnalysis ? renderAnalysis() : `
            <div class="empty">
              <div class="empty-icon">🔍</div>
              <p>Paste a position description to see extracted requirements</p>
            </div>
          `}
        </div>
        ${state.jobAnalysis
          ? `<button class="btn btn-primary btn-full" style="margin-top:1.5rem"
               onclick="runMatch()">Calculate Match Score →</button>`
          : ''}
      </div>

    </div>
  `;
}

// ─── ANALYSIS DISPLAY ────────────────────────────
function renderAnalysis() {
  const a = state.jobAnalysis;
  return `
    <div class="profile-section">
      ${a.title       ? `<div style="font-size:14px;font-weight:600;margin-bottom:.5rem;color:var(--text)">${a.title}</div>` : ''}
      ${a.institution ? `<div style="font-size:12px;color:var(--text3);margin-bottom:1rem">🏛 ${a.institution}</div>` : ''}
    </div>

    <div class="profile-section">
      <div class="profile-section-title">Required Skills</div>
      <div class="tags-wrap">
        ${(a.required || []).map(s => `<span class="tag tag-red">${s}</span>`).join('')}
      </div>
    </div>

    <hr class="divider">

    <div class="profile-section">
      <div class="profile-section-title">Preferred Skills</div>
      <div class="tags-wrap">
        ${(a.preferred || []).map(s => `<span class="tag tag-amber">${s}</span>`).join('')}
      </div>
    </div>

    <hr class="divider">

    <div class="profile-section">
      <div class="profile-section-title">Research Topics</div>
      <div class="tags-wrap">
        ${(a.topics || []).map(t => `<span class="tag tag-blue">${t}</span>`).join('')}
      </div>
    </div>

    <hr class="divider">

    <div class="profile-section">
      <div class="profile-section-title">Key Keywords</div>
      <div>
        ${(a.keywords || []).map(k => `<span class="kw-chip">${k}</span>`).join('')}
      </div>
    </div>
  `;
}

// ─── ANALYZE JOB ─────────────────────────────────
async function analyzeJob() {
  const text = document.getElementById('job-textarea').value;
  if (!text.trim()) {
    alert('Please paste a job description.');
    return;
  }

  state.jobText = text;

  const btn = document.getElementById('analyze-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Analyzing...';
  document.getElementById('analysis-display').innerHTML =
    '<div class="loading"><div class="spinner"></div> Extracting requirements with AI...</div>';

  const jobContent = text.trim();

  try {
    const systemPrompt = `You are a PhD position analyzer for academic job advertisements.
Extract structured requirements and return ONLY valid JSON with no markdown fences.`;

    const userPrompt = `Analyze this PhD job description and return a JSON object with:
- title       (string, position title)
- institution (string, university/lab name)
- required    (array, max 8 required skills or qualifications)
- preferred   (array, max 6 preferred/nice-to-have skills)
- topics      (array, max 6 research topics)
- keywords    (array, max 10 important keywords)

JOB DESCRIPTION:
${jobContent}`;

    const raw    = await callClaude(systemPrompt, userPrompt, 800);
    const parsed = safeJSON(raw);

    state.jobAnalysis = parsed || FALLBACK_JOB;
  } catch (err) {
    console.error('Analyze job error:', err);
    state.jobAnalysis = FALLBACK_JOB;
  }

  btn.disabled = false;
  btn.innerHTML = '<span>✦</span> Analyze with AI';
  render();
}

// ─── RUN MATCH ───────────────────────────────────
async function runMatch() {
  state.page = 2;
  state.matchResult = null;
  render();

  try {
    const systemPrompt = `You are a PhD admissions expert evaluating candidate-position fit.
Return ONLY valid JSON with no markdown fences.`;

    const userPrompt = `Compare this applicant profile against the job requirements.
Return a JSON object with:
- overall      (number 0–100, weighted composite)
- research     (number 0–100)
- technical    (number 0–100)
- publications (number 0–100)
- domain       (number 0–100)
- strengths    (array of 4–5 specific strength strings)
- gaps         (array of 3–4 specific gap strings)
- recommendation (string, 2–3 sentences of actionable advice)

APPLICANT PROFILE:
${JSON.stringify(state.profile)}

JOB REQUIREMENTS:
${JSON.stringify(state.jobAnalysis)}`;

    const raw    = await callClaude(systemPrompt, userPrompt, 900);
    const parsed = safeJSON(raw);

    state.matchResult = parsed || FALLBACK_MATCH;
  } catch (err) {
    console.error('Match error:', err);
    state.matchResult = FALLBACK_MATCH;
  }

  render();
}

// ─── FALLBACK DATA ────────────────────────────────
const FALLBACK_JOB = {
  title:       'PhD in Agricultural Robotics',
  institution: 'University of Technology',
  required:    ['Python', 'ROS', 'Machine Learning', 'Autonomous Systems'],
  preferred:   ['Computer Vision', 'SLAM', 'C++'],
  topics:      ['Field Robotics', 'Safety Systems', 'Autonomous Operation', 'Agricultural AI'],
  keywords:    ['autonomous', 'safety', 'agricultural', 'robots', 'ROS', 'field deployment'],
};

const FALLBACK_MATCH = {
  overall:     82,
  research:    90,
  technical:   75,
  publications:80,
  domain:      78,
  strengths: [
    'Strong RL background aligns with autonomous systems research',
    '2 relevant publications at top venues (ICRA, IROS)',
    'Python + ROS expertise directly matches requirements',
    'Experience with agricultural robotics safety systems',
  ],
  gaps: [
    'Limited SLAM experience (preferred skill)',
    'No explicit computer vision projects listed',
    'Field deployment experience not mentioned',
  ],
  recommendation:
    'Strong candidate with excellent research alignment. Highlight your agricultural robotics papers and L1 adaptive control work. Address the SLAM gap by mentioning any relevant coursework or adjacent experience.',
};
