# DSH Turn Chime Client

> A tiny DeepSeek Harness (DSH) client plugin that plays a short two-tone chime when an assistant turn finishes.

中文: [README.md](README.md)

## What it does

- Plays a short upward two-tone chime (880 Hz → 1174.66 Hz, sine, ~0.3 s) when a turn ends (`running: true → false`).
- Pure client-side (renderer) Web Audio; no host subprocess, no system sound command, no audio asset files.
- No network, no API keys, no credential access.

## How it works

- Registers an invisible component in the `conversation.composer.dock` slot (session scope).
- Watches the current session's running state via `useSession((s) => s.running)`.
- Calls `playChime()` when `running` goes from `true` to `false`.
- Creates an `AudioContext` in the Electron renderer (the user's desktop session) and plays two `OscillatorNode`s.

## Compatibility

- Used on DeepSeek Harness 0.3.0-rc.3 / 0.3.0-rc.4 (Windows).
- Other platforms should work in theory but are untested.

## Install

Prerequisite: DSH is installed. The profile directory is usually `~/.dsh/profiles/desktop` (on Windows: `C:\Users\<you>\.dsh\profiles\desktop`).

### Option A: DSH plugin manager (recommended)

1. Clone this repo:

   ```bash
   git clone https://github.com/YoungClaw/dsh-turn-chime-client.git
   ```

2. In DSH, use `plugin_manager` with `install_bundle`, targeting the cloned directory; or use Settings → Plugins → Add plugin and pick the directory.
3. Restart/refresh the DSH window as prompted.

### Option B: Manual copy

1. Copy the whole repository directory to `<PROFILE_DIR>/node_modules/@local/turn-chime-client/`.
2. Add `"@local/turn-chime-client"` to the `dsh.profile.bundles` array in `<PROFILE_DIR>/package.json`.
3. Restart DSH.

## Verify

Send a message to the assistant; you should hear the upward two-tone chime when the turn ends.

If you don't hear it:

- Make sure the plugin is enabled and the DSH window was restarted/refreshed.
- Make sure `"@local/turn-chime-client"` is in `dsh.profile.bundles` in `<PROFILE_DIR>/package.json`.
- Chromium/Electron autoplay policy may mute `AudioContext` if the window has never had user interaction; a window in normal use is usually unlocked.

## Customize

Edit `playChime()` in `client.js`:

- `[[880, 0], [1174.66, 0.14]]`: the two frequencies (Hz) and their start offsets (s).
- `osc.type = 'sine'`: waveform (`sine` / `triangle` / `square` / `sawtooth`).
- `0.25`: peak gain; `0.32`: decay time.

Example: a downward two-tone `[[659.25, 0], [392, 0.16]]` with `triangle`.

## Limitations

- DSH-specific (uses DSH client slots and `useSession`); not a generic browser plugin.
- Only sounds in the DSH desktop window (renderer); CLI/headless is not supported.
- Chimes on every turn end, including turns the user interrupts.
- No built-in volume control (use the system/browser volume).
- Untested on macOS/Linux.

## Layout

```
.
├── client.js          # Client plugin: watches running and plays the chime
├── index.js           # Empty Host entry (pure client bundle)
├── cordis.patch.yml   # Bundle declaration
├── package.json       # Package manifest and DSH client config
├── locale/            # Display name and description (en / zh)
├── icon.svg           # Plugin icon
├── README.md / README.en.md
└── LICENSE
```

## License

MIT
