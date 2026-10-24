## 1. Think Before Coding

**Don't assume. Don't hide confusion. Surface tradeoffs.**

Before implementing:
- State your assumptions explicitly. If uncertain, ask.
- If multiple interpretations exist, present them - don't pick silently.
- If a simpler approach exists, say so. Push back when warranted.
- If something is unclear, stop. Name what's confusing. Ask.

## 2. Simplicity First

**Minimum code that solves the problem. Nothing speculative.**

- No features beyond what was asked.
- No abstractions for single-use code.
- No "flexibility" or "configurability" that wasn't requested.
- No error handling for impossible scenarios.
- If you write 200 lines and it could be 50, rewrite it.

Ask yourself: "Would a senior engineer say this is overcomplicated?" If yes, simplify.

## 3. Surgical Changes

**Touch only what you must. Clean up only your own mess.**

When editing existing code:
- Don't "improve" adjacent code, comments, or formatting.
- Don't refactor things that aren't broken.
- Match existing style, even if you'd do it differently.
- If you notice unrelated dead code, mention it - don't delete it.

When your changes create orphans:
- Remove imports/variables/functions that YOUR changes made unused.
- Don't remove pre-existing dead code unless asked.

The test: Every changed line should trace directly to the user's request.

## 4. Goal-Driven Execution

**Define success criteria. Loop until verified.**

Transform tasks into verifiable goals:
- "Add validation" → "Write tests for invalid inputs, then make them pass"
- "Fix the bug" → "Write a test that reproduces it, then make it pass"
- "Refactor X" → "Ensure tests pass before and after"

For multi-step tasks, state a brief plan:
```
1. [Step] → verify: [check]
2. [Step] → verify: [check]
3. [Step] → verify: [check]
```

Strong success criteria let you loop independently. Weak criteria ("make it work") require constant clarification.

---

**These guidelines are working if:** fewer unnecessary changes in diffs, fewer rewrites due to overcomplication, and clarifying questions come before implementation rather than after mistakes.
## 📝 Technical Documentation in README.md

The root `README.md` is the single, mandatory source of technical truth about the project. You must keep it up to date as the project evolves.

### Definition of Done Rule
A task is considered NOT DONE if `README.md` was not updated after implementing / changing / fixing key functionality.

### When updating README.md is MANDATORY:
1. A new key feature, module, API endpoint, or component is implemented
2. A function signature, logic, input/output parameters are changed
3. A bug is fixed that changes system behavior
4. A new dependency, environment variable, run command, or DB migration is added
5. Architecture, folder structure, or stack is changed

Never postpone documentation for "later". Document in the same step as the code.

### What to write:
For each key function/module, specify in `README.md`:
- **Purpose:** what it does and why it is needed
- **Location:** file + lines / module path, e.g. `src/auth/login.py`
- **Parameters and return value:** types, required or optional, example
- **Usage example:** short code snippet
- **Dependencies and side effects:** DB, API, env variables, other modules
- **Change date and summary:** what was added / fixed

### README.md structure to maintain:
1. `# Project Name` + short description
2. `## Architecture` — stack, folder structure
3. `## Setup and Run` — dependencies, `.env`, commands
4. `## Key Modules and Functions` — main section, updated continuously
5. `## API / Interfaces` — if applicable
6. `## Changelog` — format: `YYYY-MM-DD - [Added/Changed/Fixed]: description`

### How to write:
- Write concisely, technically, in English, present tense.
- Update existing sections, don't just append to the end.
- Remove outdated descriptions together with old code.
- Do not create `README_NEW.md`, `docs2.md`, etc. Only the root `README.md`.
- Before finishing, check: `does README.md reflect the current state of the code?`
