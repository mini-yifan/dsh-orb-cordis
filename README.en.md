<p align="center"><img src="docs/assets/ball.png" width="120" alt="The dsh-orb floating ball"></p>

# dsh-orb

English | [中文](README.md)

An unofficial personal plugin for [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness) (dsh). One installable bundle that adds a floating-ball agent with Computer Use to the official dsh desktop app and `dsh web` — the official repository stays untouched, and the main window remains the official dsh Web UI.

> **Disclaimer** — This is an unofficial project maintained by an individual developer. It is **not** affiliated with, endorsed by, or connected to DeepSeek AI in any way. DeepSeek, the DeepSeek logo, and the DeepSeek avatar artwork are the property of DeepSeek AI; they appear here only as the default ball avatar shipped by the upstream project.

A floating ball rests at the right edge of your screen. Tell it what you need: quick, visible actions are executed directly in the current app through Computer Use; long-running complex tasks are dispatched to a background coding session, and the result comes back to the ball when it finishes. The main window keeps the full dsh Web UI — session management, the plugin market, and model settings — so you can still write code, edit files, and run commands in it.

There is no telemetry.

## Personal Agent Swarm

Starting with 0.4.0, `dsh-orb` also bundles the multi-device interconnect and memory stack (the `@dsh-mesh/plugin` from [`dsh-mesh`](https://github.com/mini-yifan/dsh-mesh) is packaged inside this bundle — installing `dsh-orb` includes it, with no separate interconnect plugin to install). Pair it with the companion [DSH Orb Android app](https://github.com/mini-yifan/dsh-orb-android) and your machines and phones form a **Personal Agent Swarm**:

> Multiple devices sharing memory, cooperating, and picking up work when another goes offline — swarm intelligence. You can speak on any device and seamlessly continue what another device started: your online devices become one device that belongs to your agent.

The architecture has three steps:

1. **Every device is capable on its own.** The floating ball on a computer writes code, builds PPTs and reports, and operates the mouse and keyboard with Computer Use. The phone app runs the same DSH engine in a rootless Linux environment and, with permission, taps and swipes on the phone. Either side works standalone; they get better as you install them on more devices.
2. **Shared cross-device memory.** Agents distill work episodes from floating-ball sessions (and explicit long-term preferences) into Cross-device Super Memory and sync them over an end-to-end encrypted channel to your other devices on the same account. Offline devices reconcile and catch up when they reconnect. By default, the server stores no memory data at all.
3. **File transfer, remote control, and offline handoff.** Agents can find and copy files across devices (for example pulling photos from your phone's camera roll into a deck on your computer), delegate whole tasks to another device's agent, and run commands on another machine. Point automatic backup at an always-on computer and important task files are backed up there, so a shut-down primary machine never stalls the work.

For the full architecture, privacy model, and walkthrough scenarios, see **[docs/27-personal-agent-swarm.md](docs/27-personal-agent-swarm.md)** (in Chinese).

### Turn on the swarm in three minutes

1. **On the computer**: install `dsh-orb` 0.4.0 or newer (within 24 hours of a release, install an explicit version such as `dsh-orb@0.4.0`). Open **Settings → Interconnect** (`dsh-orb互联` in Chinese UI), or right-click the ball and choose **Open interconnect**. Turn on **Join interconnect** and sign in with an email verification code in the browser window that opens to approve this device. The default server is `dshorb.top`; you can switch to a self-hosted server, or use **Pair manually** to paste a `dshmesh://…` pairing string.
2. **Enable memory and file transfer**: on the same settings page, make sure **Enable cross-device Super Memory** and **Enable file transfer** are on, and save a receive folder (leave it blank to use the `dsh-mesh` subfolder of your Downloads directory).
3. **(Optional) Backup handoff**: if you have a cloud PC or home desktop that stays online most of the time, turn on **Enable task file backup**, pick it under **Backup device**, and click **Save backup settings**.
4. **On the phone**: open **Interconnect / Mesh** (`dsh-orb互联`) in the DSH Orb app, turn on **Join Interconnect**, and sign in and approve in the browser with the same account. Then enable file transfer, cross-device Super Memory, and task file backup in the interconnect settings.

### Cross-device Super Memory

- **Automatic capture, local recall.** After floating-ball work (including background sub-agents) finishes, work episodes are distilled automatically; long-term profile facts and preferences are saved only when you explicitly state them. Before you send a message, relevant memories are retrieved locally and assembled into context — no extra LLM call and no added time-to-first-token.
- **Equal peers, zero server storage by default.** Every device is an equal peer. Online devices push incremental OpLog entries over end-to-end encrypted Noise channels and reconcile watermarks on reconnect; multi-hop "gossip" relay through a phone can bridge two computers whose schedules never overlap. With default settings, zero memory data is written to the server's disk.
- **Optional Offline encrypted mailbox.** If you have no always-on machine and want offline devices to catch up immediately on wake, you can opt in (off by default). Only while a recipient device is offline and has not acknowledged delivery, tiny memory envelopes encrypted with your device-group Sync Key (**AES-256-GCM**) are held on the server. The server has no key and cannot decrypt them, **never stores any user files**, and **physically deletes each envelope as soon as its recipients acknowledge it** (plus a default 7-day TTL backstop).
- **Super Memory book and true deletion.** Open **Settings → Interconnect → Open Super Memory** (or right-click the ball → **Super Memory**) to browse persistent profile/habits and cross-device work episodes, search by keyword, add a memory (**记一条**), edit, or forget. Forgetting an entry syncs a tombstone to every device and permanently deletes it, with an optional checkbox to also delete the corresponding backup copies on the backup device. **Sync memories now** triggers immediate reconciliation.
- **Incognito mode.** Right-click the ball and check **Incognito mode (no memory)** (also a toggle in interconnect settings): the current conversation is not written to Super Memory and is not synced to other devices.
- **Isolated storage.** Cross-device Super Memory lives in its own local SQLite database, completely separate from the phone app's companion-room local memory — they never mix or write into each other.

### Memory-driven file backup and offline handoff

- **Decoupled from memory, independent switch.** Super Memory works on its own without backup. **Enable task file backup** is off by default; once enabled with a chosen backup device, files touched by the ball or sub-agents — or explicitly entrusted by you — are backed up automatically by a background deterministic worker.
- **Zero tokens, verify before recording.** The backup loop runs outside the model context and costs no LLM tokens. A backup is written into memory with its receipt and location **only after** the files arrive and pass SHA-256 verification on the backup device. If the target is offline or a transfer fails, the memory honestly records "not backed up".
- **High-speed large-file transfers.** Prefers LAN / P2P direct channels and falls back cleanly to the encrypted relay. Chunked parallel transfers cap concurrency so chat and control messages never get stuck behind a big upload. Supports instant SHA-256 dedup, OOXML/ZIP and block-level delta for PPT/Word files, resumable staging, and smart compression. Max file size is configurable in settings (1–500 MB, default 100 MB); a machine receiving backups also has a local disk quota (default 10 GB).
- **Explicit backup from anywhere, plus Lasso and Smart Peek.** Besides automatic task-file backup, you can hand over files from any source by voice, text, drag-and-drop, or circling them with the Lasso ball. **Document Smart Peek** (on by default) runs pure local parsing — zero extra model tokens — to record a short title and topic excerpt from Word / PPT / PDF files into memory, so you can find a file by keyword from your phone later.
- **Precise offline routing — never blind rummaging.** When you say "keep working on that PPT" on your phone, the agent checks shared memory and device presence: if the origin computer is online, work goes back to it first. Only when the origin is offline, memory explicitly records a verified backup copy on a backup device, and that backup device is online, does the agent schedule work on the backup copy there. Without a recorded backup, it tells you honestly that the origin device is offline — it **never rummages blindly through the backup machine**.

### Cross-device tools (files and remote control)

With interconnect enabled, the ball and background agents get cross-device tools:

| Tool family | What it does |
| --- | --- |
| `device_agent` (with `device_agent_devices` / `device_agent_status` / `device_agent_stop`) | Hands a whole job to another device's agent (code, documents, multi-step builds, operating desktop software or phone apps). Results and deliverables (`mesh_return_files`) come back to the caller. |
| `remote_fs_*` (`roots` / `list` / `search` / `read` / `write` / `manage` / `copy`) | Directly list, search, read, view images, write, manage, or copy files on another device. For example pulling work photos from `/sdcard/DCIM` on a phone (storage permission required on the phone). Copies without an explicit destination folder land in the target's configured receive folder. |
| `remote_exec` | Runs a command on another computer. A strict read-only allowlist runs without a prompt; anything else raises a cross-device command-execution confirmation card for you to approve; credential-reading commands are blocked outright. |
| `memory_search` / `memory_get` / `memory_note` / `backup_files` | Search cross-device memory for full details and paths, jot down a note into memory, or explicitly trigger a file backup. |

Typical flow: at home you ask the computer to "make the summary PPT from my last trip". Using shared memory, it knows what the trip was about, finds the work photos on your phone, pulls them over, and builds the deck — it knows where to look and how to proceed rather than waiting for step-by-step instructions. The phone app also has a **Remote control** panel that turns your phone into a trackpad, keyboard, and voice microphone for a Windows/Mac computer, can launch desktop apps, and can talk straight to the computer's floating ball — see the [Android repository](https://github.com/mini-yifan/dsh-orb-android).

### Drag onto the ball to send files (Orb Drop)

Sending a file to another device no longer needs a chat window or cloud drive: **drag local files or folders onto the floating ball**, and on drop a staging tray and an online-device transfer bar appear under it:

- **Click a device chip to send.** Files transfer over a fast encrypted connection to that online device. The recipient gets a system notification (`收到来自「…」的文件` / received-files notification) and the files land in its receive folder (renamed automatically on conflict — never overwriting). Quick drops cost **zero LLM tokens and never write to Super Memory**, and skip Office lock files (`~$*`) and OS junk like `.DS_Store`.
- **Skip picking a device and just type.** After dropping files, type what you want in the composer (for example "summarize these three papers" or "back up these photos to my always-on PC"). The staged files are handed to the AI as attachments for this turn, or routed to backup as you asked.
- **Computer backup button.** If a backup device is configured and online, the tray shows a **电脑备份 / Computer backup** button to back up the staged files immediately and record verified backup receipts in Super Memory.
- **Batch confirmation and credential guard.** Dropped paths are checked against the credential denylist first — dropping `.ssh` or other protected paths is refused outright. Transfers above 200 files or 500 MB (backups above 50 files or 200 MB) ask for confirmation before starting.
- **Switch behavior.** **Enable file transfer** is on by default. Turning it off stops inbound quick drops and hides the orb transfer bar, but **file transfers through AI conversations are unaffected**. On Android, this controls receiving quick drops, the default receive folder, and incoming-file notifications.

### Cross-device security and privacy boundaries

- **End-to-end encryption and two-layer authorization.** Business traffic is encrypted end to end with the fixed `Noise_IK_25519_ChaChaPoly_SHA256` suite. Whether traffic rides LAN, P2P, TURN, or server relay, the server only forwards ciphertext. A connection must pass both **account membership** and **local identity-key pinning**: if a known device's public key changes unexpectedly, the connection is rejected rather than silently trusted. TLS certificate fingerprint pinning (`fp`) is also supported for self-signed servers.
- **Hard credential protection.** Cross-device file and command paths enforce `RemoteFsGuard` and sensitive-command checks, blocking `.ssh`, `.gnupg`, `.aws`, `.kube`, `.npmrc`, `.dsh/auth`, OS keychains, `/proc/*/environ`, and symlink escapes into credential directories.
- **Inbound switch and caller allowlist.** A machine can refuse inbound work (`allowIncoming`) or restrict callers to an allowlist of devices (`allowedCallers`; empty means any authorized device on the same account, non-empty restricts to listed devices). Non-readonly remote commands require an approval card, and agent tasks remain subject to the ball's permission level and approval flow — shared memory never escalates tool permissions or bypasses approval.
- **Audit log and one-click stop.** Direct cross-device file reads, writes, transfers, and commands are recorded on both ends in the interconnect access log (time, device, task purpose, operation, and outcome — never file contents), viewable and clearable at any time. **Stop all remote tasks** in the interconnect window immediately stops all cross-device remote tasks started by this machine.

## The floating ball

On startup the plugin spawns its own helper (a pinned, verified Electron runtime in an isolated profile) and the ball appears at the right edge of the primary display, always on top.

- **Hover** expands the panel, **click** pins it, and it collapses when the pointer leaves. **Drag** moves the ball; dragging it beyond the left or right screen edge docks it into a thin sliver — hover again to slide it back.
- **Right-click** opens the menu: open the main window, open the floating-ball settings page inside that window, **Open interconnect**, **Super Memory**, **Incognito mode (no memory)**, floating-ball Agent model and background Agent model (each track picks its own model and thinking level; **a track you never picked follows the main window's default model**, so an account-only profile with no API key works as-is), selection toolbar, Lasso ball, millifraction coordinates, and "Disable floating ball". The ball follows the official dsh process — when the official app exits, the ball exits with it.
- The panel carries the ball's conversation history with **History** and **New**, an **Access** chip (view-only / workspace edits / full access; full by default, applying to the ball's commands and the background sessions it dispatches), and a composer that wraps around the ball. When the agent asks you a question, the question card is answered right on the ball; if the helper disconnects, an unanswered question is handed back to the main window. History follows the main window's rules: of the blank conversations only the selected one is listed, **New inside a blank conversation does not add another one**, and the empty "untitled" conversations older versions left behind move to the system trash on the first launch after the update (recoverable).
- The transcript is rendered natively in the ball: streaming thinking / text / tool calls interleaved in arrival order, collapsible tool cards with parameters and results (terminal, diff, read, search, web), Shiki dual-theme highlighting, KaTeX math (`$…$`, `$$…$$`, `\(…\)`, `\[…\]`, the version the main window bundles, following the light/dark theme), copy buttons for user and assistant messages, and a per-turn token-usage pill.
- Appearance follows the main window: dark / light theme and interface language (Chinese / English) mirror the official appearance and language settings, including live switching.
- The ball avatar can be set to one of six built-in animated GIFs, or replaced with a custom GIF / PNG / WebP (4 MB cap), in main-window **Settings → Floating Ball**. The built-ins stay animated: the ball plays them whenever it is active, exactly like the shipped default. **More animations** at the end of that row opens the [dshgif.hicp.fun](https://dshgif.hicp.fun/) gallery — download a GIF there and load it with **Choose image**; a file over the cap now reports its own size.

## Voice

Speech is off until you turn it on: main-window **Settings → Floating Ball → Voice** (the master switch ships off). Everything runs locally except the optional Qwen voice.

- **Wake word.** Say **你好大肥鱼** while the ball is collapsed. It pins the panel and answers **我在呢**. The phrase, the reply, sensitivity, judging granularity and the 1.5 s cooldown are editable.
- **Voice input.** While the ball is pinned and idle, speak a command; it is transcribed when you stop and sent like a typed message. The microphone stays closed while the agent works, while a question card is waiting, and while the ball itself is talking — say **大肥鱼** to cut in, or **退下吧** to stop and unpin.
- **Spoken replies.** Agent text, the wake reply and the dismiss reply are read aloud. The local Matcha voices (Chinese and English) are the default; **Qwen** (Alibaba Cloud Bailian, your own API key) is the alternative backend.
- **Models.** The wake model (about 9 MB) is the npm package `dsh-orb-kws`: npmmirror first, then registry.npmjs.org, then the GitHub release. The local TTS weights (about 197 MB) come from the Hugging Face mirror. Speech recognition uses the SenseVoice model DeepSeek Harness already manages.
- **Privacy.** Microphone audio is decoded in a local subprocess and never leaves the machine. The only network path is the optional Qwen TTS, which sends the sentence it is about to speak.

## Dual-track agent architecture

The Computer Use agent inside the floating ball decides how every message is handled; there is no separate task classifier at runtime:

```mermaid
flowchart TD
    user["You speak to the floating ball"] --> orb["Computer Use Agent"]
    orb -->|"Visible GUI actions"| gui["13 GUI tools<br>executed in the current window"]
    orb -->|"Quick lookups: weather, news"| web["web_search / web_fetch<br>answered on the ball"]
    orb -->|"Dig through files, produce documents or websites"| bg["code_agent background session<br>queued, returns immediately"]
    bg -->|"Completion notice"| orb
```

- **Foreground track · Computer Use**: visible operations — opening apps, clicking buttons, filling forms, changing settings — are executed with GUI tools right in front of you, each step based on a live screenshot of the frontmost window. Quick lookups such as weather or news headlines stay on the ball too, answered directly with `web_search` / `web_fetch`.
- **Background track · Code Agent**: complex tasks — digging through files, producing documents, building a website — are dispatched through `code_agent` to a background standard session. Dispatch returns immediately; the ball tells you the background is running and you can keep chatting. When the background session ends and the ball is idle, the completion summary returns to the ball automatically, and the Computer Use agent decides the next move — keep clicking, dispatch more background work, or wrap up.

A background session is the same kind of session you create manually in the main window; it appears in the `dsh_orb` folder in the main-window sidebar, where you can open, continue, or stop it. Follow-up changes to the same deliverable go back to the same background session; unrelated new work opens another one. The conversation history, permissions, and per-track model settings are shared with the official dsh process — the ball reads and writes the same sessions as the main window.

## Computer Use

Every conversation on the ball runs Computer Use: the first message automatically attaches a screenshot of the frontmost app's visible windows, and another screenshot follows every action, including your mouse cursor, so the model always sees the latest screen state.

- While the agent operates, screenshots automatically omit the ball, the expanded panel, and the observation border, and clicks pass through the ball instead of landing on it; the observed window gets a glowing observation border marking what the agent is looking at. Outside of agent operations the ball is a normal window you can screenshot and record.
- Tool list: `click` (single/double/right click, hold modifiers), `input_text`, `scroll`, `hotkey`, `long_press`, `drag`, `wait`, `long_wait`, `screenshot` (saved to the Desktop and copied to the clipboard), `open_in_browser`, `open_in_finder`, `list_apps`, `open_app`.
- **macOS**: the first time you operate the screen, the system permission dialogs are attributed to **DeepSeek Harness** (desktop) or your terminal (`dsh web`) — authorize that process. The ball's onboarding layer walks you through Screen Recording and Accessibility.
- **Windows**: no system-permission onboarding is needed; windows running as administrator refuse to be clicked or typed into.
- Installing this plugin is the consent gate: the GUI tools never ask per click.

## How it works

```
DeepSeek Harness (official, unmodified)
└─ Electron shell (main window, dsh://open, single instance)
     └─ Host, spawned as a plain Node process (ELECTRON_RUN_AS_NODE=1)
          └─ dsh-orb plugin
               ├─ host — sessions, permissions, models, web routes, helper lifecycle
               ├─ computer-use — 13 GUI tools + code_agent (Computer Use preset)
               ├─ mesh — bundled @dsh-mesh/plugin (interconnect, Super Memory, backup, quick drop, cross-device tools)
               └─ client-settings — the "Floating Ball" and "Interconnect" sections in main-window settings

Helper (its own downloaded Electron, isolated userData)
├─ ball window, observation border
└─ data requests → authenticated loopback URL of the official Host
```

- One package to install: the `dsh-orb` bundle assembles the host, the Computer Use plugin, the helper, and the settings page into itself at build time.
- The helper runtime is a stock Electron release pinned by SHA-256 (darwin/win32, arm64/x64), downloaded on first use and verified against the pinned hashes; it runs in its own `userData`, separate from the official app.
- The helper talks to the host over a loopback-only NDJSON socket authenticated with a random 32-byte token generated per launch, passed by environment variable — never argv, never written to disk. Authenticated URLs with official credentials never reach the helper.
- Watchdog: the helper exits when it loses the socket; the host restarts it at most three times. Computer Use in the main window keeps working even if the ball cannot start.

## Requirements

- [DeepSeek Harness](https://github.com/deepseek-ai/deepseek-harness): the desktop app, or `dsh web` from the CLI. Built against dsh `0.4.0-rc.1`; the declared compatibility range is `>=0.1.7-rc.2 <0.5.0-0`.
- macOS (Apple Silicon / Intel) or Windows x64. Linux loads the plugin but does not create a ball — background code sessions still work.
- Node.js `^22.19.0 || >=24.0.0` and pnpm `11.7.0` (only for building from source).

## Install

### From a release

Releases are published to the npm registry and served from npmmirror. The install unit is the release tarball — **not the repository itself**: pasting the repo URL into a plugin page installs the monorepo root package, which fails with "this package declares no bundle".

- **By name** — add `dsh-orb` in the desktop app's plugin page, or:

  ```sh
  dsh plugin add dsh-orb
  ```

- **By version** — `dsh-orb@<version>`. An explicit version skips the release-age gate, and pnpm records `integrity` from registry metadata. Do not paste a remote tarball URL such as `https://registry.npmmirror.com/dsh-orb/-/dsh-orb-<version>.tgz`: pnpm 11.7, which the official client bundles, rejects that URL because the lockfile entry has no `integrity`.

**A just-published version can resolve to the previous one for up to 24 hours.** The official client bundles pnpm 11, whose `minimumReleaseAge` default (1440 minutes) makes a named install settle for the newest version published more than 24 hours ago — a supply-chain guard, not a network problem. To get a fresh release immediately, install `dsh-orb@<version>`, or exempt the package in the profile's `pnpm-workspace.yaml`:

```yaml
minimumReleaseAgeExclude:
  - dsh-orb
```

With an older version installed there is no need to reinstall: the floating-ball card in the main window's settings page checks for and installs updates, and records the exemption itself.

**Does the in-app update fail with `operation-error`?** Releases through 0.1.4 handed pnpm 11.7 (the client bundles that version) an npmmirror tarball URL. That URL is stored without an `integrity` field, so pnpm rejects it before downloading (`ERR_PNPM_MISSING_TARBALL_INTEGRITY`) and the card only shows the generic `operation-error`. Install `dsh-orb@<version>` from the plugin page — not the tarball URL. After that, the update button installs by version and asks npmmirror first. The raw failure detail lives in the profile's `.plugin-manager/logs/operation-*/pnpm.log`.

### From a local build

```sh
pnpm install
pnpm build
pnpm --filter dsh-orb run pack        # produces ./dsh-orb-<version>.tgz
```

> `run` is not optional. A bare `pnpm pack` is pnpm's own command: it packs the workspace folder by its `files` list, so none of the bundled `node_modules` (`koffi`, `zod`, the platform prebuilds) end up in the tarball. The result installs, but the plugin cannot load `koffi` and Computer Use fails. `run pack` executes the bundle's `scripts/pack.mjs`, which assembles every part into the package.

Then either add the tarball in the desktop app's plugin page, or:

```sh
dsh plugin add ./dsh-orb-<version>.tgz
```

After the first installation the helper's Electron runtime is downloaded on first use of the ball, then cached. While it downloads — and if it fails or is interrupted — **Settings → Floating ball** in the main window shows a prominent notice whose **Download again** button picks the transfer up where it stopped: the bytes already fetched are never paid for twice, and no app restart is needed. Slow lines finish too — a transfer has no total time limit, only a stall guard — and whatever an interrupted transfer did fetch is kept for the next attempt to resume.

## Development

```sh
pnpm typecheck   # tsc over all packages
pnpm test        # node:test suites + vitest suites (computer-use)
pnpm build       # build every package and assemble the bundle
```

The design documents this plugin was built from live in [docs/](docs/) — feasibility analysis, architecture, phased plan, and the running addendum of post-design revisions. For the user-facing Personal Agent Swarm (interconnect, Super Memory, file backup and quick drop) architecture and guide, see **[docs/27-personal-agent-swarm.md](docs/27-personal-agent-swarm.md)** (in Chinese).

## Status and known limitations

- The **selection toolbar**: select text in any app to get Search / Translate / Send to AI. **Translate stays out of the conversation history** — it renders in the ball under a "not in the conversation" badge, survives collapse and reopen, and the model never sees it. See [docs/11-selection.md](docs/11-selection.md).
- Built and tested against dsh `0.4.0-rc.1`; newer dsh versions within the compatibility range may require re-verification. dsh `0.2.1-rc.1` no longer registers the `cwd` prompt variable, so the Computer Use persona must not reference it — the working directory arrives as runtime context instead. Since dsh `0.3.0-rc.1` the model catalog is read via `modelController.catalog()`, and session plugin records use `appendPluginRecord` from `@deepseek-ai/dsh-session-store`.
- No floating ball on Linux; headless environments can still run background code sessions. Cross-device remote keyboard/mouse input (`orbRemoteInput`) is provided only on macOS / Windows desktop hosts, and Windows windows running as administrator may block simulated input; a Linux environment without a ball does not provide the **Open interconnect** window entry.
- The macOS permission dialogs name DeepSeek Harness or your terminal, not this plugin — that is how the OS attributes permissions to the process that hosts the agent.
- **Swarm boundaries**: cross-device features use a `dsh-mesh` server for account and device discovery (default `dshorb.top`, self-hosting supported); end-to-end sync and relaying never require the server to read contents. Reading a phone's camera roll requires storage permission granted on the phone. Current releases do not include automatic v2 write-back of backup-machine edits to the origin device, nor an offline task queue for users without a backup machine (planned later — see the topic doc).

## Relationship to DeepSeek Harness

This repository is an unofficial derivative work built on top of [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness), dsh's open-source everything-is-a-plugin agent harness; sessions, plugins, tools, and the Web UI are all driven by it. This project modifies no upstream code — it installs like any third-party dsh plugin. To go deeper:

- [docs/01-analysis.md](docs/01-analysis.md) — feasibility and product decisions
- [docs/02-architecture.md](docs/02-architecture.md) — processes, packages, communication, security
- [packages/computer-use/README.md](packages/computer-use/README.md) — the GUI tools, coordinate encoding, and permission details

## License

[MIT](LICENSE). Upstream-derived code and assets are disclosed in [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).
