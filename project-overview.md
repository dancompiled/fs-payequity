# Pay Equity Navigator — Project Overview & PRD

## 1. Product Overview

**Pay Equity Navigator** (PayEquity Compliance Manager) is a SaaS web application that helps companies comply with the **EU Pay Transparency Directive (2023/970)**. It enables HR departments to analyze, report, and remediate gender pay gaps across their organization using a structured, legally-compliant methodology.

**Target Users:** HR professionals, compensation analysts, and compliance officers at European companies with 250+ employees subject to mandatory pay equity reporting.

**Language:** German (UI and all domain terminology).

**Current State:** Frontend-only React SPA with mock data. No backend, no database, no persistence. All state is in-memory and lost on page refresh.

---

## 2. Core Features & Requirements

### 2.1 Authentication & Multi-Tenancy

| ID | Requirement | Priority |
|----|-------------|----------|
| AUTH-01 | Email/password login with secure session management | P0 |
| AUTH-02 | Company/tenant isolation — users belong to a company and can only see their company's data | P0 |
| AUTH-03 | Role-based access control (Admin, HR Manager, Analyst, Auditor read-only) | P0 |
| AUTH-04 | Password reset flow | P1 |
| AUTH-05 | Session persistence (JWT or cookie-based) | P0 |
| AUTH-06 | Audit logging of all auth events (login, logout, failed attempts) | P0 |

### 2.2 Setup Wizard (Onboarding)

A guided 5-step wizard for initial company configuration:

| ID | Requirement | Priority |
|----|-------------|----------|
| WIZ-01 | **Step 0 — CSV Upload:** Bulk import employee compensation data from semicolon-delimited CSV. Fields: EmployeeID, Gender, Position, OrganizationUnit, Manager, BaseSalary, Allowances, Bonuses, OvertimePay, JobFamily, JobLevel | P0 |
| WIZ-02 | CSV validation: required field checks, numeric type validation, gender enum normalization (männlich/male/m → male, etc.) | P0 |
| WIZ-03 | Row-level validation results with field-level status (valid/warning/error) | P0 |
| WIZ-04 | Downloadable CSV template | P1 |
| WIZ-05 | **Step 1 — Job Architecture:** Create/edit Job Families and Job Levels. Auto-suggest from uploaded org unit data | P0 |
| WIZ-06 | **Step 2 — Evaluation Scales:** Define 5-point rating scales with custom descriptions per EU dimension | P0 |
| WIZ-07 | **Step 3 — Criteria Framework:** Configure sub-criteria under each of the 4 mandatory dimensions. Scope: all/family/level/position | P0 |
| WIZ-08 | **Step 4 — Job Profiles:** Assign 1–5 scores per sub-criterion for each Job Family + Level combination | P0 |
| WIZ-09 | Wizard progress persistence (resume where you left off) | P1 |
| WIZ-10 | Wizard state saved to database at each step completion | P0 |

### 2.3 Pay Gap Dashboard

| ID | Requirement | Priority |
|----|-------------|----------|
| DASH-01 | Bar charts showing Mean and Median GPG per comparison group (Recharts) | P0 |
| DASH-02 | Status overview with color-coded thresholds: Green (<3%), Yellow (3–5%), Red (>5%) | P0 |
| DASH-03 | Alert panel highlighting critical deviations (>5% GPG) | P0 |
| DASH-04 | Filterable, sortable comparison group table | P0 |
| DASH-05 | Drill-down from comparison group to employee list | P0 |
| DASH-06 | Recommended remediation actions per Art. 10 for critical groups | P0 |
| DASH-07 | GPG > 5%: root cause analysis + joint pay assessment actions | P0 |
| DASH-08 | GPG > 7%: additional salary adjustment plan action | P1 |
| DASH-09 | Transparency communication and monitoring setup actions for all critical groups | P1 |

### 2.4 Employee Management

| ID | Requirement | Priority |
|----|-------------|----------|
| EMP-01 | Full employee list with search, filter by job family/level/gender, and sorting | P0 |
| EMP-02 | Add individual employee via form dialog | P0 |
| EMP-03 | Bulk CSV import dialog (same validation as wizard Step 0) | P0 |
| EMP-04 | Employee profile page: compensation breakdown (base, allowances, bonuses, overtime) | P0 |
| EMP-05 | Salary history timeline chart | P1 |
| EMP-06 | Career/job history tracking | P1 |
| EMP-07 | Job classification info display | P0 |
| EMP-08 | Requirements profile card showing evaluation scores for the employee's role | P0 |
| EMP-09 | Market reference salary comparison indicator | P2 |

