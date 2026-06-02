/* ═══════════════════════════════════════════════
   page-results.js  —  Step 3: Match Results
   ═══════════════════════════════════════════════ */

// ─── RENDER ──────────────────────────────────────
function renderResults() {

  // Loading state (match still being calculated)
  if (!state.matchResult) {
    return `
      <div class="page-header">
        <div class="page-title">Match Results</div>
      </div>
      <div class="card" style="text-align:center;padding:3rem">
        <div class="loading" style="justify-content:center">
          <div class="spinner"></div> Calculating match with AI...
        </div>
      </div>
    `;
  }

  const m   = state.matchResult;
  const pct = m.overall || 82;

  // SVG ring chart constants
  const r     = 80;
  const cx    = 90;
  const cy    = 90;
  const circ  = 2 * Math.PI * r;
  const dash  = circ * (pct / 100);

  // Color based on score
  const ringColor = pct >= 80 ? '#34D399'
                  : pct >= 60 ? '#FBBF24'
                  :             '#F87171';

  // Four dimension bars
  const bars = [
    { label: 'Research',     value: m.research     || 90, color: '#6C63FF' },
    { label: 'Technical',    value: m.technical    || 75, color: '#60A5FA' },
    { label: 'Publications', value: m.publications || 80, color: '#34D399' },
    { label: 'Domain',       value: m.domain       || 78, color: '#FBBF24' },
  ];

  return `
    <div class="page-header">
      <div class="page-title">Match Results</div>
      <div class="page-sub">AI analysis of your profile against the position requirements.</div>
    </div>

    <div class="grid2">

      <!-- LEFT: ring chart + bars -->
      <div>
        <div class="card">
          <div class="card-label">
            <div class="card-label-dot"></div>Overall Match Score
          </div>

          <div class="score-ring-wrap">
            <svg width="180" height="180" viewBox="0 0 180 180" class="ring-svg">
              <!-- Track -->
              <circle cx="${cx}" cy="${cy}" r="${r}"
                fill="none" stroke="var(--bg3)" stroke-width="12"/>
              <!-- Progress -->
              <circle cx="${cx}" cy="${cy}" r="${r}"
                fill="none"
                stroke="${ringColor}"
                stroke-width="12"
                stroke-dasharray="${dash.toFixed(2)} ${circ.toFixed(2)}"
                stroke-dashoffset="${(circ * 0.25).toFixed(2)}"
                stroke-linecap="round"
                style="transition: stroke-dasharray 1.2s ease"/>
              <!-- Label -->
              <text x="${cx}" y="85" text-anchor="middle"
                style="font-family:'DM Serif Display',serif;font-size:2.5rem;fill:var(--text);font-weight:400">
                ${pct}%
              </text>
              <text x="${cx}" y="105" text-anchor="middle"
                style="font-size:11px;fill:var(--text3)">
                Overall Match
              </text>
            </svg>

            <!-- Score bars -->
            <div class="score-bars" style="width:100%;margin-top:.5rem">
              ${bars.map(b => `
                <div class="score-bar-row">
                  <div class="score-bar-label">${b.label}</div>
                  <div class="score-bar-track">
                    <div class="score-bar-fill"
                         style="width:${b.value}%;background:${b.color}"></div>
                  </div>
                  <div class="score-bar-pct">${b.value}%</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </div>

      <!-- RIGHT: insights + recommendation -->
      <div style="display:flex;flex-direction:column;gap:1.5rem">

        <div class="card">
          <div class="card-label">
            <div class="card-label-dot" style="background:var(--green)"></div>Strengths
          </div>
          <div class="insight-list">
            ${(m.strengths || []).map(s => `
              <div class="insight-item">
                <span class="insight-icon">✓</span>${s}
              </div>
            `).join('')}
          </div>
        </div>

        <div class="card">
          <div class="card-label">
            <div class="card-label-dot" style="background:var(--amber)"></div>Gaps to Address
          </div>
          <div class="insight-list">
            ${(m.gaps || []).map(g => `
              <div class="insight-item">
                <span class="insight-icon">△</span>${g}
              </div>
            `).join('')}
          </div>
        </div>

        ${m.recommendation ? `
        <div class="card"
             style="border-color:rgba(108,99,255,.3);background:rgba(108,99,255,.06)">
          <div class="card-label">
            <div class="card-label-dot" style="background:var(--accent)"></div>AI Recommendation
          </div>
          <p style="font-size:13px;line-height:1.7;color:var(--text2)">
            ${m.recommendation}
          </p>
        </div>` : ''}

        <button class="btn btn-primary btn-full" onclick="goTo(3)">
          Generate Documents →
        </button>

      </div>
    </div>
  `;
}
