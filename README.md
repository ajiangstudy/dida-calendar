# Dida Calendar

English | [简体中文](./README.zh-CN.md)

**Bring your Dida365 / TickTick tasks into a native Obsidian calendar without taking over your vault.**

Dida Calendar is a lightweight, native-feeling Dida365 / TickTick calendar and task companion for Obsidian. Dida365 / TickTick remains the source of truth for tasks, while Obsidian serves as your calendar, note-taking, and weekly review workspace.

## Design Principles

- **Focused & lightweight**: Calendar views, daily tasks, task summaries, weekly reports, and opt-in NOTE sync—without unnecessary bloat.
- **Native Obsidian APIs**: Built on Obsidian's `ItemView`, Vault API, and `SecretStorage`, with zero runtime dependencies (no Calendar, Tasks, Dataview, or Templater required).
- **Clear data boundaries**: Regular tasks live in Dida365 / TickTick; only a single user-selected NOTE list syncs as Markdown; regular vault notes are never scanned or auto-uploaded.
- **Non-destructive by design**: Never calls `vault.delete()` and never overwrites existing files; weekly archives and task description mirrors are strictly scoped inside `<!-- dida:... -->` plugin-managed blocks.

## Features

### Native Calendar & Summary Views
- **Four built-in views**: **Day**, **Week**, **Month**, and **Summary**, plus pinnable **Custom Views** for saved filters.
- **Month view**: Built-in 1900–2100 Chinese lunar dates, solar terms, and holidays; ISO week numbers (click to open or create the weekly report); multi-day task span lanes; clickable `+N` overflow badge to open the full day task modal (`DayTasksModal`).
- **Week & Day views**: Compact all-day strip, current-time indicator line with auto-scroll, automatic timeline expansion when early/late timed tasks exist, drag-to-create on empty time slots, and drag-and-drop rescheduling.
- **Summary view**: Filter by date range, project list, tag, status (fetches completed tasks per range), and priority; collapsible groups, completion progress bar, and one-click Markdown summary export.
- **Project list filter**: Collapsible list filter pills tinted with each project's color.

### Task Management & Note Linking
- Connect directly with a Dida365 / TickTick `dp_` API token stored securely in Obsidian's `SecretStorage`.
- Create, edit, and complete tasks (title, description, tags, priority, all-day or timed range, recurrence rules); recurring tasks refresh automatically to the next cycle upon completion.
- Link any task to a Markdown note in your vault via Obsidian's native fuzzy search (`FuzzySuggestModal`); mirror task descriptions to a managed block inside the linked note; automatically track vault file renames.

### Weekly Reports
- Customizable report folder, filename template (default `{weekYear}W{weekNo}-{suffix}` using ISO 8601 week numbering), and suffix.
- Archives completed tasks for the selected week grouped by project list inside `<!-- dida:weekly-completed:start -->` / `<!-- dida:weekly-completed:end -->` markers without touching surrounding manual notes.

### Two-Way Dida NOTE Sync
- Syncs only a single user-chosen `NOTE` project list into a dedicated vault folder (default `滴答同步/笔记/`), and optionally auto-uploads newly created Markdown files inside that sync folder without scanning the rest of the vault.
- Tracks each note by remote NOTE ID, file path, title, and content hash; supports two-way title renames, background auto-sync, status-bar quick sync, and an abnormal-note status list in settings.
- Optional setting to convert Obsidian `[[wikilinks]]` into clickable `obsidian://open?...` links on upload so you can jump straight back to Obsidian from Dida365 / TickTick, automatically restoring `[[wikilinks]]` on pull.
- Preserves both sides on simultaneous edits without silent overwrites; skips uploading local files containing un-uploadable local embeds/images (`![[...]]`, local image paths) or unrendered Templater tags while keeping local content intact.

## Installation

### From Obsidian Community Plugins (Recommended)
1. Open Obsidian **Settings → Community plugins → Browse**.
2. Search for **Dida Calendar**.
3. Click **Install**, then **Enable**.

### Manual Installation from GitHub Releases
1. Download `main.js`, `manifest.json`, and `styles.css` from the latest [GitHub Release](https://github.com/ajiangstudy/dida-calendar/releases).
2. Create the folder `<Vault>/.obsidian/plugins/dida-calendar/` and copy those three files into it.
3. Reload Obsidian and enable **Dida Calendar** under **Settings → Community plugins**.

> Requires Obsidian **1.11.4** or newer (for the `SecretStorage` API).

## Usage

### 1. Connect Your Account
1. Open **Settings → Dida Calendar** and choose your service region:
   - **Dida365 (China)**: `dida365.com`
   - **TickTick (Global)**: `ticktick.com`
2. Click the shortcut button in settings to open your Dida365 / TickTick account settings (**Account & Security → API Token**) and generate a `dp_` token.
3. Paste the token and click **Save & Connect**.

### 2. Open the Calendar & Manage Tasks
- Click the calendar ribbon icon or run the command **Open Dida Calendar** from the Command Palette.
- Switch between **Day**, **Week**, **Month**, **Summary**, and any pinned **Custom Views**.
- Click a task to inspect, edit, complete, or link it to a vault note; drag tasks across dates/time slots to reschedule; drag empty slots in Day/Week view to create a timed task.
- Click any ISO week number (e.g., `W50` / `50周`) to open or create that week's report and archive completed tasks.

### 3. Optional: Two-Way NOTE Sync
1. In **Settings → Dida Calendar → NOTE Sync**, select a Dida365 / TickTick list of type **NOTE** and set a local sync folder.
2. Run **Sync Dida NOTE with Obsidian** from the Command Palette or click the status bar item.
3. Use **Upload Current Note as Dida NOTE** to publish the active Markdown note to your selected NOTE list.

### Commands
- Open Dida Calendar
- Sync Dida tasks
- Add Dida task
- Sync Dida NOTE with Obsidian
- Upload current note as Dida NOTE

## Network & Privacy Disclosure

After you configure an API token, this plugin communicates exclusively with the official Dida365 / TickTick Open API for your selected region via Obsidian's `requestUrl`:

- Dida365 (China): `https://api.dida365.com/open/v1`
- TickTick (Global): `https://api.ticktick.com/open/v1`

- No telemetry, analytics, ads, or third-party proxy servers are used.
- Your API token is stored strictly in Obsidian's `SecretStorage` (never written to `data.json`).
- Plugin settings (`data.json`) and local task cache (`cache.json`) are stored separately inside the plugin folder and never modify your regular vault notes.

## Development & Testing

Zero-build plain JavaScript—no bundler required:

```bash
npm run check
npm test
```

See [TESTING.md](./TESTING.md) for the manual verification checklist, [docs/DATA-AND-SYNC.md](./docs/DATA-AND-SYNC.md) for sync boundaries, and [CHANGELOG.md](./CHANGELOG.md) for release history.

## License

MIT — see [LICENSE](./LICENSE).