### 2.5 Job Architecture

| ID | Requirement | Priority |
|----|-------------|----------|
| JOB-01 | Overview table: salary bands, employee counts, gender ratios, profile completeness | P0 |
| JOB-02 | CRUD operations for Job Families and Job Levels | P0 |
| JOB-03 | Edit requirements profiles per job/level (4-dimension criteria evaluation) | P0 |
| JOB-04 | Completeness check per job+level: salary band defined, profile scored, employees assigned | P0 |
| JOB-05 | Export profile as text download | P1 |
| JOB-06 | Share profile via email to manager | P2 |
| JOB-07 | Missing info warnings displayed as badges | P1 |

### 2.6 Requirements Profiles (EU Directive Art. 4)

| ID | Requirement | Priority |
|----|-------------|----------|
| REQ-01 | 4 mandatory evaluation dimensions: Kompetenzen (Skills), Belastung (Effort), Verantwortung (Responsibility), Arbeitsbedingungen (Working Conditions) | P0 |
| REQ-02 | Configurable sub-criteria per dimension (defaults provided per EU standard) | P0 |
| REQ-03 | 5-point scale scoring per sub-criterion | P0 |
| REQ-04 | Dimension average = mean of sub-criteria scores | P0 |
| REQ-05 | Total profile score = average of dimension averages | P0 |
| REQ-06 | Track evaluator (who scored) and evaluation timestamp | P1 |
| REQ-07 | Manager review workflow: send profile for review, track status (pending/completed/expired) | P2 |

### 2.7 Compliance Reports

| ID | Requirement | Priority |
|----|-------------|----------|
| RPT-01 | Create reports: configure period, job families scope, format (PDF/CSV), sections to include | P0 |
| RPT-02 | Configurable sections: Summary, GPG Analysis, Comparison Groups, Trend Analysis, Actions, Methodology | P0 |
| RPT-03 | PDF generation with tables, status colors, page numbers, confidentiality footer | P0 |
| RPT-04 | Report history table with status tracking | P0 |
| RPT-05 | Summary section: total employees, avg GPG, critical group count | P0 |
| RPT-06 | Methodology section cites EU Directive articles | P1 |
| RPT-07 | CSV export option | P1 |

### 2.8 Audit Center

| ID | Requirement | Priority |
|----|-------------|----------|
| AUD-01 | Immutable activity log of all system events (upload, edit, delete, generate, login) | P0 |
| AUD-02 | Filter by user, event type, search term | P0 |
| AUD-03 | CSV export of audit log | P1 |
| AUD-04 | Document upload sidebar (policy docs, methodology PDFs) | P1 |
| AUD-05 | Activity statistics: today/week/month counts | P1 |

---

## 3. Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript, Vite, Tailwind CSS |
| UI Components | shadcn/ui + Radix UI primitives |
| Charts | Recharts |
| Forms | React Hook Form + Zod |
| State | React Context + TanStack React Query |
| PDF | jsPDF + jspdf-autotable (client-side) |
| Icons | Lucide React |
| Backend | _To be implemented_ |
| Database | _To be implemented_ |
| Auth | _To be implemented_ |

---

## 4. Database Models

Below are all the database models required to support the full application. Models are defined in a framework-agnostic format with field names, types, and constraints.

---

### 4.1 `Company` (Tenant)

Multi-tenant root entity. All data is scoped to a company.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| name | string(255) | NOT NULL, UNIQUE | Company display name |
| slug | string(100) | NOT NULL, UNIQUE | URL-safe identifier |
| industry | string(100) | NULLABLE | Industry sector |
| country | string(2) | NOT NULL, DEFAULT 'DE' | ISO country code |
| employee_threshold | integer | DEFAULT 250 | Reporting threshold |
| is_active | boolean | DEFAULT true | Soft-disable tenant |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

---

### 4.2 `User`

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | Tenant scope |
| email | string(255) | NOT NULL, UNIQUE | Login email |
| password_hash | string(255) | NOT NULL | Bcrypt/argon2 hash |
| first_name | string(100) | NOT NULL | |
| last_name | string(100) | NOT NULL | |
| role | enum | NOT NULL | `admin`, `hr_manager`, `analyst`, `auditor` |
| is_active | boolean | DEFAULT true | |
| last_login_at | timestamp | NULLABLE | |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

**Index:** `(company_id, email)`

---

### 4.3 `Employee`

