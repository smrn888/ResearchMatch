# ResearchMatch — AI PhD Application Assistant

An AI-powered SaaS MVP that helps researchers apply for PhD and research positions.
Built with vanilla JS + Anthropic Claude API.

---

## Project Structure

```
researchmatch/
├── index.html          ← Entry point (load all scripts here)
├── styles.css          ← All styles / design tokens
├── state.js            ← Global state + Claude API helper
├── page-upload.js      ← Step 1: Upload & parse CV
├── page-analyze.js     ← Step 2: Analyze PhD position + run match
├── page-results.js     ← Step 3: Match score & insights
├── page-generate.js    ← Step 4: Cover letter / email / interview Qs
└── app.js              ← Router, nav, main render loop  (load LAST)
```

---

## Quick Start (local)

### 1. Clone / download all files into one folder

### 2. Add your Anthropic API key

Open `state.js` and find the `callClaude` function.
Add your key to the headers:

```js
headers: {
  'Content-Type':      'application/json',
  'x-api-key':         'sk-ant-YOUR_KEY_HERE',
  'anthropic-version': '2023-06-01',
},
```

⚠️  Never commit your key to git. Use environment variables in production.

### 3. Serve with any static server

```bash
# Python
python -m http.server 3000

# Node
npx serve .

# VS Code → Live Server extension
```

Open http://localhost:3000

---

## How to Load Scripts in index.html

The scripts must load in this exact order:

```html
<script src="state.js"></script>
<script src="page-upload.js"></script>
<script src="page-analyze.js"></script>
<script src="page-results.js"></script>
<script src="page-generate.js"></script>
<script src="app.js"></script>   <!-- LAST -->
```

---

## Features

| Step | Feature | Claude prompt type |
|------|---------|-------------------|
| 1 | CV Parsing | JSON extraction |
| 2 | Job Analysis | JSON extraction |
| 2→3 | Match Scoring | JSON scoring (0–100) |
| 4a | Cover Letter | Long-form text |
| 4b | Email Template | JSON {subject, body} |
| 4c | Interview Questions | JSON {technical, research, motivation, behavioral} |

---

## Turning this into a Full SaaS

### Backend (Node.js + Express)

```
POST /api/parse-cv         → save to cv_data table
POST /api/analyze-job      → save to jobs table
POST /api/match            → save to analysis_results table
POST /api/generate-letter  → save to generated_documents table
POST /api/generate-email
POST /api/interview-qs
```

### Database (PostgreSQL)

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE cv_data (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  raw_text TEXT,
  parsed_profile JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  raw_text TEXT,
  analysis JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE analysis_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  cv_id UUID REFERENCES cv_data(id),
  job_id UUID REFERENCES jobs(id),
  match_result JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE generated_documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  analysis_id UUID REFERENCES analysis_results(id),
  type TEXT,          -- 'cover_letter' | 'email' | 'interview_qs'
  content TEXT,
  settings JSONB,     -- tone, focus, etc.
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### Environment variables (.env)

```
ANTHROPIC_API_KEY=sk-ant-...
DATABASE_URL=postgresql://user:pass@localhost:5432/researchmatch
PORT=3000
```

---

## Tech Stack

- **Frontend**: Vanilla JS (no framework needed for MVP)
- **Fonts**: DM Serif Display, DM Mono, Instrument Sans (Google Fonts)
- **AI**: Anthropic Claude (claude-sonnet-4-20250514)
- **Backend (optional)**: Node.js + Express
- **Database (optional)**: PostgreSQL

---

## License

MIT — free to use and modify.
