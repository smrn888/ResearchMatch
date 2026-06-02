/* ═══════════════════════════════════════════════
   app.js  —  Router, Nav, and Main Render Loop
   
   Load order in index.html:
     1. state.js
     2. page-upload.js
     3. page-analyze.js
     4. page-results.js
     5. page-generate.js
     6. app.js          ← this file (last)
   ═══════════════════════════════════════════════ */

const STEP_LABELS = ['Upload CV', 'Analyze', 'Results', 'Generate'];

// ─── NAVIGATION ──────────────────────────────────
function goTo(index) {
  // Guard: don't skip steps
  if (index === 1 && !state.profile)    return;
  if (index === 2 && !state.jobAnalysis) return;
  if (index === 3 && !state.matchResult) return;

  state.page = index;
  render();
}

function isStepDone(i) {
  if (i === 0) return !!state.profile;
  if (i === 1) return !!state.jobAnalysis;
  if (i === 2) return !!state.matchResult;
  return false;
}

// ─── NAV RENDER ──────────────────────────────────
function renderNav() {
  const nav = document.getElementById('nav-steps');
  nav.innerHTML = STEP_LABELS.map((label, i) => `
    <div class="nav-step
                ${i === state.page  ? 'active' : ''}
                ${isStepDone(i)     ? 'done'   : ''}"
         onclick="goTo(${i})">
      ${label}
    </div>
  `).join('');
}

// ─── MAIN RENDER ─────────────────────────────────
function render() {
  renderNav();

  const main = document.getElementById('main-content');

  switch (state.page) {
    case 0: main.innerHTML = renderUpload();   break;
    case 1: main.innerHTML = renderAnalyze();  break;
    case 2: main.innerHTML = renderResults();  break;
    case 3: main.innerHTML = renderGenerate(); break;
  }
}

// ─── BOOT ────────────────────────────────────────
state.genTab = 0;
render();