Core compensation data entity.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | Tenant scope |
| employee_code | string(50) | NOT NULL | External employee ID from CSV |
| gender | enum | NOT NULL | `male`, `female`, `diverse` |
| position | string(255) | NOT NULL | Job title |
| job_family_id | UUID | FK → JobFamily, NULLABLE | Assigned job family |
| job_level_id | UUID | FK → JobLevel, NULLABLE | Assigned job level |
| organization_unit | string(255) | NULLABLE | Department / org unit |
| manager | string(255) | NULLABLE | Manager name or reference |
| base_salary | decimal(12,2) | NOT NULL | Base annual salary |
| allowances | decimal(12,2) | DEFAULT 0 | Zulagen |
| bonuses | decimal(12,2) | DEFAULT 0 | Variable pay |
| overtime_pay | decimal(12,2) | DEFAULT 0 | Overtime compensation |
| total_compensation | decimal(12,2) | NOT NULL, GENERATED | base + allowances + bonuses + overtime |
| department | string(255) | NULLABLE | |
| country | string(2) | NULLABLE | |
| hire_date | date | NULLABLE | |
| is_active | boolean | DEFAULT true | Soft delete |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

**Indexes:** `(company_id, employee_code) UNIQUE`, `(company_id, job_family_id, job_level_id)`, `(company_id, gender)`

---

### 4.4 `SalaryHistory`

Tracks compensation changes over time for trend analysis.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| employee_id | UUID | FK → Employee, NOT NULL | |
| effective_date | date | NOT NULL | When change took effect |
| base_salary | decimal(12,2) | NOT NULL | |
| allowances | decimal(12,2) | DEFAULT 0 | |
| bonuses | decimal(12,2) | DEFAULT 0 | |
| overtime_pay | decimal(12,2) | DEFAULT 0 | |
| total_compensation | decimal(12,2) | NOT NULL | |
| change_reason | string(255) | NULLABLE | Promotion, annual review, etc. |
| created_at | timestamp | NOT NULL | |

**Index:** `(employee_id, effective_date)`

---

### 4.5 `JobHistory`

Career progression tracking.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| employee_id | UUID | FK → Employee, NOT NULL | |
| job_family_id | UUID | FK → JobFamily, NULLABLE | |
| job_level_id | UUID | FK → JobLevel, NULLABLE | |
| position | string(255) | NOT NULL | Title at the time |
| organization_unit | string(255) | NULLABLE | |
| start_date | date | NOT NULL | |
| end_date | date | NULLABLE | NULL = current |
| created_at | timestamp | NOT NULL | |

---

### 4.6 `JobFamily`

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | Tenant scope |
| name | string(255) | NOT NULL | e.g. "Engineering", "Sales" |
| description | text | NULLABLE | |
| sort_order | integer | DEFAULT 0 | Display ordering |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

**Index:** `(company_id, name) UNIQUE`

---

### 4.7 `JobLevel`

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| job_family_id | UUID | FK → JobFamily, NOT NULL | |
| name | string(255) | NOT NULL | e.g. "Junior", "Senior", "Lead" |
| description | text | NULLABLE | |
| salary_band_min | decimal(12,2) | NULLABLE | Minimum salary for this band |
| salary_band_max | decimal(12,2) | NULLABLE | Maximum salary for this band |
| sort_order | integer | DEFAULT 0 | |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

**Index:** `(job_family_id, name) UNIQUE`

---

### 4.8 `CriteriaDimension`

The 4 EU-mandated evaluation dimensions. Seeded per company but customizable.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | Tenant scope |
| key | enum | NOT NULL | `skills`, `effort`, `responsibility`, `working_conditions` |
| name | string(255) | NOT NULL | Display name (e.g. "Kompetenzen") |
| description | text | NULLABLE | |
| sort_order | integer | DEFAULT 0 | |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

**Index:** `(company_id, key) UNIQUE`

---

### 4.9 `CriteriaLevel`

5-point scale definition per dimension.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| dimension_id | UUID | FK → CriteriaDimension, NOT NULL | |
| level | integer | NOT NULL, CHECK 1–5 | Scale level |
| title | string(255) | NOT NULL | e.g. "Grundkenntnisse" |
| description | text | NULLABLE | Detailed description of this level |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

**Index:** `(dimension_id, level) UNIQUE`

---

### 4.10 `SubCriterion`

