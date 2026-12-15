# Sanitized Publication Audit

**Audit date:** 2026-11-28
**Follow-up review:** 2026-12-12
**Audit status:** Repeated audit performed after documentation and attribution changes
**Scope:** Repository files, local Git state, and the published `main` branch
**Handling:** No secret values or personal email addresses are reproduced here.

## Audit history

- **Initial audit (2026-11-28):** Checked the repository, local Git state, published `main` branch, sensitive-data patterns, ignore rules, README coverage, and TVmaze/API attribution.
- **Follow-up audit (2026-12-12):** Re-opened the published project after documentation and attribution changes were made. Rechecked the updated README, screenshots, `.gitignore`, attribution link, repository state, and publication status to confirm that the relevant findings had been addressed.

## Summary

As of the audit date, the published `main` branch contained the static TV series lookup app, a README, and ignore rules. The pattern checks described below found no likely credentials or personal identifiers in the project files or locally reachable commit contents at that time. This is not proof that the project or all copies of its history are free of sensitive information.

## What was checked

- Git status, tracked files, local project files, and the published GitHub `main` tree.
- `app.js`, `index.html`, `style.css`, `README.md`, and `.gitignore`.
- Current source and locally reachable commit contents for common credential patterns, email addresses, and local filesystem paths. Searches reported filenames only; no matching files were reported.
- Author and committer email metadata on the published branch, without displaying the addresses.
- Ignore behavior for environment files, dependency directories, build output, and editor files.
- README coverage of purpose, data collection, persistence, user interaction, setup, learning, limitations, and assistance.
- TVmaze API documentation on 2026-11-26 for licensing, image CDN linking, and rate limits.

## Findings and fixes

### Sensitive information

- **Project content at the audit date:** No likely secret or personal-identifier patterns were found by the checks above. Scanning is heuristic and can miss sensitive data.
- **Published Git history:** Two earlier commits on `main` used non-GitHub-noreply author and committer addresses. The history was rewritten to use the account's GitHub noreply address and pushed. At the audit snapshot, all three commits on published `main` used GitHub noreply addresses. The original addresses are intentionally omitted.
- **Local-only history:** At the time of this audit, 11 local agent-checkpoint refs had non-GitHub-noreply author/committer metadata. They are not part of the published `main` branch and were not pushed. Do not use a mirror push that publishes every local ref. Their exact metadata is intentionally omitted.

### Repository hygiene and setup

- `.gitignore` is present and covers `.DS_Store`, `.env` files (while allowing `.env.example`), `node_modules`, `dist`, `coverage`, `.idea`, and swap files.
- The project is a static browser app with no package manifest, third-party JavaScript dependencies, build step, API key, or required configuration. The README documents running it with Python 3's local HTTP server.
- At the audit snapshot, the published tree contained `.gitignore`, `README.md`, `app.js`, `index.html`, and `style.css`.
- The worktree was clean before this report was created. At creation, `AUDIT.md` was new and had not yet been committed or pushed.

### Documentation and attribution

- **README follow-up review (2026-12-12):** The README has since been updated to describe data collection and persistence in the first person, add screenshots for the main user interactions, and give explicit installation, dependency, configuration, and run instructions. Its learning and challenge sections describe AI-assisted work and the application's handling of overlapping requests and incomplete API data. It also documents the decision not to add a code license for this course project and states that AI was used throughout implementation in VS Code; no tutorials or externally copied code are known to have been used.
- The interface links its TVmaze attribution to TVmaze. The README records the API documentation's CC BY-SA 4.0 statement, documented API rate limit, and permission to link directly to the image CDN.
- README and ignore-rule changes, plus the attribution link, were published in commit `8d11efa`.

## Remaining issues and possible concerns

- **No source-code license:** I decided not to add a code license because this is a university project for the Applied Programming and AI course, and I do not plan to reuse the projects after the course. The repository has no `LICENSE` file, so code reuse permissions remain unspecified; the project being a course assignment does not itself state those permissions.
- **Implementation assistance and sources:** The README now records that AI assistance was used throughout the implementation in VS Code, and that no tutorials or externally copied code are known to have been used. This reflects the project owner's account.
- **Image rights:** TVmaze's API documentation permits direct linking to its image CDN. Rights beyond that documented hotlinking permission were not verified; do not copy or redistribute image files without checking their rights.
- **Rate-limit handling:** The API documentation says limits may be stricter in some circumstances and recommends backing off after HTTP 429 responses. The app does not automatically retry; this is documented in the README.
- **Tests:** No automated tests or build process are included.
- **VS Code settings:** No `.vscode` directory was present. If local workspace settings are added later, review them for machine-specific paths or secrets before tracking them.

## Limitations of this audit

- The original technical audit and its scans describe the repository state as of 2026-11-28. The README and this audit document were subsequently updated on 2026-12-12.
- The app and its network requests were not executed. API availability, browser behavior, and runtime handling were not tested.
- Pattern scans cannot prove the absence of secrets or personal data.
- The published branch was checked, but forks, other users' clones, caches, and the continued availability of old commit objects by hash could not be verified.
- The local agent-checkpoint refs were inspected for metadata but were not rewritten or published.
- This is a technical publication-readiness audit, not legal advice or a determination of licensing compliance.
