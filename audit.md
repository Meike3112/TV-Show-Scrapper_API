# Sanitized Publication Audit

**Audit date:** 2026-11-28
**Scope:** Repository files, local Git state, and the published `main` branch
**Handling:** No secret values or personal email addresses are reproduced here.

## Summary

The published `main` branch contains the static TV series lookup app, a README, and ignore rules. No likely credentials or personal identifiers were found in the current project files or locally reachable commit contents by the pattern checks described below. This is not proof that the project or all copies of its history are free of sensitive information.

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

- **Current project content:** No likely secret or personal-identifier patterns were found by the checks above. Scanning is heuristic and can miss sensitive data.
- **Published Git history:** Two earlier commits on `main` used non-GitHub-noreply author and committer addresses. The history was rewritten to use the account's GitHub noreply address and pushed. At the audit snapshot, all three commits on published `main` used GitHub noreply addresses. The original addresses are intentionally omitted.
- **Local-only history:** At the time of this audit, 11 local agent-checkpoint refs had non-GitHub-noreply author/committer metadata. They are not part of the published `main` branch and were not pushed. Do not use a mirror push that publishes every local ref. Their exact metadata is intentionally omitted.

### Repository hygiene and setup

- `.gitignore` is present and covers `.DS_Store`, `.env` files (while allowing `.env.example`), `node_modules`, `dist`, `coverage`, `.idea`, and swap files.
- The project is a static browser app with no package manifest, third-party JavaScript dependencies, build step, API key, or required configuration. The README documents running it with Python 3's local HTTP server.
- At the audit snapshot, the published tree contained `.gitignore`, `README.md`, `app.js`, `index.html`, and `style.css`.
- The worktree was clean before this report was created. At creation, `audit.md` was new and had not yet been committed or pushed.

### Documentation and attribution

- The README covers the requested project purpose, data collection, persistence, user interaction, setup, learning, limitations, and assistance.
- The interface links its TVmaze attribution to TVmaze. The README records the API documentation's CC BY-SA 4.0 statement, documented API rate limit, and permission to link directly to the image CDN.
- README and ignore-rule changes, plus the attribution link, were published in commit `8d11efa`.

## Remaining issues and possible concerns

- **No source-code license:** There is no `LICENSE` file, by deliberate choice. Public visibility is possible, but reuse permissions for this project's code remain unspecified.
- **Original implementation provenance:** The project files do not establish whether tutorials, external code, or AI tools were used for the original implementation. The README discloses AI assistance for drafting the README and asks the maintainer to add any other sources if applicable.
- **Image rights:** TVmaze's API documentation permits direct linking to its image CDN. Rights beyond that documented hotlinking permission were not verified; do not copy or redistribute image files without checking their rights.
- **Rate-limit handling:** The API documentation says limits may be stricter in some circumstances and recommends backing off after HTTP 429 responses. The app does not automatically retry; this is documented in the README.
- **Tests:** No automated tests or build process are included.
- **VS Code settings:** No `.vscode` directory was present. If local workspace settings are added later, review them for machine-specific paths or secrets before tracking them.

## Limitations of this audit

- The app and its network requests were not executed. API availability, browser behavior, and runtime handling were not tested.
- Pattern scans cannot prove the absence of secrets or personal data.
- The published branch was checked, but forks, other users' clones, caches, and the continued availability of old commit objects by hash could not be verified.
- The local agent-checkpoint refs were inspected for metadata but were not rewritten or published.
- This is a technical publication-readiness audit, not legal advice or a determination of licensing compliance.
