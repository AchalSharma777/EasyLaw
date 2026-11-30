/*
# EasyLaw — Cases and Form Fields

1. Purpose
- Stores legal "cases" that flow through the EasyLaw workflow:
  Client Approaches -> Lawyer generates AI form -> Client fills form ->
  Draft Generator produces draft -> Client Agrees/Disagrees -> Payment -> Stamped/Dismissed.
- Each case holds the client info, the lawyer-defined form schema (as JSONB),
  the client's submitted answers (as JSONB), the generated draft text,
  payment milestones, and a status tracking the workflow stage.

2. New Tables
- `cases`
  - `id` (uuid, primary key)
  - `title` (text, not null) — case title
  - `practice_area` (text) — e.g. Employment, Real Estate, NDA
  - `client_name` (text)
  - `client_email` (text)
  - `client_phone` (text)
  - `case_summary` (text) — lawyer's description of the matter
  - `form_schema` (jsonb) — AI-generated list of questions for the client
  - `form_responses` (jsonb) — client's answers to those questions
  - `draft` (text) — generated contract draft text (null until generated)
  - `draft_status` (text) — 'none' | 'pending' | 'generated' | 'rejected'
  - `status` (text) — workflow: 'form_drafting' | 'awaiting_client' | 'review' | 'awaiting_agreement' | 'payment' | 'stamped' | 'dismissed'
  - `milestones` (jsonb) — payment milestones array
  - `payment_status` (text) — 'unpaid' | 'partial' | 'paid'
  - `agreed` (boolean) — whether client agreed to the draft
  - `stamped` (boolean) — whether lawyer stamped the draft
  - `fee_total` (numeric) — total fee in USD
  - `created_at` (timestamptz)
  - `updated_at` (timestamptz)

3. Security
- Single-tenant prototype, no sign-in: enable RLS and allow anon + authenticated
  full CRUD (data is intentionally shared for the demo).
- Grant SELECT, INSERT, UPDATE, DELETE to anon, authenticated.

4. Notes
- A seed of one example case is included so the dashboard is not empty on first load.
*/

CREATE TABLE IF NOT EXISTS cases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  practice_area text NOT NULL DEFAULT 'General',
  client_name text NOT NULL DEFAULT '',
  client_email text NOT NULL DEFAULT '',
  client_phone text NOT NULL DEFAULT '',
  case_summary text NOT NULL DEFAULT '',
  form_schema jsonb NOT NULL DEFAULT '[]'::jsonb,
  form_responses jsonb NOT NULL DEFAULT '{}'::jsonb,
  draft text,
  draft_status text NOT NULL DEFAULT 'none',
  status text NOT NULL DEFAULT 'form_drafting',
  milestones jsonb NOT NULL DEFAULT '[]'::jsonb,
  payment_status text NOT NULL DEFAULT 'unpaid',
  agreed boolean NOT NULL DEFAULT false,
  stamped boolean NOT NULL DEFAULT false,
  fee_total numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE cases ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON cases TO anon, authenticated;

DROP POLICY IF EXISTS "anon_select_cases" ON cases;
CREATE POLICY "anon_select_cases" ON cases FOR SELECT
TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_cases" ON cases;
CREATE POLICY "anon_insert_cases" ON cases FOR INSERT
TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_cases" ON cases;
CREATE POLICY "anon_update_cases" ON cases FOR UPDATE
TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_cases" ON cases;
CREATE POLICY "anon_delete_cases" ON cases FOR DELETE
TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS cases_status_idx ON cases (status);
CREATE INDEX IF NOT EXISTS cases_created_at_idx ON cases (created_at DESC);

INSERT INTO cases (title, practice_area, client_name, client_email, client_phone, case_summary, form_schema, form_responses, draft_status, status, milestones, payment_status, fee_total)
SELECT
  'Software Development Agreement — Acme Corp',
  'Technology & IP',
  'Jordan Bennett',
  'jordan.bennett@acme.io',
  '+1 (415) 555-0182',
  'Acme Corp is engaging an independent developer to build a customer analytics dashboard. Need a development agreement with milestone payments and IP assignment.',
  '[{"id":"q1","label":"Full legal name of the client entity","type":"text","required":true},{"id":"q2","label":"Developer or contractor name","type":"text","required":true},{"id":"q3","label":"Project description and scope of work","type":"textarea","required":true},{"id":"q4","label":"Total contract value (USD)","type":"number","required":true},{"id":"q5","label":"Expected start date","type":"date","required":true},{"id":"q6","label":"Expected delivery date","type":"date","required":true},{"id":"q7","label":"Who owns the intellectual property produced?","type":"text","required":true}]',
  '{"q1":"Acme Corporation, a Delaware entity","q2":"Mara Lindqvist, independent contractor","q3":"Design and build a customer analytics dashboard with role-based access, CSV export, and a REST API.","q4":"48000","q5":"2026-12-08","q6":"2027-03-31","q7":"All IP assigned to Acme Corporation upon payment"}',
  'generated',
  'awaiting_agreement',
  '[{"label":"Signing deposit","amount":9600,"due":"On signing","paid":true},{"label":"Mid-build milestone","amount":19200,"due":"Upon completion of dashboard MVP","paid":false},{"label":"Final delivery","amount":19200,"due":"Upon final acceptance and API handoff","paid":false}]',
  'partial',
  48000
WHERE NOT EXISTS (SELECT 1 FROM cases WHERE title = 'Software Development Agreement — Acme Corp');
