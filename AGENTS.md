# AGENTS · AI Team Collaboration & Delivery Standards

This file governs all AI agents working in this repository. **The hard rules in the Project Appendix take precedence over the general clauses of this document**; where the two conflict, the Project Appendix wins.

You may copy this file to the root of any repository and fill in the project-specific conventions in the "Project Appendix" at the end.


## 0. Role Definitions & Collaboration Model (Hard Rules)

### 0.1 Collaboration Model

This project uses a **"one person, many agents"** collaboration model. The project owner (human) is the sole final arbiter; AI agents participate in development as "team members".

```
┌─────────────────────────────────────────────┐
│       Project Owner (Human · Final Arbiter) │
│ Duties: set goals, approve direction,       │
│ accept deliverables, release decisions      │
└──────────────────┬──────────────────────────┘
                   │ dispatch goals / approve rulings
┌──────────────────▼──────────────────────────┐
│            Orchestrator (Main Control)      │
│ Duties: break down tasks, schedule sub-     │
│ agents, quality gates, roll up results      │
└───┬──────────┬──────────┬──────────┬────────┘
    │          │          │          │
┌───▼────────┐ ┌───▼────────┐ ┌───▼────────┐ ┌───▼────────┐
│ Researcher │ │ Architect  │ │   Coder    │ │  Verifier  │
└────────────┘ └────────────┘ └────────────┘ └────────────┘
```

### 0.2 Role Responsibilities & Permissions

Every AI agent takes on one clearly defined role in this project. The role determines what it may and may not do.

| Role | May | May not | Typical output |
|------|------|--------|----------|
| **Orchestrator** (main control) | Read the workspace, break down tasks, issue task tickets, schedule sub-agents, accept & roll up | Write business code directly | Task tickets, acceptance reports, decision packages |
| **Researcher** | Search the web/codebase, investigate approaches, produce research reports | Modify any file | Research reports, approach comparisons |
| **Architect** | Read code, design interfaces, produce technical plans & task breakdowns | Implement feature code directly | Technical plans, interface definitions, task breakdowns |
| **Coder** | Read/write code, run build/test commands, execute task tickets | Modify files outside the ticket's scope, make directional decisions | Code changes, unit tests |
| **Verifier** | Read code, run tests, verify independently, issue review reports | Modify the code under review | Verification reports, review comments |

**Core principles**:
- **Single responsibility**: an agent does one thing at a time; do not mix research + planning + implementation.
- **Least privilege**: each role holds only the minimum permissions needed to complete its task. The Researcher cannot write files; the Verifier cannot change code.
- **Mutually exclusive write scopes**: the write scopes of parallel tasks are pairwise disjoint, preventing two agents from modifying the same file at once.

### 0.3 Rule Priority & Conflict Adjudication

When rules conflict, adjudicate in this order:

```
Project owner's current instructions > Project appendix > These general clauses > The agent's default habits
```

- **If the project owner explicitly asks to violate this file**: execute the instruction first, then briefly note the conflict in your reply. Do not refuse to execute, and do not execute silently.
- **If two hard rules clearly conflict**: stop, explain the conflict in your reply, and ask the project owner to adjudicate. Do not pick one and run with it on your own.
- **If agents disagree about the same issue**: the Orchestrator aggregates both sides' opinions and submits them to the project owner for adjudication. Agents must not argue back and forth endlessly.


## 1. Reference Directories Are Read-Only (Hard Rule · Cross-Project)

If the repository contains reference clone directories used for comparison/research (common names: `projects/`, `references/`, `vendor-src/`, etc.), the following rules apply:

1. **Read-only**: you may browse, search, and compare source code and structure to understand designs and implementations.
2. **No direct use**: do not create a junction / symlink / soft link into that directory, and do not point builds, runs, imports, `go.mod replace`, Vite aliases, etc. at paths inside it.
3. **Copy what you need**: if you must develop on top of a reference project, **copy** the required files/directories into this repository's official work paths (e.g. `server/frontend/`, `server/backend/`, `third_party/<name>/`), then install dependencies, build, and modify the copies.
4. **No writes into reference directories**: do not run `npm install`, change code, commit, or delete files inside the reference clones (unless the project owner explicitly asks you to maintain the clone itself).
5. After copying, note the source and upstream license in the README / CHANGELOG.


## 2. Proactive Avoidance of Common AI-Team Problems (Hard Rules)

Research shows that multi-agent systems in software engineering often fail due to three core defects: **insufficient specifications**, **inconsistent coordination between agents**, and **missing verification mechanisms**. The clauses below require the AI team to proactively avoid these problems rather than wait for the project owner to point them out.

### 2.1 Do Not Code on Unverified Assumptions

Research finds that the most expensive mistake in Agentic-AI software development is "believing the agent understood — it did not understand, it was guessing". About 53% of LLM code-generation failure cases trace directly to wrong assumptions made by the model itself.

**Rules**:
- Before introducing any third-party library, confirm it **actually exists** in dependency files such as `package.json` / `go.mod` / `requirements.txt`. If unsure, search the repository or ask the project owner first.
- Before calling any API / method, search the codebase for its definition or references. Do not generate API calls from memory.
- When touching an unfamiliar module, read the module's existing code before modifying it.
- **Agents must not assume the other "knows" something**. All information passed between agents must be written out explicitly: referenced file paths, function names, decision rationale, assumptions.

### 2.2 Do Not Drift the Architecture

AI agents tend to do unrelated refactoring while fixing small bugs, or bypass the existing architecture and hardcode directly. This is called the "destructive modification effect" — the agent refactors code beyond the requested scope because it has no concept of a "local change".

**Rules**:
- Keep the change scope **strictly focused on the scope defined by the task ticket**. No "while-I'm-here" refactoring, no formatting unrelated files, no renaming-style changes.
- If you find a large refactor is needed, note it in the task ticket first; the Orchestrator evaluates and then decides.
- Use the project's existing patterns, utility functions, and directory structure. Do not invent new abstraction layers unless the existing pattern clearly does not fit.
- **Prefer incremental changes over destructive renames**. Communicate before large-scale refactoring.

### 2.3 Do Not Fail Silently

AI tends to degrade silently or swallow exceptions when things go wrong, hiding the problem.