Sub-criteria within a dimension.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| dimension_id | UUID | FK → CriteriaDimension, NOT NULL | |
| name | string(255) | NOT NULL | e.g. "Fachliche Qualifikation" |
| description | text | NULLABLE | |
| is_legal | boolean | DEFAULT false | Required by law (non-deletable) |
| is_editable | boolean | DEFAULT true | Can be modified by user |
| scope | enum | DEFAULT 'all' | `all`, `family`, `level`, `position` |
| sort_order | integer | DEFAULT 0 | |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

**Index:** `(dimension_id, name) UNIQUE`

---

### 4.11 `RequirementsProfile`

One profile per Job Family + Job Level combination.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | |
| job_family_id | UUID | FK → JobFamily, NOT NULL | |
| job_level_id | UUID | FK → JobLevel, NOT NULL | |
| description | text | NULLABLE | Free-text profile description |
| total_score | decimal(4,2) | NULLABLE | Computed average of dimension averages |
| pending_manager_review | boolean | DEFAULT false | |
| updated_by | UUID | FK → User, NULLABLE | Last evaluator |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

**Index:** `(company_id, job_family_id, job_level_id) UNIQUE`

---

### 4.12 `ProfileEvaluation`

Individual sub-criterion scores within a requirements profile.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| profile_id | UUID | FK → RequirementsProfile, NOT NULL | |
| sub_criterion_id | UUID | FK → SubCriterion, NOT NULL | |
| value | integer | NOT NULL, CHECK 1–5 | Score |
| evaluated_by | UUID | FK → User, NULLABLE | Who scored this |
| evaluated_at | timestamp | NULLABLE | When scored |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

**Index:** `(profile_id, sub_criterion_id) UNIQUE`

---

### 4.13 `ManagerReviewRequest`

Workflow for sending profiles to managers for review.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| profile_id | UUID | FK → RequirementsProfile, NOT NULL | |
| manager_email | string(255) | NOT NULL | |
| sent_at | timestamp | NOT NULL | |
| status | enum | NOT NULL, DEFAULT 'pending' | `pending`, `completed`, `expired` |
| completed_at | timestamp | NULLABLE | |
| notes | text | NULLABLE | Manager feedback |
| created_at | timestamp | NOT NULL | |

---

### 4.14 `ComparisonGroup`

Computed GPG analysis results per job family + level.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | |
| job_family_id | UUID | FK → JobFamily, NOT NULL | |
| job_level_id | UUID | FK → JobLevel, NOT NULL | |
| report_period | string(20) | NOT NULL | e.g. "2025-Q4" or "2025" |
| male_count | integer | NOT NULL, DEFAULT 0 | |
| female_count | integer | NOT NULL, DEFAULT 0 | |
| diverse_count | integer | NOT NULL, DEFAULT 0 | |
| mean_gpg | decimal(6,2) | NOT NULL | Mean gender pay gap % |
| median_gpg | decimal(6,2) | NULLABLE | Median gender pay gap % |
| male_avg_salary | decimal(12,2) | NULLABLE | |
| female_avg_salary | decimal(12,2) | NULLABLE | |
| status | enum | NOT NULL | `green` (<3%), `yellow` (3–5%), `red` (>5%) |
| computed_at | timestamp | NOT NULL | When analysis was run |
| created_at | timestamp | NOT NULL | |

**Index:** `(company_id, report_period, job_family_id, job_level_id) UNIQUE`

---

### 4.15 `Report`

Generated compliance reports.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | |
| title | string(255) | NOT NULL | |
| report_period | string(20) | NOT NULL | |
| format | enum | NOT NULL | `pdf`, `csv` |
| sections | jsonb | NOT NULL | Array of included section keys |
| job_family_scope | jsonb | NULLABLE | Array of job_family_ids, NULL = all |
| status | enum | NOT NULL, DEFAULT 'draft' | `draft`, `generating`, `completed`, `failed` |
| file_path | string(500) | NULLABLE | Path/URL to generated file |
| file_size_bytes | integer | NULLABLE | |
| generated_by | UUID | FK → User, NOT NULL | |
| generated_at | timestamp | NULLABLE | |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

---

### 4.16 `AuditEvent`

Immutable audit trail for compliance.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | |
| user_id | UUID | FK → User, NULLABLE | NULL for system events |
| event_type | enum | NOT NULL | `upload`, `edit`, `delete`, `generate`, `login`, `logout`, `export` |
| action | string(255) | NOT NULL | Human-readable action description |
| target | string(255) | NULLABLE | Entity affected (e.g. "Employee #123") |
| target_entity_type | string(50) | NULLABLE | e.g. `employee`, `report`, `profile` |
| target_entity_id | UUID | NULLABLE | FK to the affected entity |
| metadata | jsonb | NULLABLE | Additional context (IP, old/new values, etc.) |
| ip_address | string(45) | NULLABLE | |
| created_at | timestamp | NOT NULL | Immutable — no updated_at |

