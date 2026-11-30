# EasyLaw — AI-Powered Smart Contract Generator & Case Management System

"EasyLaw" is a legal-tech prototype designed for lawyers and law firms to streamline client intake, automate contract drafting, and manage matter lifecycles from initial consultation to final stamping.

Live Demo: [EasyLaw Prototype](https://easylaw-contract-gen-5z1q.bolt.host)

---

## Key Features

- **AI Form Generator:** Dynamically creates tailored client intake questionnaires based on the practice area and case summary (with full editing, adding, and removal of questions).
- **Automated Validation & Draft Generation:** Reviews client responses for completeness—blocking generation and flagging missing details if inputs are incomplete, or compiling a structured contract draft with parties, recitals, scope, payment milestones, IP/confidentiality clauses, governing law, and signature blocks.
- **End-to-End Matter Pipeline:** Tracks cases across distinct stages (`Form Drafting` → `Awaiting Client` → `Draft Review` → `Awaiting Agreement` → `Payment` → `Stamped` / `Dismissed`).
- **Milestone Payment Tracking:** Interactive payment tracking with check-off milestones and real-time completion progress bars.
- **Sample Legal Library:** Built-in repository of reference legal outputs (NDAs, Employment Agreements, Commercial Leases) for quick benchmarking.
- **Adaptive Legal UI:** High-readability typography pairing **Lora** (serif headings) with **Inter** (clean body text), styled in an olive green, white, and grey palette for light mode, and olive green, black, and grey for dark mode.

---

## App Workflow

EasyLaw enforces a structured, lawyer-in-the-loop legal workflow:

```mermaid
flowchart TD
    A[Client Approaches Lawyer] --> B[Lawyer Creates New Case & Generates AI Intake Form]
    B --> C[Client Fills Out & Submits Form]
    C --> D{Draft Generator Validation}
    D -- Incomplete / Inappropriate Info --> E[Generation Blocked: Missing Fields Flagged]
    E --> C
    D -- Complete Info --> F[Full Contract Draft Generated]
    F --> G{Client Review}
    G -- Client Agrees --> H[Payment Milestones Unlocked]
    H --> I[Client Completes Payments]
    I --> J[Lawyer Stamps & Finalizes Draft]
    G -- Client Disagrees --> K[Lawyer Dismisses Case]

### Step-by-Step Breakdown

1. **Client Intake (`New Case`):** A client approaches the lawyer, who logs a new matter with client details, practice area, and a case summary.
2. **AI Questionnaire Generation:** The AI Form Generator analyzes the practice area and case summary to produce a tailored intake form. The lawyer can customize, add, or remove fields before dispatching.
3. **Client Submission (`Client Form`):** The client (or lawyer on their behalf) completes the questionnaire with required-field enforcement.
4. **Validation & Draft Generation (`Draft Generator`):**
* **Validation Gate:** If required information is missing or inappropriate, the system refuses to generate a draft and lists the exact missing fields.
* **Contract Compilation:** Once validated, the system generates a comprehensive contract containing party details, recitals, scope of work, payment milestones, IP/confidentiality terms, governing law, and signature blocks.


5. **Client Decision (`Agreement`):**
* **Agree:** Moves the matter into the **Payment** stage.
* **Disagree:** Triggers a confirmation modal allowing the lawyer to **Dismiss** the matter.


6. **Milestone Tracking (`Payment`):** Tracks agreed payment milestones with interactive check-offs and a visual progress bar.
7. **Finalization (`Stamped`):** Once payment milestones are satisfied, the lawyer applies an official **Stamp**, closing and finalizing the contract.

---

## Data Models & Schema

EasyLaw uses **Bolt Database** (PostgreSQL-backed) for persistent single-tenant storage across sessions. Below are the core entities powering the application:

### 1. `Case` (Matter)

Represents an individual legal engagement moving through the pipeline.

* `id` (UUID / Primary Key): Unique identifier for the case.
* `title` (String): Matter title (e.g., *Software Development Agreement — Acme Corp*).
* `client_name` (String): Name of the primary client or point of contact.
* `organization` (String): Client company or entity name.
* `practice_area` (String): Legal domain (e.g., *Technology & IP*, *Employment*, *Real Estate*).
* `summary` (Text): Initial case brief used to seed AI form generation.
* `status` (Enum): Current pipeline state (`form_drafting`, `awaiting_client`, `draft_review`, `awaiting_agreement`, `payment`, `stamped`, `dismissed`).
* `contract_value` (Numeric): Total monetary value of the engagement.
* `created_at` / `updated_at` (Timestamp): Audit timestamps.

### 2. `IntakeForm` & `FormQuestion`

Stores the AI-generated and lawyer-customized intake schema and client responses.

* `id` (UUID / Primary Key): Form identifier linked to `case_id`.
* `questions` (JSONB / Relational Table):
* `question_id` (String): Unique field key.
* `label` (String): Prompt shown to the client.
* `field_type` (Enum): Input format (`text`, `textarea`, `number`, `date`, `select`).
* `required` (Boolean): Enforces completeness prior to draft generation.
* `answer` (Text / JSON): Client-submitted response.



### 3. `ContractDraft`

Holds the generated legal document and stamping metadata.

* `id` (UUID / Primary Key): Draft identifier linked to `case_id`.
* `content` (Text / Structured Sections): Full legal text including recitals, scope, clauses, governing law, and signature blocks.
* `is_stamped` (Boolean): Indicates whether the lawyer has officially finalized the contract.
* `stamped_at` (Timestamp, Nullable): Timestamp when the final stamp was applied.

### 4. `PaymentMilestone`

Tracks financial deliverables tied to an agreed contract.

* `id` (UUID / Primary Key): Milestone identifier linked to `case_id`.
* `title` (String): Deliverable or phase name (e.g., *Initial Retainer*, *Final Delivery*).
* `amount` (Numeric): Milestone payout amount.
* `is_paid` (Boolean): Payment completion status.
* `paid_at` (Timestamp, Nullable): Date payment was marked complete.

### 5. `LegalTemplate`

Static/seeded reference contracts available in the **Legal Templates** library (e.g., Non-Disclosure Agreement, Employment Agreement, Commercial Lease).

---

## Tech Stack

* **Frontend:** React, TypeScript, Tailwind CSS
* **Typography:** Lora (Headings) & Inter (Body)
* **Icons:** Lucide React
* **Backend & Persistence:** Bolt Database (Cloud PostgreSQL with anonymous row-level policies for prototype persistence)
* **Hosting:** Bolt Cloud

---

## Getting Started

1. **Clone the repository:**
```bash
git clone [https://github.com/your-username/easylaw.git](https://github.com/your-username/easylaw.git)
cd easylaw

```


2. **Install dependencies:**
```bash
npm install

```


3. **Configure environment variables:**
Create a `.env` file in the root directory and add your Bolt Database credentials:
```env
VITE_DATABASE_URL=your_database_url
VITE_DATABASE_ANON_KEY=your_anon_key

```


4. **Run the development server:**
```bash
npm run dev

```



```

<ElicitationsGroup message="Would you like to refine or expand this README?">
  <Elicitation label="Add exact SQL table definitions from my database" query="Generate the exact PostgreSQL CREATE TABLE statements matching the EasyLaw data models for my database migration folder."/>
  <Elicitation label="Include API endpoints and AI prompt architecture" query="Expand the README with a section detailing the AI form/draft generation prompt architecture and validation logic."/>
</ElicitationsGroup>

```
    
