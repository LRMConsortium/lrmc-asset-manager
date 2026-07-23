# LRMC & Ususu — Operations Manual
**Version 1.0 — July 2026**
*For internal use by Founders, Admins, and Backoffice Staff only.*

---

## Table of Contents

1. [Platform Overview](#1-platform-overview)
2. [User Roles Explained](#2-user-roles-explained)
3. [Founder Command Center (FCC)](#3-founder-command-center-fcc)
4. [HQ Admin Area](#4-hq-admin-area)
5. [HQ Backoffice](#5-hq-backoffice)
6. [Audit Log](#6-audit-log)
7. [The Member Portal (What Members See)](#7-the-member-portal-what-members-see)
8. [Day-to-Day Operating Procedures](#8-day-to-day-operating-procedures)
9. [AI-Powered Automation (OpenAI)](#9-ai-powered-automation-openai)

---

## 1. Platform Overview

The LRMC & Ususu platform is a community financial and infrastructure ecosystem. It has two sides:

| Side | URL | Who uses it |
|------|-----|-------------|
| **Member Portal** | `africalrmc.com` | Community members, public visitors |
| **Admin & Backoffice** | `africalrmc.com/admin/` | Founder, Admins, Backoffice Staff |

The platform manages:
- **Membership** — applications, KYC verification, and residency proofs
- **Finance** — the Treasury Engine, Ususu savings groups, and fund allocation
- **Infrastructure** — land, property, construction projects, and mobility (ride-sharing)
- **Compliance** — risk flagging, case resolution, audit trails
- **Communications** — institutional bulletins and member messaging

---

## 2. User Roles Explained

There are four staff roles on the platform. Each role sees more or less of the admin interface depending on their authority level.

| Role | What they can do |
|------|-----------------|
| **Founder** | Full sovereign control. Everything. |
| **Admin** | Manage members, treasury oversight, compliance resolution, KYC approvals |
| **Backoffice Staff (HQ)** | Process applications, verify documents, manage cases, run automations |
| **Member** | Self-service portal — residency, savings, documents, marketplace |

> **Important:** Always assign the *lowest* role needed for someone to do their job. A backoffice clerk should never have Admin or Founder access.

---

## 3. Founder Command Center (FCC)

**URL:** `africalrmc.com/admin/hq/founder`

This is the apex control layer. Only accounts with the **Founder** role can access this area. Everything here affects the entire platform globally.

---

### 3.1 Founder Dashboard (`/hq/founder`)

The main Founder landing page. Shows a high-level system health summary and quick links to all FCC tools.

**What you can do here:**
- See an at-a-glance view of platform activity
- Navigate to all Founder-only tools below

---

### 3.2 Policy Engine (`/hq/founder/policy`)

Global policies govern how the platform behaves for all members and all regions.

**What you can do here:**
- **Create a policy** — write a named policy with a description and enforcement rules
- **Enforce a policy** — activate it so the system applies it
- **Revoke a policy** — deactivate it without deleting it (keeps a record)

> **Example use:** Setting a policy that all members in a new region must complete KYC within 30 days, or suspending a product category during a review period.

---

### 3.3 R&D Pipeline (`/hq/founder/rd`)

Tracks internal research and development projects — new features, new subsystems, or experimental services being evaluated for the platform.

**What you can do here:**
- Add new R&D items with a title, description, and status
- Update the status of existing projects (e.g., Research → In Development → Launched)
- Archive completed or cancelled projects

---

### 3.4 Regions (`/hq/founder/regions`)

The platform supports multiple geographic regions. Each region can be independently configured and activated.

**What you can do here:**
- **Register a new region** — name it, define its boundaries or country
- **Activate a region** — makes it live and visible to members in that area
- **Deactivate a region** — takes it offline without deleting it (useful for pausing operations)

> **Example use:** Launching LRMC in a new city — create the region, configure it, then activate it when ready.

---

### 3.5 Youth Employment (`/hq/founder/youth`)

Manages employment programs for youth participants within each region.

**What you can do here:**
- Create employment program records
- Link programs to specific regions
- Track compliance levels — how well a region is meeting its youth employment obligations

---

### 3.6 Sovereign Analytics (`/hq/founder/analytics`)

The most powerful reporting view on the platform. Shows aggregated data across all regions and all sectors.

**What you can do here:**
- View member growth trends over time
- See financial flows — contributions in, payouts out, treasury balance
- Monitor regional performance side-by-side
- Track sector activity (land, property, construction, mobility)

> **Use this weekly** to spot trends, underperforming regions, or unusual spikes in activity.

---

### 3.7 Communications (`/hq/founder/comms`)

Publish institutional bulletins — official announcements from the Founder that are distributed to all members or specific groups.

**What you can do here:**
- Write and publish bulletins (title + body)
- Target specific regions or send platform-wide
- View history of all past communications

---

### 3.8 Data Cleanup (`/hq/founder/cleanup`)

⚠️ **Destructive tool — use with extreme caution.**

This tool was built for wiping test/dummy data before real clients onboard. It permanently deletes non-staff user accounts and all their associated records.

**How to use it safely:**
1. Click **"Preview"** first — this shows you exactly how many accounts and records would be deleted, without actually deleting anything
2. Review the numbers carefully
3. Only click **"Execute"** when you are certain — this cannot be undone

> **When to use:** Once, before real members onboard for the first time. After that, this tool should rarely if ever be needed.

---

## 4. HQ Admin Area

**URL:** `africalrmc.com/admin/hq/admin`

The Admin area is for day-to-day executive management of the platform. Accounts with the **Admin** role (and Founders) can access this.

---

### 4.1 Admin Dashboard (`/hq/admin`)

A high-level overview of system health and KPIs — total members, pending applications, treasury balance, open compliance cases.

**Check this daily** to know the state of the platform at a glance.

---

### 4.2 Member Management (`/hq/admin/members`)

The complete list of all registered member accounts on the platform.

**What you can do here:**
- Search and filter members by name, email, region, KYC status, or membership tier
- View a member's full profile — their documents, contributions, residency status
- **Approve or reject KYC submissions** — review the documents a member has uploaded and mark them verified or flag them for issues
- Escalate a member's case to Founder-level review if needed
- Suspend or deactivate a member account

**KYC Review Workflow:**
1. Filter members by `KYC Status: Pending`
2. Click into each member
3. Review their uploaded documents (ID, proof of stay, etc.)
4. Click **Approve** (they become a verified member) or **Reject** (they receive a notification explaining what's missing)

---

### 4.3 Treasury (`/hq/admin/treasury`)

The financial control center. Shows the institution's complete ledger and fund positions.

**What you can do here:**
- View the treasury overview — total funds, available balance, committed funds
- Browse the full ledger of all transactions
- **Flag a risk** — mark a transaction or account for review if something looks wrong
- **Resolve a risk** — close a risk flag once it's been investigated and cleared
- Run **manual settlements** — manually resolve a specific financial obligation between the platform and a member

> **Note:** Fund allocation (moving money between accounts) is a Founder-only action. Admins can view and flag, but cannot move funds.

---

### 4.4 Compliance (`/hq/admin/compliance`)

Manages institutional compliance cases — situations where policy may have been breached or where regulatory requirements need documented resolution.

**What you can do here:**
- View all open compliance cases
- Assign a case to a specific staff member
- Add notes and evidence to a case
- Mark a case as Resolved with a resolution summary

> **Every resolution is permanently recorded in the Audit Log.** Compliance cases cannot be silently deleted.

---

## 5. HQ Backoffice

**URL:** `africalrmc.com/admin/hq/backoffice`

The Backoffice is the operational engine room. This is where Backoffice Staff process the daily volume of applications, documents, and support cases. Admins also have access.

---

### 5.1 Backoffice Dashboard (`/hq/backoffice`)

The daily operations hub. Shows pending work — how many applications are waiting, how many documents need review, how many open cases need attention.

**Start every shift here** to prioritize what needs attention first.

---

### 5.2 Intake (`/hq/backoffice/intake`)

Processes new member applications as they come in.

**What you can do here:**
- See a queue of all pending applications in submission order
- Open each application and review the member's submitted information
- **Accept** — moves the member to the KYC verification step
- **Request more information** — sends the member a notification asking for specific missing details
- **Reject** — declines the application with a reason

**Application Processing Steps:**
1. Check the intake queue each morning
2. Open the oldest pending application first (FIFO — first in, first out)
3. Verify that all required fields are filled in
4. Accept or request more info — avoid rejections unless the application is clearly invalid
5. Move to the next application

---

### 5.3 Document Repository (`/hq/backoffice/documents`)

A centralized view of every document submitted by members across the platform.

**What you can do here:**
- Filter documents by type (ID, proof of stay, birth certificate, marriage certificate)
- Filter by status (pending, verified, rejected)
- Open a document to view the uploaded file
- Mark it as Verified or flag it as Rejected with a reason

> **Tip:** Process documents in the `/documents/review` fast-track view — it's a streamlined single-document-at-a-time interface designed for high-volume verification.

---

### 5.4 Cases (`/hq/backoffice/cases`)

Manages support tickets and flagged issues raised by members or by the system.

**What you can do here:**
- View all open cases sorted by priority
- Claim a case (assign it to yourself)
- Add internal notes and progress updates
- Escalate to Admin if the case requires higher authority
- Mark as Resolved

**Case Priority Levels:**
- 🔴 **Critical** — financial errors, identity fraud, system failures — resolve within 24 hours
- 🟡 **Medium** — document issues, account problems — resolve within 3 business days
- 🟢 **Low** — general questions, minor requests — resolve within 7 business days

---

### 5.5 Automation (`/hq/backoffice/automation`)

Shows the status of automated background tasks that run on the platform without manual intervention.

**What you can do here:**
- See which automations are currently active
- View the last run time and result of each automation
- Enable or disable specific automations
- Check error logs if an automation has failed

> **If an automation shows repeated failures** — raise it as a Critical case and notify the Admin immediately.

---

## 6. Audit Log

**URL:** `africalrmc.com/admin/audit-log`

Every sensitive action taken on the platform by any staff member is permanently recorded here. This is your accountability trail.

**What you can see:**
- Who took the action (user + role)
- What action was taken (approved, rejected, allocated, suspended, etc.)
- When it happened (timestamp)
- What it was applied to (member ID, transaction ID, etc.)

**You cannot delete audit log entries.** This is by design.

**Use the audit log when:**
- Investigating a complaint from a member
- Verifying that a staff member followed proper procedure
- Preparing a compliance report
- Something unexpected happened and you need to trace back what occurred

---

## 7. The Member Portal (What Members See)

**URL:** `africalrmc.com`

Understanding what your members experience helps you support them better.

---

### Public pages (no login required)
- **Home** — marketing and community overview
- **About, Services, How It Works** — educational content about LRMC
- **Ususu** — explanation of the rotating savings model
- **Store** — community marketplace (browsing only without login)
- **Contact** — contact form

### Registration & Login
Members register at `/register`, verify their email, then log in. New accounts cannot access the member area until email is verified. **If a member says they can't log in after registering**, check that their `email_verified_at` is set in the system — this is the most common cause.

### Member Dashboard (`/members`)
After login, members land here. Shows:
- Their current membership and KYC status
- Recent financial activity
- Any pending actions they need to take (e.g., upload a document)

### Key Member Pages
| Page | What it's for |
|------|--------------|
| `/members/profile` | Update personal info, see KYC status |
| `/members/documents` | Upload ID, proof of stay, birth cert, etc. |
| `/members/residency` | Manage residency proof and proof of stay |
| `/members/finance` | View savings balance, Ususu contributions, transaction history |
| `/members/housing` | Browse and manage property/rental listings |
| `/members/marketplace` | Buy and sell community products |

---

## 8. Day-to-Day Operating Procedures

### Morning Routine (All Backoffice Staff)
1. Log in to `africalrmc.com/admin/`
2. Check the **Backoffice Dashboard** — note pending intake, document, and case counts
3. Process the **Intake queue** — aim to clear any applications older than 24 hours
4. Process **pending documents** — use the fast-track review page
5. Check the **Cases** queue — address any Critical cases immediately
6. Check the **Automation** panel — confirm no failed automations

### Morning Routine (Admins)
1. Log in to `africalrmc.com/admin/`
2. Check the **Admin Dashboard** — review KPIs
3. Review any **KYC submissions** escalated from Backoffice
4. Check the **Treasury** for any flagged risks
5. Review any new **Compliance cases**

### Weekly Routine (Founder)
1. Review **Sovereign Analytics** — check growth trends, financial flows, regional performance
2. Review **Compliance** — are there unresolved cases older than 7 days?
3. Review the **Audit Log** — scan for anything unusual
4. Check **R&D pipeline** — update project statuses
5. Send a **Communication bulletin** if there are platform updates members should know about

### New Member Onboarding Flow (End-to-End)
1. Member registers on the website and verifies email
2. Member submits application — appears in **Intake** queue
3. Backoffice accepts the application
4. Member uploads required documents — appear in **Documents** queue
5. Backoffice verifies documents
6. Admin reviews and approves **KYC** — member becomes fully verified
7. Member can now access all member features

---

## 9. AI-Powered Automation (OpenAI)

Yes — your OpenAI account can be connected directly to the platform to automate a wide range of tasks. Here is what's possible and how it would work:

---

### What OpenAI can automate for you

| Task | How it works |
|------|-------------|
| **Policy drafts** | Founder describes the intent → AI generates a formal policy document ready for review |
| **Compliance case summaries** | AI reads a case's notes and documents → generates a summary report for the Admin |
| **Member onboarding guides** | AI generates a personalised welcome document based on a new member's region and membership tier |
| **Ususu driver training manual** | AI generates step-by-step onboarding content for new Ususu drivers, covering rules, routes, and conduct |
| **Bulletin drafts** | Founder provides talking points → AI writes a polished institutional bulletin |
| **Document verification assistance** | AI flags potentially inconsistent or suspicious documents before a human reviews them |
| **KYC rejection letters** | AI drafts a professional, clear rejection letter explaining what the member needs to resubmit |
| **Analytics narrative** | AI converts raw analytics data into a plain-English weekly report |

---

### How to connect OpenAI

The platform already has an OpenAI integration available through Replit. To activate it:
1. Let me know which of the above tasks you want to build first
2. I'll connect your OpenAI account, build the feature, and add it to the appropriate page in the admin interface
3. You'll be able to trigger AI generation with a button click — no technical knowledge required

**Recommended starting points:**
- **Ususu Driver Training Manual generator** — high value, needed immediately for onboarding
- **Policy draft assistant** — saves Founder time on every new policy
- **KYC rejection letter generator** — reduces backoffice writing time significantly

---

*End of Operations Manual v1.0*
*Next review: October 2026*