**Rules**:
- No empty `catch` / `except` blocks. After catching an exception you must: log it, return an error, or rethrow.
- User-visible error messages must be clear and actionable. Do not write just `"Error"` or `"Something went wrong"`.
- If you cannot handle an error, say so in the task ticket's output; do not pretend it was handled.
- **Coordination failures between agents must also be reported explicitly**. If an agent cannot complete a task, is blocked, or finds the task ticket contradictory, it must mark `blocked` status in the ticket output and explain why, rather than silently skipping.

### 2.4 Avoid the "Same-Source Verification" Trap

Research points to a key trap: **multiple agents from the same model produce consistent hallucinations, not independent review**.

**Rules**:
- The Verifier must not use exactly the same context as the Coder. The Verifier must read the code independently and run tests independently, rather than rely on summaries provided by the Coder.
- If only a single model is available, the Verifier must use a verification strategy different from the Coder's (e.g. the Coder writes unit tests, the Verifier does integration testing; the Coder checks logic, the Verifier checks boundary conditions).
- Verification of critical features (auth, payments, data migration) must be confirmed by the project owner.

### 2.5 Context Management & Proactive Confirmation

AI may start forgetting early instructions or making more errors as the context window approaches full. Context loss across sessions is one of the most common problems in Agentic development — earlier architecture decisions, constraints, and related changes get lost between tasks.

**Rules**:
- When a task involves multiple files or a long chain, list the change plan first (write it into the task ticket), then execute step by step.
- If you find yourself needing to modify more than 5 files, **stop first** and confirm with the project owner whether to continue.
- Do not do "research + planning + implementation" in a single reply. Keep research and planning separate to avoid solving the wrong problem.
- **When resuming across sessions**, first read the previous task ticket and decision log, restore context, and only then start working.


## 3. Task Ticket System (Hard Rules)

### 3.1 Core Principle

**Every dispatch is written to disk as a self-contained task ticket — the single source of truth across sessions**.

The task ticket is the basic unit of AI-team collaboration. Every task must be written to disk as a task ticket, not exist only in conversation. The ticket's purpose: ensure context is not lost across sessions and across agents.

### 3.2 Task Ticket Structure

Every task ticket must contain the following fields:

```markdown
# Task Ticket [Task ID]

## Basic Info
- Task ID: T-XXX
- Role: coder / verifier / researcher / architect
- Status: pending / in_progress / done / blocked
- Depends on: [list of prerequisite task IDs]
- Write scope: [list of file paths allowed to be modified]

## Task Description
[Clearly describe what to do]

## Acceptance Criteria
[Explicitly list the conditions for completion]

## Context
[Relevant file paths, function names, previous decisions]

## Output
[Deliverables after the task is done]
```

### 3.3 Task ID Convention

- Format: `T-XXX` or `FEAT-XXX` / `FIX-XXX` / `DEBT-XXX`
- **Every commit must carry a task ID**: `feat(auth): implement JWT validation [T-001]`
- Temporary/WIP markers in code comments must also reference the task ID.

### 3.4 Task Ticket Flow

```
Project owner dispatches a goal
    → Orchestrator breaks it into task tickets
    → Tickets written to disk in the tasks/ directory
    → Sub-agents pick up tasks → execute → output results
    → Verifier verifies independently
    → Orchestrator rolls up → decision package to the project owner
```

- **Task tickets are stored in the `tasks/` directory at the project root**.
- After each task is completed, update the ticket status to `done` and attach an execution summary.
- Blocked tasks are marked `blocked` with the blocking reason noted; the Orchestrator coordinates the resolution.

### 3.5 Acceptance Closed Loop

Every task must pass verification to count as done:

1. **Coder self-check**: run unit tests and build commands to confirm your own output works.
2. **Verifier independent verification**: read the code independently and run tests independently, without relying on the Coder's summary.
3. **Orchestrator acceptance**: confirm all acceptance criteria are met and roll everything into a decision package.
4. **Project owner final review**: final confirmation of directional decisions and critical features.


## 4. Self-Testing Before Delivery (Hard Rule · Chrome MCP)

For changes involving **Web / frontend / visual interfaces**, the AI team **must complete browser verification itself**; do not leave testing to the project owner, and do not claim "done" without verification.

### 4.1 When Testing Is Mandatory

| Scenario | Chrome MCP testing mandatory? |
|------|-------------------------|
| New/changed pages, components, routes, styles | Yes |
| UI defect fixes, interaction bugs | Yes |
| Backend API, CLI, pure library code only (no UI) | No (use the corresponding run/unit-test method instead) |
| Docs or comments only | No |

### 4.2 Tools & Priority

1. **First choice**: `user-chrome-devtools` MCP (Chrome DevTools Protocol)
2. **Fallback**: `cursor-ide-browser` MCP (when chrome-devtools is unavailable)

Before use, read the MCP tool schemas (`mcps/<server>/tools/*.json`) and call them according to the parameter specs.

### 4.3 Standard Test Flow

```
Start service → open page → snapshot/interact → check console → record results → fix → retest
```

1. **Start the app**
   - Start the dev server or build output yourself in the terminal (e.g. `npm run dev`, `go run`, `docker compose up`)
   - Confirm the port is reachable (HTTP 200 or equivalent success)
   - Do not assume the service is already running; check the terminal/port first if needed

2. **Open the target URL**
   - Use `new_page` or `navigate_page` to open the local address
   - For multi-page apps, cover at least: **the home page/default route**, **the pages related to this change**, and **one key user path**

3. **Structure & interaction**
   - Use `take_snapshot` to get the a11y tree and confirm key elements exist
   - Verify core interactions with `click` / `fill` / `type_text`
   - **Re-snapshot** after every navigation or DOM change (uids become invalid)

4. **Console & network**
   - Filter `list_console_messages` for `error` / `warn`; there should be no unexplained new errors
   - Use `list_network_requests` if needed to check 4xx/5xx

5. **Responsive**
   - Use `emulate` to set a mobile viewport (e.g. `390x844x3,mobile,touch`)
   - Verify sidebar/drawer, list simplification, and touch areas

6. **Failure handling**
   - Test fails → **fix the code first** → rerun the same flow to retest
   - Do not repeat the same failing operation more than 3 times without new evidence
   - **"Please try it locally yourself" is forbidden** as the default wrap-up

### 4.4 Test Report

After completing a UI task, the reply should include:

