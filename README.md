# FoundrReach

An explainable founder discovery and personalised cold-outreach workspace for candidates exploring opportunities at Indian startups. Built for the Proofr Full-Stack Tech Intern assignment.

FoundrReach turns a candidate's resume and career preferences into ranked founder recommendations, source-backed contact research and editable outreach drafts. It also supports safe test-email delivery and an outreach pipeline.

**Demo safety:** this is a local, single-user MVP. Test emails can only be sent to the configured sender's own email address. No real founder outreach is enabled.

## Features

- PDF resume parsing and editable candidate profile, including skills, education, projects and career preferences.
- Searchable startup and founder directory, with source URLs and enriched professional background where available.
- Explainable founder ranking, match reasons, data coverage and criterion-level scores.
- Manual contact extraction from supplied public webpage content, plus opt-in website-based discovery on reviewed domains.
- Email syntax and DNS/MX checks, with explicit distinction between domain validity and mailbox ownership.
- Rule-based personalised email generation, adjustable purpose and tone, editing, copying and draft persistence.
- SMTP test sending to the configured sender's own inbox, with submission history and duplicate-draft protection.
- Messages, outreach pipeline, notes, in-app follow-up reminders, dynamic dashboard and settings.

## Product Demo
This video demonstrates the end-to-end workflow of **FoundrReach**, from resume parsing and intelligent founder matching to personalised email generation, professional contact verification, secure test email delivery, and outreach pipeline management.

The walkthrough showcases the application's core features, user interface, and real-time interaction between the frontend, backend, and database.

**Note:** All emails demonstrated are sent exclusively to a configured personal test email address. No actual founders are contacted.

https://github.com/user-attachments/assets/43f1628e-c7c3-44c1-af14-c83f29c89250

## Technology stack

| Layer | Technology |
| --- | --- |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Navigation and data fetching | React Router, TanStack Query, Axios |
| Backend | Python, FastAPI, Pydantic, SQLAlchemy |
| Database | SQLite |
| Resume processing | PyMuPDF |
| Data sourcing | Wikidata SPARQL, JSON dataset, CSV import |
| Contact checks | Regular expressions, dnspython, HTTPS retrieval |
| Email delivery | Python smtplib, Gmail SMTP with STARTTLS |

## Architecture

```mermaid
flowchart TD
    UI[React TypeScript UI] --> API[FastAPI REST API]
    API --> DB[(SQLite)]
    API --> Parser[PDF resume parser]
    API --> Match[Explainable matching]
    API --> Draft[Email template generator]
    API --> Contact[Contact discovery and DNS checks]
    API --> SMTP[SMTP test sender]
    SMTP --> Own[Configured sender inbox only]
    Data[Wikidata and reviewed CSV/JSON data] --> Seed[Ingestion and seed scripts]
    Seed --> DB
    Contact --> Public[Approved public websites]
```

## Quick start

### Prerequisites

- Python 3.14 (development version used for this project)
- Node.js compatible with the locked Vite version; a current Node.js LTS release is recommended
- npm and Git
- Optional: a Gmail account with an app password for test sending

### 1. Clone the repository

```bash
git clone https://github.com/ibrahimkhan0/FoundrReach.git
cd FoundrReach
```

### 2. Set up the backend

From the repository root, on macOS/Linux:

```bash
cd backend
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
cp .env.example .env
mkdir -p data
```

On Windows PowerShell, activate the environment with `.venv\Scripts\Activate.ps1` and copy the example configuration using `Copy-Item .env.example .env`.

Ensure the local backend configuration uses `DATABASE_URL=sqlite:///./data/foundrreach.db`, `DEMO_MODE=true`, and the frontend origin `http://localhost:5173`. Keep SMTP disabled initially.

Start the backend once to initialise the database:

```bash
python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

In a second terminal, from `backend/` with the virtual environment activated, seed the bundled processed dataset:

```bash
python -m scripts.seed_database
```

The seed operation is intended to be idempotent. The bundled dataset avoids requiring a live Wikidata request during initial setup.

### 3. Set up the frontend

In a separate terminal, from the repository root:

```bash
cd frontend
npm ci
cp .env.example .env
npm run dev -- --host 127.0.0.1
```

Set `VITE_API_URL=http://localhost:8000/api` in the frontend configuration if needed.

- Application: http://localhost:5173
- Swagger API documentation: http://localhost:8000/docs

### 4. Try the demo

1. Open My Profile or Onboarding and upload a PDF resume (up to 5 MB), or enter details manually.
2. Review the extracted sections and select preferred roles and industries.
3. Open Discover and inspect ranked founder recommendations and match explanations.
4. Open a founder profile, review sources and explore contact discovery.
5. Generate an email, review its content and save the draft.
6. Optionally configure SMTP and send a test email to yourself.
7. Review Messages, Pipeline, follow-up reminders and Dashboard statistics.

## Optional SMTP test sending

The application works without SMTP credentials; generation, draft saving and tracking do not require email delivery.

To enable test sending, configure the **local** `backend/.env` file:

```dotenv
SMTP_ENABLED=true
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-email@gmail.com
SMTP_PASSWORD=your-app-password
TEST_RECIPIENT_EMAIL=your-email@gmail.com
```

Use your own Gmail account, enable two-step verification and generate an app password where supported by Google. Restart the backend after changing configuration. The configured sender and test recipient must match. Save a draft before clicking **Send test email**. A successful SMTP submission is tracked as `test_sent`, not real founder outreach.

