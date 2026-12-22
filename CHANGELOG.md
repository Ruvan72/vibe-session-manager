# Changelog

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Search on the Sessions and Archive tabs matches what you type as one phrase: `PR-request mandag` finds that text, and no longer every session that has the two words somewhere. A search can no longer combine a word from the conversation with a repo, branch, label or agent name.
- The buttons of a row on the Work tab show when you click the row, as the details of a session do, so the list is shorter. Double-click still opens the folder in the editor.
- **Commit work** and **Push** on the Work tab ask before they run, as merge, pull request and cleanup already did.

### Fixed

- **Open** on the Work tab went through every repo and worktree again before it started the editor, which took several seconds. It now starts the editor right away.
- The Work tab was slow to show and hard on the computer: every 20 seconds it started well over a hundred git processes at once. It now remembers what cannot have changed (whether a branch is merged, for the same commits; a repo's remote) and runs at most four git processes at a time, so a reread starts about a third as many. Each repo shows as soon as it is read. The tab rereads when it opens, when the window gets focus, after an action and when an agent finishes a turn, and otherwise every 3 minutes instead of every 20 seconds.
- A squash-merged branch was shown as **Pending merge**, and **Clean up** warned that its commits would be lost, when the base branch had since changed the same lines. The Work tab now looks for the squash commit in the base branch, shows the worktree as **Ready for cleanup** and names the commit.

## [0.2.0] - 2026-11-12

### Added

- **Work** tab: create a git worktree on its own branch under `.claude/worktrees` of a repo and open it in the editor, optionally with the repo's `.env` files copied in and `node_modules` linked or installed, let Claude Code or Codex commit what is in it, push, merge into the branch it came from, and clean up the worktree and branch afterwards. A list shows where every worktree stands (agent working, uncommitted, new, pending merge, ready for cleanup, folder gone). Work in the repo's own folder is listed too while it has something to commit, merge or push, and that folder is never removed. The tab keeps a history of what it did and a command log with every command it ran and its output, and **Log** on a worktree or on a line of the history shows just its part of that log. See [docs/USAGE.md](docs/USAGE.md#work).
- **Create PR** on the Work tab: after asking, pushes the branch if needed and opens a pull request into the branch the work came from with the GitHub CLI. The row then shows the open pull request with a button to open it in the browser, and a refresh also finds pull requests made elsewhere. Needs `gh` installed and signed in.
- **Archive** tab and an opt-in setting to keep a copy of every Claude Code, Cowork and Codex conversation, so it survives closed windows, removed worktrees and Claude Code's cleanup. Search all of it, read it as Markdown with the matches highlighted, and open a session from the results. When its folder or transcript is gone, the app asks and brings them back first. See [docs/USAGE.md](docs/USAGE.md#archive).
- **Plan usage** shows Claude's separate weekly limit for Fable on its own line under Claude, when live Claude usage is on.

## [0.1.2] - 2026-11-03

### Added

- Cowork sessions from the Claude desktop app are listed next to Claude Code and Codex sessions, with the app's title, the chosen folder, live status and time tracking. See the Cowork section in [docs/USAGE.md](docs/USAGE.md).
- **Plan usage** under the title bar: how much of the 5-hour and weekly limits Claude and Codex have used, with the time to the next reset. Codex usage comes from its session logs. Live Claude usage is opt-in in Settings and asks Anthropic with the sign-in token Claude Code keeps. See [docs/USAGE.md](docs/USAGE.md#plan-usage).

## [0.1.1] - 2026-10-15

### Changed

- The search field is framed in the accent colour while a search is applied, so it is obvious the list is filtered.
- Releases ship with a `SHA256SUMS.txt` file, and builds are signed when signing is configured.

## [0.1.0] - 2026-10-07

First public release.

### Added

- One list of all local Claude Code and Codex sessions across editor windows and worktrees, with repo, worktree and branch.
- Traffic light per session (waiting, working, finished and unseen, idle), from transcripts or, more reliably, from optional Claude Code hooks.
- Jump to a session in VS Code or Cursor, the Codex app or the Codex VS Code extension, and a global shortcut to the most urgent session.
- Tray badge, notifications and a sound when a session finishes or needs you.
- Search across titles, repos, branches and conversation text.
- Labels, rename (for Claude Code sessions) and hide.
- Time tracking per day, repo and session, with CSV export.
- Windows installer and portable `.exe`.

[Unreleased]: https://github.com/Ruvan72/vibe-session-manager/compare/v0.2.0...HEAD
[0.2.0]: https://github.com/Ruvan72/vibe-session-manager/compare/v0.1.2...v0.2.0
[0.1.2]: https://github.com/Ruvan72/vibe-session-manager/compare/v0.1.1...v0.1.2
[0.1.1]: https://github.com/Ruvan72/vibe-session-manager/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/Ruvan72/vibe-session-manager/releases/tag/v0.1.0
