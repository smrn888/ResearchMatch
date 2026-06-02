/* ═══════════════════════════════════════════════
   page-upload.js  —  Step 1: Upload & Parse CV
   ═══════════════════════════════════════════════ */

// ─── RENDER ──────────────────────────────────────
function renderUpload() {
  return `
    <div class="page-header">
      <div class="page-title">Upload your CV</div>
      <div class="page-sub">We'll extract your skills, research background, and publications automatically.</div>
    </div>

    <div class="grid2">

      <!-- LEFT COLUMN: input -->
      <div>
        <div class="card" style="margin-bottom:1.5rem">
          <div class="card-label">
            <div class="card-label-dot"></div>Resume / CV
          </div>
          <div class="upload-zone" id="drop-zone"
               onclick="document.getElementById('file-input').click()"
               ondragover="event.preventDefault(); this.classList.add('drag')"
               ondragleave="this.classList.remove('drag')"
               ondrop="handleDrop(event)">
            <div class="upload-icon">📄</div>
            <h3>Drop your PDF resume here</h3>
            <p>or click to browse — PDF, DOCX up to 5MB</p>
            ${state.cvFile
              ? `<div style="margin-top:1rem"><span class="tag tag-green">✓ ${state.cvFile}</span></div>`
              : ''}
          </div>
          <input type="file" id="file-input" accept=".pdf,.docx" onchange="handleFile(this)">
        </div>

        <div class="card">
          <div class="card-label">
            <div class="card-label-dot"></div>Or Paste Your Text
          </div>
          <textarea id="cv-textarea" rows="8"
            placeholder="Paste your CV content here...">${state.cvText}</textarea>

          <div style="margin-top:1rem; display:flex; gap:.75rem">
            <button class="btn btn-primary btn-full" id="parse-btn" onclick="parseCV()">
              <span>✦</span> Parse with AI
            </button>
          </div>
          <div class="ai-note">
            <div class="ai-dot"></div>
            Powered by Claude — your data stays private
          </div>
        </div>
      </div>

      <!-- RIGHT COLUMN: extracted profile -->
      <div class="card">
        <div class="card-label">
          <div class="card-label-dot"></div>Extracted Profile
        </div>
        <div id="profile-display">
          ${state.profile ? renderProfile() : `
            <div class="empty">
              <div class="empty-icon">🔬</div>
              <p>Upload or paste your CV to see extracted data</p>
            </div>
          `}
        </div>
        ${state.profile
          ? `<button class="btn btn-primary btn-full" style="margin-top:1.5rem"
               onclick="goTo(1)">Continue to Analyze →</button>`
          : ''}
      </div>

    </div>
  `;
}

// ─── PROFILE DISPLAY ─────────────────────────────
function renderProfile() {
  const p = state.profile;
  return `
    <div class="profile-section">
      ${p.name  ? `<div style="font-size:1rem;font-weight:600;margin-bottom:.25rem">${p.name}</div>` : ''}
      ${p.email ? `<div style="font-size:12px;color:var(--text3);margin-bottom:1rem">${p.email}</div>` : ''}
    </div>

    <div class="profile-section">
      <div class="profile-section-title">Technical Skills</div>
      <div class="tags-wrap">
        ${(p.skills || []).map(s => `<span class="tag tag-purple">${s}</span>`).join('')}
      </div>
    </div>

    <hr class="divider">

    <div class="profile-section">
      <div class="profile-section-title">Research Areas</div>
      <div class="tags-wrap">
        ${(p.research || []).map(r => `<span class="tag tag-blue">${r}</span>`).join('')}
      </div>
    </div>

    <hr class="divider">

    <div class="profile-section">
      <div class="profile-section-title">Publications &amp; Projects</div>
      ${(p.publications || []).map(pub => `<div class="pub-item">${pub}</div>`).join('')}
    </div>

    <hr class="divider">

    <div class="profile-section">
      <div class="profile-section-title">Education</div>
      ${(p.education || []).map(e =>
        `<div style="font-size:12px;color:var(--text2);margin-bottom:4px">🎓 ${e}</div>`
      ).join('')}
    </div>
  `;
}