Never commit credentials. Do not expose this unauthenticated demo publicly with SMTP enabled. Revoke the app password when it is no longer needed.

## Data sourcing

The bundled dataset was sourced primarily from Wikidata's structured public data using SPARQL, with filtering, deduplication and additional founder enrichment. Wikidata structured data is available under CC0. Individual linked external websites may have separate terms.

The last recorded cleaned dataset contained **41 companies and 46 founders**. These are a curated starter dataset, not an exhaustive or independently verified list of active Indian startups or open jobs.

Founder profiles include source URLs and available biography, education and professional experience. Missing information remains missing instead of being invented. The processed public dataset is separate from the local SQLite database, which is not committed.

Relevant scripts (run from `backend/`):

- `scripts/fetch_startups.py` — initial Wikidata collection.
- `scripts/enrich_founders.py` — structured founder enrichment.
- `scripts/import_csv.py` — supplementary CSV ingestion.
- `scripts/seed_database.py` — populate the local database.
- `scripts/export_dataset.py` — export public dataset without private contact/profile/outreach data.
- `scripts/audit_email_domains.py` — audit company mail domains.

The bundled dataset is preferred for repeatable evaluation. Re-running external ingestion can change counts or encounter rate limits.

## Explainable matching

Matching is deterministic and uses available candidate and founder/company information.

| Criterion | Maximum points |
| --- | ---: |
| Industry alignment | 25 |
| Technical skills | 20 |
| Shared education | 15 |
| Professional background | 15 |
| Interests | 10 |
| Location | 10 |
| Founder role | 5 |
| Total | 100 |

The confirmed match score reflects supported matches. Data coverage indicates how much weighted evidence is available; alignment normalises confirmed points against available evidence where applicable. A low confirmed score may reflect sparse source data rather than poor suitability. The score is not a probability of hiring or receiving a reply.

## Contact discovery and verification

Manual discovery extracts candidate addresses from user-supplied public content and records the supplied source URL. Automatic discovery uses the stored company website, an explicit reviewed-domain allowlist (`backend/data/processed/approved_domains.json`), robots rules and bounded HTTPS requests to predefined public pages. It does not bypass access restrictions, follow arbitrary redirects or guess addresses from names.

Automatic discovery has been exercised with mocked page retrieval; successful live discovery on approved websites remains unverified. The default allowlist may be empty. Manual discovery remains available as a fallback. Website terms must be reviewed before approving a domain, and robots parser limitations require further review before production use.

DNS/MX checks establish mail-domain infrastructure only. They do not verify mailbox existence, ownership or deliverability. Generic company inboxes are distinguished from individual founder contacts in discovery results. Source and ownership review remains manual.

The last recorded company-domain audit reported 34 valid domains, 5 unverified and 2 invalid out of 41 companies; DNS results can change. No individual mailboxes were verified by that audit.

## Personalisation and outreach

Email generation uses rule-based templates and available match evidence rather than a paid LLM API. Users can choose internship, full-time or networking purposes and professional, friendly or concise tones. The editor displays the context used and allows users to review and modify the message before saving.

The outreach workflow records drafts, test submissions, failures or uncertain submissions, archived drafts and event history. Pipeline notes and follow-up times are stored locally. Reminders are displayed in the application; they do not trigger background notifications or automatic emails.

## API overview

All application endpoints are under `/api`; see Swagger for the exact request and response schemas.

| Endpoint group | Purpose |
| --- | --- |
| `/startups`, `/founders` | Search and retrieve company and founder information |
| `/profile` | Candidate profile and PDF resume parsing |
| `/matches` | Ranked recommendations and match explanations |
| `/contacts` | Contact discovery, review and domain verification |
| `/outreach/generate`, `/outreach/drafts` | Email generation and draft management |
| `/outreach/test-email/config` | Test sending configuration status |
| `/outreach/drafts/{draft_id}/send-test` | Safe SMTP test submission |
| `/outreach/messages`, `/outreach/pipeline` | Message history and follow-up management |

## Validation

The following checks passed in the development environment:

```bash
# frontend/
npm run build
npm run lint

# backend/ (virtual environment activated)
python -m pip check
python -m compileall -q app scripts
```

An actual SMTP test email was successfully received in the developer's own inbox. Mocked website discovery and live website discovery are separate validation activities. Full automated end-to-end test coverage is not claimed.

## Costs and limitations

- No paid data, LLM or email API is required for the local MVP. Manual research, hosting and future scale introduce costs.
- The dataset is small and professional background coverage is uneven.
- Resume parsing is text-based and may require correction, especially for scanned PDFs or complex layouts.
- Domain verification is not mailbox verification; contact ownership needs human review.
- Automatic discovery is deliberately restricted and has not been validated on a permitted live website.
- The single-user demo has no production authentication or multi-user isolation. Run locally, not as an exposed public service.
- SMTP acceptance is not proof of inbox delivery. An interrupted submission may have an uncertain outcome.
- There is no automatic reply detection or real founder email sending.

## Future improvements

Expand and improve the reviewed dataset, enhance resume parsing, validate approved-site contact retrieval, strengthen contact provenance and matching evidence, introduce authentication and user isolation, add automated integration tests and improve deployment readiness. A user-initiated job-description capture workflow could support more targeted outreach in a future release.

## Author

**Ibrahim Khan** — [GitHub](https://github.com/ibrahimkhan0)

Built as a full-stack engineering assignment for Proofr.