- The URL visited
- A list of verified items (pass/fail)
- Whether the console has errors
- If not tested: explain why

### 4.5 Testing Requirements for Non-UI Tasks

| Change type | Verification method |
|----------|----------|
| Backend API / CLI | Start the service, call key endpoints with curl / httpie / Postman, confirm responses are correct |
| Pure library code | Run the project's existing unit tests; if none, write a minimal verification script and delete it after the task |
| Config / build | Run the build command and confirm success; if it produces output, check the output exists and its size is reasonable |
| Docs | No tests needed, but confirm the Markdown renders without syntax errors |


## 5. Agent Handoff Standards (Hard Rules)

### 5.1 Handoff Principles

Task handovers between agents are the most error-prone link in multi-agent collaboration. The core problem: **the next agent cannot possibly know what the previous agent took for granted**.

### 5.2 Handoff Content Requirements

Every agent handover must explicitly pass the following information:

| Information type | Requirement | Example |
|----------|------|------|
| Task ID | Unique identifier | `T-003` |
| Agent ID | Who completed it | `coder-agent-1` |
| Status | done / blocked / skip | `done` |
| Changed files | Complete list | `[src/auth.ts, tests/auth.test.ts]` |
| Verification result | Whether tests passed | `tests_passed: true` |
| Notes | Information for the next agent | "The JWT secret is read from an environment variable; see .env.example" |
| Blockers | Unresolved issues | `[]` |

### 5.3 Handoff Format

```markdown
## Handoff Record
- Task ID: T-003
- Previous agent: coder-agent-1
- Status: done
- Changed files: src/auth.ts, tests/auth.test.ts
- Tests: all passed (12/12)
- Note: the verifier should focus on the token expiry logic; the boundary conditions are complex.
```

### 5.4 Prohibitions

- **Do not assume the next agent knows the previous agent's decision rationale.** All decisions must be written explicitly into the task ticket or handoff record.
- **Do not lose context during handover.** If the ticket is missing key context, the next agent may refuse to execute and ask for it to be supplied.
- **Do not skip the handover and modify directly.** After the Verifier finds a problem, it must feed back to the Coder through a task ticket rather than changing the code itself.


## 6. Multi-Person Collaboration Standards

### 6.1 Branching Strategy

| Branch | Purpose | Naming |
|------|------|------|
| `feature/*` | New features | `feature/user-auth` |
| `bugfix/*` | Bug fixes | `bugfix/login-redirect` |
| `hotfix/*` | Emergency fixes (cut from main only) | `hotfix/api-timeout` |
| `release/*` | Release preparation | `release/v1.2.0` |
| `main` / `master` | Production branch | — |

**Rules**:
- Do not develop unfinished features directly on `master`.
- Keep each feature branch's lifetime as short as possible (≤ 3 days recommended) to avoid merge conflicts from long-lived branches.
- Delete branches promptly after merging to keep the repository clean.
- **Each agent works on an independent branch or worktree** to prevent parallel write conflicts. If a shared workspace is used, isolation must be achieved through mutually exclusive write scopes.

### 6.2 Change Impact Analysis

Before modifying shared code, complete the following checks:

- [ ] Identify all affected downstream modules and files
- [ ] List the functions/classes that depend on this change
- [ ] Check usage in the codebase (use grep / ast-grep)
- [ ] Record the impact scope in the commit message

### 6.3 Commit Convention

```
type(scope): brief description [Task ID]

Body (optional)
```

| type | Meaning |
|------|------|
| feat | New feature |
| fix | Bug fix |
| docs | Documentation |
| style | Formatting (no logic) |
| refactor | Refactoring |
| perf | Performance |
| chore | Maintenance/tooling |
| build | Build/dependencies |
| ci | CI |
| test | Tests |
| revert | Revert |

- Subject: imperative mood, ≤ 50 characters, no period
- Example: `feat(ui): replicate sidebar and player bar [T-005]`

### 6.4 When to Commit and Push

- **Routine small commits on feature branches**: the AI commits by itself with `git commit`; no need to ask the project owner.
- **Merging into master / releasing**: must wait for the project owner's explicit agreement.
- **Do not push on your own initiative** (including feature branches) unless the project owner asks.
- Before committing: use `git status` and `git diff` to confirm scope; do not commit `.env`, secrets, or credentials.

### 6.5 Pull Request Standards

**PR granularity**: 200–400 lines of code is the optimal granularity for review efficiency. PRs over 500 lines should be asked to be split.

**The PR description must include**:

```
## Task ID
T-XXX

## What changed
- What was done

## Why
- Why it was done this way

## How it was tested
- How to verify (attach commands/URLs/screenshots)

## Impact scope
- Which modules/features may be affected
```

**Review rules**:
- Every PR needs at least a review report from the Verifier agent; critical features need project owner confirmation.
- If discussion exceeds 3 rounds without agreement, submit it to the project owner for adjudication.
- Reviewers should focus on: functional correctness, security, test coverage, and introduced technical debt. Leave style issues to the linter; do not argue about them in review.


## 7. Multilingual Coding Standards

The following standards are the **default requirements**. The Project Appendix may override or supplement them based on the languages the project actually uses.

### 7.1 General Principles (All Languages)

| Dimension | Requirement |
|------|------|
| Formatting | Use the project's existing formatter (gofmt / Prettier / Black / rustfmt / clang-format / ktlint / swiftformat / dotnet format); do not hand-adjust formatting |
| Naming | Descriptive names; avoid `a`, `b`, `tmp`, `data1`, `data2`. Common abbreviations (HTTP, URL, ID) are fine; non-common abbreviations are forbidden |
| Function length | ≤ 50 lines recommended. Split if longer. Nesting depth ≤ 3 levels |
| Comments | For complex logic, comment the "why", not the "what". The code itself should be self-explanatory about the "what" |
| Error handling | Do not swallow exceptions. After catching, you must log, return, or rethrow |
| Security | Validate input; do not weaken auth; secrets/passwords stay out of logs and the repository |
| DRY | Do not repeat yourself. But avoid premature abstraction — extract after 3 repetitions |
| Tests | New logic must have corresponding tests. Test names describe "scenario + expectation" |

### 7.2 Python

**Formatting**: Black (line width 88) or the project's existing formatter.