**Indexes:** `(company_id, created_at)`, `(company_id, event_type)`, `(company_id, user_id)`

---

### 4.17 `AuditDocument`

Uploaded compliance documents (policies, methodology PDFs).

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | |
| uploaded_by | UUID | FK → User, NOT NULL | |
| filename | string(255) | NOT NULL | Original filename |
| file_path | string(500) | NOT NULL | Storage path/URL |
| file_size_bytes | integer | NOT NULL | |
| mime_type | string(100) | NOT NULL | |
| description | text | NULLABLE | |
| created_at | timestamp | NOT NULL | |

---

### 4.18 `WizardState`

Persists onboarding wizard progress.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL, UNIQUE | One wizard state per company |
| current_step | integer | NOT NULL, DEFAULT 0 | 0–5 |
| is_completed | boolean | DEFAULT false | |
| step_data | jsonb | NULLABLE | Serialized intermediate state |
| completed_at | timestamp | NULLABLE | |
| created_at | timestamp | NOT NULL | |
| updated_at | timestamp | NOT NULL | |

---

### 4.19 `CsvImport`

Tracks bulk data imports for audit/revert purposes.

| Field | Type | Constraints | Description |
|-------|------|-------------|-------------|
| id | UUID | PK | |
| company_id | UUID | FK → Company, NOT NULL | |
| uploaded_by | UUID | FK → User, NOT NULL | |
| filename | string(255) | NOT NULL | |
| total_rows | integer | NOT NULL | |
| valid_rows | integer | NOT NULL | |
| error_rows | integer | NOT NULL | |
| status | enum | NOT NULL | `pending`, `processing`, `completed`, `failed` |
| validation_results | jsonb | NULLABLE | Per-row validation details |
| created_at | timestamp | NOT NULL | |
| completed_at | timestamp | NULLABLE | |

---

## 5. Entity Relationship Summary

```
Company (tenant root)
 ├── User (many)
 ├── Employee (many)
 │    ├── SalaryHistory (many)
 │    └── JobHistory (many)
 ├── JobFamily (many)
 │    └── JobLevel (many)
 ├── CriteriaDimension (4 per company)
 │    ├── CriteriaLevel (5 per dimension)
 │    └── SubCriterion (many)
 ├── RequirementsProfile (one per JobFamily+JobLevel)
 │    ├── ProfileEvaluation (one per SubCriterion)
 │    └── ManagerReviewRequest (many)
 ├── ComparisonGroup (computed, per period)
 ├── Report (many)
 ├── AuditEvent (many, immutable)
 ├── AuditDocument (many)
 ├── WizardState (one per company)
 └── CsvImport (many)
```

---

## 6. Pages / Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Index | Redirect to `/login` |
| `/login` | LoginPage | Authentication |
| `/dashboard` | DashboardPage | GPG analysis dashboard with charts and alerts |
| `/wizard` | WizardPage | 5-step onboarding setup wizard |
| `/employees` | EmployeesPage | Employee list with filters and bulk import |
| `/employees/:id` | EmployeeProfilePage | Individual employee detail and history |
| `/job-architecture` | JobArchitecturePage | Job families, levels, profiles, and completeness |
| `/reports` | ReportsPage | Report creation, configuration, and history |
| `/audit` | AuditPage | Audit log, documents, and statistics |

---

## 7. Business Rules

### GPG Calculation
- **GPG** = `(male_avg - female_avg) / male_avg × 100`
- **Status thresholds:** Green < 3%, Yellow 3–5%, Red > 5%
- Positive GPG = men earn more; Negative = women earn more
- **Comparison groups** are defined by Job Family + Job Level combination

### Evaluation Scoring
- 4 mandatory dimensions per EU Directive Art. 4
- Each dimension has N sub-criteria, each scored 1–5
- Dimension score = mean of its sub-criteria scores
- Total profile score = mean of all 4 dimension scores

### Remediation Actions (Art. 10)
- GPG > 5%: root cause analysis + joint pay assessment
- GPG > 7%: additionally requires salary adjustment plan
- All critical groups: transparency communication + monitoring setup

### Report Generation
- Client-side PDF via jsPDF (current); should migrate to server-side for reliability
- Configurable sections and scope (specific job families or all)
- Confidentiality footer on every page
- Methodology section references EU Directive articles