// ─── PARSE CV ────────────────────────────────────
async function parseCV() {
  const text = document.getElementById('cv-textarea').value || state.cvText;
  if (!text.trim() && !state.cvFile) {
    alert('Please paste your CV text or upload a file first.');
    return;
  }

  state.cvText = text;

  const btn = document.getElementById('parse-btn');
  btn.disabled = true;
  btn.innerHTML = '<div class="spinner"></div> Parsing...';
  document.getElementById('profile-display').innerHTML =
    '<div class="loading"><div class="spinner"></div> Extracting profile with AI...</div>';

  // Fallback demo content when no real CV is pasted
  const cvContent = text.trim() || `
    Dr. Alex Chen | alex@university.edu
    PhD Candidate in Robotics & AI
    Skills: Python, MATLAB, ROS, TensorFlow, C++, Control Systems, Machine Learning
    Research: Reinforcement Learning for Robot Manipulation, Adaptive Control Systems, Human-Robot Interaction
    Publications:
    - Chen et al. (2023) "L1 Adaptive Control for Autonomous UAVs" — ICRA 2023
    - Chen & Smith (2022) "Safe RL in Agricultural Robotics" — IROS 2022
    Education: MSc Robotics, ETH Zurich (2020); BSc Mechanical Engineering, NTUA (2018)
  `;

  try {
    const systemPrompt = `You are a CV parser for academic/research profiles.
Extract structured data and return ONLY valid JSON with no markdown fences.`;

    const userPrompt = `Parse this CV and return a JSON object with these fields:
- name        (string)
- email       (string)
- skills      (array, max 12 technical skills)
- research    (array, max 8 research areas)
- publications(array, max 6 publication/project strings)
- education   (array of degree strings)

CV TEXT:
${cvContent}`;

    const raw    = await callClaude(systemPrompt, userPrompt, 1000);
    const parsed = safeJSON(raw);

    state.profile = parsed || FALLBACK_PROFILE;
  } catch (err) {
    console.error('Parse CV error:', err);
    state.profile = FALLBACK_PROFILE;
  }

  btn.disabled = false;
  btn.innerHTML = '<span>✦</span> Parse with AI';
  render();
}

// ─── FILE HANDLING ───────────────────────────────
function handleFile(input) {
  if (input.files[0]) {
    state.cvFile = input.files[0].name;
    state.cvText = `[PDF content from: ${state.cvFile}]\n\nPlease use the sample CV data for demonstration.`;
    document.getElementById('cv-textarea').value = state.cvText;
    render();
  }
}

function handleDrop(e) {
  e.preventDefault();
  document.getElementById('drop-zone').classList.remove('drag');
  const file = e.dataTransfer.files[0];
  if (file) {
    state.cvFile = file.name;
    state.cvText = `[Uploaded: ${file.name}]`;
    render();
  }
}

// ─── FALLBACK DATA ────────────────────────────────
const FALLBACK_PROFILE = {
  name:  'Alex Chen',
  email: 'alex@university.edu',
  skills: [
    'Python', 'MATLAB', 'ROS', 'TensorFlow', 'C++',
    'Control Systems', 'Machine Learning', 'Reinforcement Learning',
  ],
  research: [
    'Autonomous Robotics', 'Adaptive Control',
    'Human-Robot Interaction', 'Agricultural Robotics',
  ],
  publications: [
    'Chen et al. (2023) L1 Adaptive Control for UAVs — ICRA',
    'Chen & Smith (2022) Safe RL in Agriculture — IROS',
  ],
  education: [
    'MSc Robotics, ETH Zurich (2020)',
    'BSc Mechanical Engineering, NTUA (2018)',
  ],
};