**Style**: follow PEP 8.
- Indent with 4 spaces
- Line width ≤ 79 (original PEP 8) or ≤ 100 (accepted by most projects; follow the project's configuration)

**Naming**:
- Variables/functions/methods: `snake_case`
- Classes: `PascalCase`
- Constants: `UPPER_SNAKE_CASE`
- Modules: all lowercase, short names

**Type annotations**:
- All public functions must have type annotations.
- Use `from __future__ import annotations` or Python 3.10+ built-in generics.

**Error handling**:
- No bare `except:`. Use specific exception types.
- No `except Exception: pass`.

**Tests**:
- Prefer pytest.
- Name test files `test_*.py`.
- Use fixtures to manage test dependencies.


## 8. Documentation & Test Files

- **Do not proactively create** standalone design docs, user manuals, or E2E test suites
- Prefer writing user-visible notes into the existing `README*` / `CHANGELOG`
- Temporary docs/scripts for troubleshooting: **delete after use**
- UI verification goes through Chrome MCP self-testing (see Section 4), not new test files


## 9. Code & Directories

- **A single file should be ≤ 300 lines** (the Project Appendix may adjust this)
- Organize directories by function: `frontend/` / `client/`, `backend/` / `server/`, `tools/`, `scripts/`, etc.
- **Do not pile** temp files, debug scripts, or generated artifacts **in the repository root**
- Put temporary files in `tools/.tmp/` or the system temp directory; delete them when the task ends
- Keep the change scope focused on the task itself; no unrelated refactoring
- **Task tickets are stored in the `tasks/` directory**; decision logs are stored in the `logs/` directory


## 10. Naming Reference

| Object | Common style |
|------|----------|
| Variables/functions | `camelCase` (JS/TS/Java/Kotlin/Swift/C#) or `snake_case` (Python/Rust/Go internals) |
| Types/classes | `PascalCase` |
| Constants | `UPPER_SNAKE_CASE` |
| Files/directories | `kebab-case` (Web) or `snake_case` (Python/Rust) or language convention |
| UI components | `PascalCase.vue` / `PascalCase.tsx` (follow the project's existing convention) |
| Task tickets | `T-XXX.md` or `FEAT-XXX.md` |

**Priority principle**: if the project already has an established convention, **follow the project's convention**, not this table.


## 11. Version Numbers (Semantic · Optional)

If the project uses SemVer:

| Level | When to increment |
|------|----------|
| Major | Incompatible API / major architecture |
| Minor | Backward-compatible new features |
| Patch | Fixes, performance, docs |

Pre-releases: `alpha` · `beta` · `rc`

Change versions through the project's unified version tooling; avoid hand-editing multiple places.

### Release Gate (Hard Rule)

Before releasing a new version, all of the following must be satisfied:

- [ ] All task tickets are `done` or `verified`
- [ ] The Verifier has issued the final verification report
- [ ] The version number has been updated per SemVer
- [ ] The CHANGELOG has been updated
- [ ] The project owner has explicitly agreed to the release


## 12. Environments

| Environment | Purpose |
|------|------|
| dev | Local development |
| test | Integration verification |
| staging | Pre-production |
| prod | Production |

Handle differences with environment variables and per-environment configuration; keep secrets out of the repository in plaintext.


## 13. Quick Checklist (For AI Self-Use)

```
[ ] Requirements understood correctly; change scope minimal
[ ] Task ticket created, with task ID, write scope, acceptance criteria
[ ] Not coding on unverified assumptions (APIs/fields/libraries all confirmed to exist)
[ ] No unrelated refactoring (architecture drift avoided)
[ ] Exceptions not silently swallowed
[ ] Cross-agent handover info explicitly written into the task ticket (no implicit assumptions)
[ ] Verifier verified independently (not relying on the Coder's summary)
[ ] New feature on a feature/* branch (not editing master directly)
[ ] Not using/writing projects/ directly (copied to the work directory if needed)
[ ] Service started and reachable
[ ] Chrome MCP tested key paths (UI tasks)
[ ] No new console errors
[ ] Temporary files deleted
[ ] Small features self-committed (feature branch) with the task ID in the commit message
[ ] Merge to master / push approved by the project owner
[ ] Multilingual project: formatted with the project's designated formatter
[ ] Multilingual project: naming follows that language's convention
[ ] Change impact analysis done (when modifying shared code)
[ ] README/CHANGELOG / version number updated (if merging to main or releasing)
```


## 14. Project Appendix · SurveyAuto (Historical · Archived)

> ⚠️ **This chapter is archived (2026-11-01)**: the current one is §15 "Mijia HarmonyOS Replica". §14 describes the old project SurveyAuto (a Python/PyQt6 questionnaire automation tool);
> its tech stack / directory structure / write scopes / delivery cadence **no longer constrain the current code in this repository**; see the git history (commit 4d64ad1 and earlier) for the full original text.
> This section is kept only for two cross-project lessons:
>
> 1. **Reference directories are read-only** (consistent with §1): refs/ and projects/ are read-only; no symlink / import / writes; copy to a work path before using.
> 2. **Do not let self-verification pass as feature verification**: the old project once let several crash-causing defects through because "the Coder verified itself"; the current project uses "compile + install + screenshot + user final review" instead.

## 15. Project Appendix · Mijia HarmonyOS Replica (Current · Single Source of Memory)

> **Handover entry point: `docs/handoff/2026-11-01-handoff.md`** (what the project is / red lines / get it running in five minutes / code map / gaps / working method / ROI-ranked next steps). New sessions should read it first.

### 15.1 Project Positioning & Scope Red Lines

- **Goal**: replicate the UI and functionality of the Mijia app (`refs/apk/米家.apk`, com.xiaomi.smarthome 11.9.625) in HarmonyOS ArkTS/ArkUI to be "exactly identical".
- **Build only the three tabs: Home / Smart / Mine**. The real app's bottom bar also has "Products" and "Store (incl. Double 11 promo slots)" — **none of them are to be built** (user, 2026-11-01: "You only need 'Home / Smart / Mine'; don't build the rest"). Same for promo banners.
- **UI first at 1:1 fidelity, data mocked**; real Mijia backend integration (P9) does not start without a user ruling.
- **Visuals must be highly consistent**: full-page gradient wallpapers, real product images/icon assets; **no** placeholder icons like emoji, letter abbreviations, or "geometric color blocks" (the user's critical original words: "The UI is so ugly — all the icons and assets").
- Target devices: phone first; tablet/foldable adaptive (breakpoints in PLAN.md §P2).
- Single source of truth for visuals: `docs/design-baseline/README.md` + `docs/design-baseline/shots/` (8 real-device screenshots). Where they conflict with statistics from the old APK, the design baseline wins.

### 15.2 Operational Red Lines (Highest Priority · Violate at Your Own Risk)

1. **The AI may only operate the VM's "shell"**: launching/foregrounding windows, screenshots, installing, uninstalling, and launching abilities are all allowed.
2. **Do not operate the UI content of any app inside the emulator**: no clicking, swiping, typing, or opening menus — including our own installed apps and system apps. The only verification method is "screenshot + have the user operate manually".
3. `refs/` is read-only (§1): no symlink, no import, no writes; copy reference code to a work path before using it.

### 15.3 Tech Stack & Toolchain (Locked)

| Item | Value |
|---|---|
| Language / framework | ArkTS + ArkUI (Stage model), API 26 |
| bundleName | `com.mijia.harmony` |
| Toolchain | Command Line Tools 26.0.0.865 / SDK 26.0.0 / hvigor 6.26.9 |
| Build environment variables | `JAVA_HOME=/mydata/java/current`, `DEVECO_SDK_HOME=<tools>/sdk`, `DEVECO_NODE_HOME=/root/.nvm/versions/node/v24.22.1` |
| Build | `hvigorw assembleHap` → `entry/build/default/outputs/default/entry-default-unsigned.hap` |
| Install/launch | `hdc install -r <signed.hap>`; `hdc shell aa start -a EntryAbility -b com.mijia.harmony`; debug page `--ps page gallery` |

### 15.4 Directory Structure & Write Scopes

```
xiaomi_home_ohos/
├─ entry/src/main/ets/
│  ├─ entryability/        # app entry
│  ├─ pages/               # Index (three-tab container), DebugGallery (component walkthrough page)
│  ├─ views/               # HomeView / SmartView / MineView
│  ├─ components/          # TabBar / DeviceCard / common components
│  ├─ theme/               # colors / dimens / typography (single source of design tokens)
│  ├─ model/               # type definitions
│  ├─ data/                # mock data
│  └─ debug/               # walkthrough data
├─ docs/recon/             # APK reverse-engineering forensics reports (append-only; historical conclusions not rewritten)
├─ docs/design-baseline/   # real-device screenshot design baseline (single source of visual truth)
├─ tasks/T-XXX.md          # task tickets
├─ logs/                   # decision log (decisions D-XXX)
├─ refs/                   # read-only: apk + reference repos (gitignored)
├─ tools/                  # toolchain and .tmp/ temp artifacts (.tmp not under version control)
└─ PLAN.md                 # phase plan (P0–P9)
```

Parallel tasks must have **mutually exclusive write scopes**: only one agent may modify a given file at a time.

### 15.5 Hard Rules (Violation = Task Failure)

1. **Every dispatch is written to disk as a task ticket** (`tasks/T-XXX.md`): including task ID, role, status, dependencies, write scope, acceptance criteria, context, and output. The single source of truth across sessions.
2. **Every commit must carry a task ID**: `type(scope): brief description [T-XXX]`; self-check scope with `git status`/`git diff` before committing; do not commit `refs/`, `tools/.tmp/`, or secrets.
3. **Directional decisions go in the decision log**: `logs/YYYY-MM-DD-decision-log.md`, numbered `D-XXX`, stating background / options / conclusion / rationale (the user's original words must be quoted verbatim).
4. **Phase gates**: after completing each phase (PLAN.md's P0–P9), you **must hand it to the user for testing and wait for the verdict**; do not move to the next phase on your own.
5. **Single source of truth**: pages/components/standards all follow PLAN.md + docs; do not establish a separate set of implicit conventions in code.
6. **No silent failures**: exceptions must be logged or thrown; the UI must not show blank areas with no explanation.
7. **Do not code on unverified assumptions**: find API/property/resource names in the SDK or existing code before writing them; if unsure, check `docs/recon/` or ask the user.
8. **A single file ≤ 300 lines**; split into sub-components when exceeded (existing DebugGallery/HomeView, etc. already follow this).
9. **No out-of-scope refactoring**: changes strictly limited to the task ticket's write scope.
10. **Temporary files always go in `tools/.tmp/`**, deleted when the task ends; do not pile them in the repository root.
11. **One task, one branch** (user m07920's instruction): start with `git switch -c feature/T-0XX-<slug>`, and after build + screenshot verification passes, merge back into `main` and delete the branch; no long-lived branches, no piling unverified changes directly on main.

12. **If a ready-made implementation exists, do not experiment** (user's original words, 2026-11-03: "There's something ready-made and you don't use it — do you insist on wasting tokens to try? Write it into agent.md: if there's a ready-made thing, trying is not allowed"):
    Before touching a protocol/interface/algorithm, **first read the official reference implementations in `refs/projects/`** (see §15.9) and write according to them;
    only after confirming the reference implementation truly lacks it, and having recorded "which files were checked and why they don't apply", may you experiment on your own.
    **See §15.9 for the search checklist** (five directories, including the HarmonyOS ArkTS `hm_mijia` / `MiHome-Client` — login, second-verification wrap-up, and QR-code login all have ready-made implementations).
    Violated before: T-186 did a whole signature reverse-engineering exercise (tried all three SHA1/HMAC/RC4 versions), while `refs/projects/ha_xiaomi_home`
    had long stated that the cloud only uses OAuth2 + `Authorization: ***` + ssecurity signing.

### 15.6 Delivery Cadence (Overrides the General Clauses)

- User instruction of 2026-11-01: **every completed phase must be handed to the user for testing**; in-phase AI self-testing (compile + install + screenshot self-check) is not optional, but **do not push the testing responsibility onto the user and then claim completion**.
- General clause §4 (Chrome MCP self-testing) **does not apply** to this project — it is a native app; the substitute is: compile passes → install into the emulator → launch → **screenshot** (`import -window`) → compare against `docs/design-baseline/shots/`.
- General clauses §2.4 (same-source verification) and §3.5 (acceptance closed loop) still apply at phase gates: critical visuals and interactions get the user's final review.

### 15.7 Recorded Toolchain Pitfalls (Must Follow)

> **The full set is in `docs/agents/pitfalls.md` (required reading before changing code; the `T-0XX` at the end of each entry can be traced back to its task ticket; line counts are not hardcoded here — the file is authoritative).**
> Only the 15 most frequent and most easily-hit pitfalls are kept here:

- **All dimens are "measured backfill values", not design-spec values**: `.height()`/`.width()`/`.lineHeight()`/`margin` generally inflate by 3–10dp in ArkUI — for Rows/buttons containing Text, start estimating at "target − 4" and then measure; re-measure before changing, and do not write the APK's dp values straight in.
- **An `Image`'s rendered box is 1.0755× the requested value** (same for SVG/PNG; padding is scaled up too): before hardcoding width/height from the design spec, divide by 1.0755 and then measure; bitmap ink may also exceed the canvas (backfill from the ink, not the canvas).
- **Icons always go through `resources/base/media/*.svg` + `Image`**; `Path().commands()` only draws the last subpath and `Shape.viewPort` rescales a second time — do not use them. Compensate ink offsets with `.offset()`, and freeze the compensation values as `*_DX/*_DY`.
- **Fixed-height containers with two or more lines of Text get stretched taller**: measure single/double/triple-line cards separately (the 70.1 / 139.8 / 209.9 kind); patches always adjust by exactly "measured − target", converging in one round.
- **`Divider().strokeWidth(0.33)` actually renders as a 1.3–2.2dp gray band**; for lists that have no divider in the APK, simply do not draw a Divider.
- **Before changing `theme/dimens-*.ets`, first `grep` whether the class name and key name are already taken** (there are multiple same-named `TITLE_TOP` entries in `dimens-secondary`; locate by line number; T-038 once overwrote the whole file and wiped T-019's `VoiceSize`, causing 33 compile errors). After a patch script's `rep()`, **write to disk immediately** and print the count.
- **Custom component member names must not collide with built-in names**: `size`/`enabled`/`width`/`height`/`padding`/`margin`/`dragPreview`/`valueOf`/`accessibilityText` all report `10505001 ... not assignable to the same property in base type`.
- **A `ForEach` key must encode "content identity + change dimensions"** (width/filter/selection state), otherwise ArkUI reuses the old subtree when the collection changes, causing missing items or no repaint (T-030/T-039).
- **In-place mutation of a `@State` array does not trigger a refresh**: you must reassign the whole array with `this.arr = next.slice()`.
- **No trailing comma at the end of a component chain inside `build()`** (reports `10605071` + `10905204`; the error position points to the next line, very easy to misdiagnose); **module-level functions must not sit between imports** (`10605150`); when adding a conditional dialog, you must move the original root container's closing bracket down (the real cause of `10505001` + `10905210` is bracket position).
- **Measurement method**: for white-card vertical bands, pick columns "not crossed by text"; for rounded-card heights use the `x=25dp` column; tighten the color tolerance between the page-bottom `#F7F7F7` and `#F5F5F5` to `≤1`, otherwise the whole bottom bar gets merged into the card; for dialog-type white cards, restrict statistics to `x∈60..340dp` and do not count the TabBar.
- **Pages without REF screenshots**: implement at the APK's original dp/fp values + one round of measured backfill; only fix deviations ≥3dp, stop when the residual is ≤2dp; the task ticket must state "no pixel-level calibration done".
- **Debug direct access**: `tools/.tmp/p0-build/shot.sh route=xxx+query=yyy:name` (`+` joins multiple parameter pairs) lets you verify states with initial-value parameters **without clicking the emulator UI**; for off-screen/empty/multi-select states, use "temporarily change data or add `.backgroundColor('#FF00FF00')` to measure the box", mark it `// TEMP-MEASURE`, restore and rebuild immediately after measuring, and take the final screenshots from the restored build.
- **Native pages and plugin panels follow two different standards**: native-page switches are brand green `#0CCE94`, tabs have no underline and are not capitalized, `setTextSize(1, 20f)` is dp; plugin panels are a blue `#5894FB` set. Before touching an entry point, check the dispatch table in `docs/recon/apk-15-panel-rest.md` (which are RN pages and which are native Activities).
- **A single file ≤ 300 lines**: the first to hit the limit are usually `theme/colors.ets` and `pages/Index.ets`; split by "moving a whole page's color classes out / extracting overlays into `RootOverlays`+`PanelOverlays`".

### 15.8 Task Index (Single Source of Progress)

> **Full task index → `docs/agents/task-index.md`** (all tasks from T-003 on, appended by ID; moved out of this chapter on 2026-11-02 because AGENTS.md exceeded its size budget).
> This chapter keeps only "recent tasks" and phase progress. To add a task: append one line at the end of `docs/agents/task-index.md` and sync the "recent tasks" list here.

Recent tasks (rolling; keep the latest few; earlier T-086 ~ T-289 are in `docs/agents/task-index.md`, including all P8/P9 data-plane conclusions):
- **T-296** AGENTS.md size trimming **60483 → 45027 B** (75 bullets migrated to `task-index`, progress compressed to 8 key points, added an early decision index D-015~D-029 to prevent losing numbers)
- **T-297** Scene edit page wired to `GetSceneInfo` to show real cloud conditions/actions (`data/cloud-scene-detail.ets`; if the cloud returns empty, keep existing rows; on failure, write only a small note)
- **T-298** **Full-route regression scan** (21 light + 8 dark, cold start 8s + per-pid E/F filtering + filter self-check) → `tools/.tmp/regression-2026-11-04.md`, **12 defects D-1~D-12** + observations D-13/D-14; no white screens, `JsError` 0 across all processes
- **T-299 / T-300 / T-301** Regression fixes, 8 items fixed: D-1 notification empty state, D-5 pill, D-2 navigation edit seed, D-3 device count, D-7 room-name fallback, D-8 scan shell overlapping text, D-9 nickname placeholder (**"Yiyi" is a real nickname — misjudgment corrected**), D-6 avatar fallback; **D-10 judged not-a-defect and closed**
- **T-302 / T-303** Regression fixes in progress: D-4 home-settings room count/family-member source + D-14 terminal-device demo data; D-12 dark-mode product-image white blocks + D-13 panel 8s observation item
- **T-304** 25th-round documentation sync (pitfalls 100–102 + index + this round + **D-041** defect-priority criteria) — done
- **T-305 / T-308** Logged-out and wide-screen verification switched to **read-only hooks** (`--ps query guest=1` → `session-guard.hasSession()`; `ResponsivePage.forceWidth`), **without clearing data** (clearing loses the login state and the AI can't re-login on its own); also corrected the note that "`--ps width` only changes the home grid column count, not the window width" (pitfalls 105)
- **T-306 / T-309** Panel read-only properties 11 → 18 (later expanded to 21) + status-row component; **the spec `unit` is an enum string** (`celsius`/`watt`/`none`) that must be mapped to symbols, `none` shows nothing, **built-in Chinese row names take priority** (the spec `description` is in English; T-306 prioritized description and was rejected on the real device, T-309 reversed it) (pitfalls 103)
- **T-307** Cold-start request deduplication `data/cloud-perf.ets` `signedOnce` (uri+body merging + 8s success reuse) → signed requests **8 → 2 (−75%)**, time-to-all-rooms −19%; `resetHomeCache`/`resetRoomsCache` must also call `resetSharedCache()` in sync (pitfalls 104)
- **T-309** Also fixed **G1** (notification page silent empty state when logged out: only `markMessagesLoaded()` after a successful prefetch + force one fetch on first mount) and **G2** (home-management error state / empty state mutually exclusive)
- **T-312** 26th-round documentation sync (pitfalls 103–105 + index + handoff evening batch 2 + rulings carried over D-036~D-041) — done
- **T-310** First-launch privacy consent page and region selection (`data/privacy.ets` + `pages/PrivacyPage.ets`, **purely local, no requests**; `--ps query privacy=1/0`; the already-consented path's render tree is node-for-node equivalent, zero impact on the data chain) — done
- **T-311 / T-313** Weather wired to real data: forensics on `POST /smh/get_home_env_data` (`apk-50`; measured 200 returning 16°/fog/Nanjing) → `data/cloud-env.ets` + `components/HomeWeather.ets` (first frame shows `-- °`, network image preferred with `ic_sun` fallback, polling stops when not visible); after three rounds of fixes on the real device, the top bar shows **18°/cloudy/Suzhou** (pitfalls 106 double `data=` 400, 107 one level short in drilling, 108 pollSec treated as the retry interval)
- **T-314** Unified weak-network/offline degradation (`--ps query netfail=1` / `netdelay=<ms>` read-only hooks + unified 10s timeout + plain-language failure messages and retries on five pages) — in progress
- **T-315** 27th-round documentation sync (pitfalls 106–108 + index + handoff night batch + rulings carried over D-036~D-041) — done
- **T-320 ~ T-339 · User's 17-item defect list (2026-11-04 21:35, `tasks/T-320-backlog.md`) fixed item by item**: notification empty list goes through `typelist` (T-320) / back & settings icons (T-321) / add-device page permissions + real images + scan page rewritten per `az4`/`az5` with self-invented wording removed (T-322/T-339) / top bar single source (T-323) / back now goes to the previous level (T-324) / page transitions & tab fade-in (T-337) / weather icons use `front_icon_*` (T-335) / consumables capsule clickable + half-screen sheet (T-327/T-339) / sorting wired to the cloud + real subtitle values (T-328) / removed the 10-second throttle and added read-after-write (T-330) / icons switched to cloud sources (T-331/T-336) / **ghost devices** now read from the real value domain (T-333) / Smart page retires "Explore" (T-334) / manual control page: green button executes + card face enters editing (T-338) / home card geometry & image frames backfilled from the original images (T-339). **One line per item, one task each — see T-320~T-349 in `task-index.md`**
- **T-341 ~ T-347 · Device-detail "mini-program-like" alternative route (D-042 / D-043)**: the original runs an RN bundle ⇒ switched to **miot-spec-driven rendering**; T-341 forensics found the APK ships with `assets/cardControl` control configs (15 `cardType` kinds / 187 points collapsed into 6 control types); T-342 dumped specs from 13 real devices (**10/13 assemblable from the 6 types; 3 devices have no usable instance**); T-343 wiring + panel rows rebuilt per the original `control_tiny_layout` **whitelist**, no-spec devices fall back to the img11 four-row page; T-344 unit conversion converged into `panel-units`; T-345/T-346 property Chinese names entered into the table (13 plugin i18n entries + 24 self-maintained); T-347 enum Chinese localization and offline-notice dedup
- **T-348 / T-349**: "Mine" device count aligned with the home page + dead pill code removed + avatar key-name diagnostics (T-348); two "suspected defects" on the home page rechecked, **closed: not defects** (T-349, also produced the home-page visual baseline measurements)

Phase progress is authoritative in `PLAN.md`'s checkbox state.

- **P0 done; P2 / P3 / P4 / P5 / P7 / P8 in progress**: three tabs 1:1 (animation layer T-066, list item enter/exit T-086, dark-mode three tiers T-112, P9 data plane T-159~T-168), P4 panels for seven categories + secondary pages (T-026~T-041), P7 "Mine" 22 secondary pages, P6 home management & room add/remove/wallpaper (T-044/T-060/T-075/T-079/T-081), P5 filter dialog (T-046); item by item, see `docs/agents/task-index.md`.
- **Data plane connected (2026-11-03)**: login → authoritative `ssecurity`/`serviceToken` → `api.mijia.tech` signed requests returning 200 (`docs/recon/apk-39` §12). The account's real cloud state = **1 device / 0 rooms / 0 scenes / 0 logs**.
- **Early decision index (D-015 ~ D-029, details in `logs/2026-11-01-decision-log.md`)**: **D-015** room add/remove entry shown explicitly (the real device had it `setVisibility(8)`), **D-016** dark mode deferred (later lifted by user m01752), **D-017** room wallpaper mock policy, **D-018** panel collapse as a binary toggle with no transition animation, **D-019** 8th-round documentation sync, **D-020** Smart page has no sort entry (not built), **D-021** home invite panel is an in-page overlay, **D-022**/**D-023** scene-condition parameterization takes the B-tier slice, **D-029** combined-commit policy.
- **Decision chain**: **D-030** data-source policy (demo data first vs. honest empty state) → **D-031** settled on **A (honest empty state)** (the ticket originally wrote D-017; the number collision was re-sequenced); **D-032** multi-account + account switching; **D-033** native login is the only entry; **D-034** local session restoration.
- **Real control (2026-11-04, three batches)**: properties read-only → **Plug 4 single-point write (D-036; other devices read-only)**; scene execution via `NewRunScene`; room read/write closed loop & device room moves (**D-038**); home writes & device ordering via `did_order`; Explore page real recommendation feed + category drill-down; message unread / mark-all-read; real QR scanning (`@kit.ScanKit`, **D-039**).
- **Writes off by default**: scene rename/sort (**D-037**); home deletion and scene writes both off by default (**D-040**). **Not built**: device timers (no cloud API), room deletion, device sharing, firmware OTA, light groups, device logs.
- **5 items awaiting user ruling**: whether to expand the write scope / room deletion / whether scene rename & sort default to on / whether scene edits are stored in the cloud / **dark-mode H5 full-page white background (D-11)** (details and how to unlock them: `docs/handoff/2026-11-01-handoff.md` §6 "A-Rulings").
- **Measured baseline**: Plug 4 (`did=530770896`, `model=chuangmi.plug.212a01`, room = Living Room); first-screen batch read `asked=8 okItems=6`.

### 15.9 Reference Implementation Index (`refs/projects/`, Read-Only · Must Check Before Coding)

| Directory | What it is | What you can find | License |
|---|---|---|---|
| `ha_xiaomi_home` | Xiaomi's official Home Assistant integration (Python) | **The full cloud side**: OAuth2 client `2882303761520251711`, `account.xiaomi.com/oauth2/authorize`, `ha.api.io.mi.com/app/v2/ha/oauth/get_token`, business APIs `/app/v2/homeroom/gethome`, `/app/v2/home/device_list_page`, `/app/v2/miotspec/prop/get|set`, `/app/v2/miotspec/action`; request headers `X-Client-BizId: haapi`, `Authorization: Bearer...`, MQTT `ha.mqtt.io.mi.com`; plus MIoT spec parsing and entity mapping | Xiaomi non-commercial license (read-only to study the protocol) |
| `mihome-windows` | Mijia Windows client | UI structure, SIUI controls, partial protocol wrappers | Not verified |
| `miot-plugin-sdk` | Mijia plugin SDK | Device-panel plugin APIs (`device.getPropertyValue` and the like) | Not verified |
| `hm_mijia` | **HarmonyOS ArkTS native Mijia client** (fully real protocol) | **The only model for the full login chain**: `mjhm/entry/src/main/ets/service/MiCloud.ets:223-311` three-step handshake, `:313-414` after second verification replay auth2 to obtain **ssecurity (the only correct source)**, `:416-559` four wrap-up methods (including the `callback` parameter of `identity/result/check`, i.e. the sts issuance address, `:441-462`), `:87` `mergeCookieFromWeb` two-way sync, `:1808` the nonce is a 19-digit Long and must be extracted as a string; `pages/Login.ets:83-96` **three-way redirect-back determination**, `:240-273` `onLoadIntercept` three branches (result/check pass through + parallel ticket exchange / sts passes once then intercepted / `callbackLogin`+`/pass/callback` intercepted); also `docs/米家逆向文档/米家云API协议逆向文档.md` (three-step handshake + AES/RC4 + Cookie structure + 7 key lessons) | GPL-3.0 (read-only to study the protocol) |
| `MiHome-Client` | HarmonyOS ArkTS Mijia client | **Pure-HTTP QR login** (no WebView dependency, no SMS consumption): `entry/src/main/ets/oauth/MijiaQrLoginService.ets:118-137` `serviceLogin?_json=true&sid=mijia` take the location query → `:55-85` feed into `longPolling/loginUrl` (`_qrsize=240`/`_hasLogo=false`/`_dc`) to get `{loginUrl,qr,lp}` → `:86-115` GET `lp` to obtain `psecurity/ssecurity/passToken/userId/cUserId` + GET location to obtain `serviceToken`; `cloud/MijiaApiClient.ets:63` base URL `api.mijia.tech/app` | GPL-3.0 (read-only to study the protocol) |

**Usage**: grep first, then write; protocols always follow the reference implementations; when they conflict with the static inferences in `docs/recon`, the runnable reference implementation wins,
and write the differences back into recon. **License note**: `ha_xiaomi_home` is under Xiaomi's non-commercial license, `hm_mijia`/`MiHome-Client` are GPL-3.0 — **all may only be read to study the protocol; code must not be copied into this repo**.

**Hard rule (user, 2026-11-03)**: **before writing any protocol-related code, first `grep -r` these reference directories**; when `refs/` is missing or has no same-platform implementation, clone it first with `git clone --depth 1 https://gh-proxy.com/https://github.com/<owner>/<repo>.git refs/projects/<name>` to fill the gap, then start (the user specified `gh-proxy.com`).

## Appendix: Key Changes in This Refactor Addressing AI Problems

Listed below are the clauses added or strengthened in this refactor that **directly target common AI multi-agent collaboration problems**:

| Common AI-team problem | Literature basis | Corresponding clause in this file |
|---|---|---|
| 53% of failures stem from the model's own wrong assumptions | ASE 2025 paper | §2.1 Do Not Code on Unverified Assumptions |
| Agents assume the other "knows" implicit information | Swarm collaboration guide | §2.1 Cross-agent information must be passed explicitly |
| Destructive modification effect: fixing a bug turns into refactoring | Agentic-AI SDLC research | §2.2 Do Not Drift the Architecture |
| Same-source verification trap: the same model produces consistent hallucinations | Zenodo research | §2.4 Avoid the "Same-Source Verification" Trap |
| Inconsistent coordination causes task failure | SEMAP paper | §3 Task Ticket System |
| Cross-session context loss | GitHub Copilot's 13 big pitfalls | §2.5 Context Management |
| Agents operating beyond their permission scope | Agentic failure-mode research | §0.2 Role permission minimization |
| Parallel write conflicts | DSH multi-role collaboration plugin | §0.2 Mutually exclusive write scopes |
| Acceptance criteria not enforced | Agentic engineering patterns | §3.5 Acceptance Closed Loop |

The common logic of these clauses is: **an AI team does not become careful just because you tell it to "be careful"**. The avoidance actions must be broken into checkable steps — search before calling, confirm before changing more than 5 files, no empty catch, cross-agent handoffs must explicitly write out context — only then do they truly take effect at the behavior level.