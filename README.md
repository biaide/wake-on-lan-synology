# Wake PC for Synology DSM

A minimal DSM 7 package that runs the DSM Task Scheduler task whose name is exactly `wol`.

The package does not include a MAC address, network interface, shell command, or task ID. Those remain in DSM Task Scheduler.

## Requirements

- DSM 7.x
- One Task Scheduler task named exactly `wol`
- The task runs as `root`

Example task script:

```sh
/usr/syno/sbin/synonet --wake 18:C0:4D:EE:34:3A eth0
```

Test this task manually in DSM before installing the package. Do not enable **Run on boot**.

## What the shortcut does

1. Opens a small blank DSM window.
2. Uses the current DSM session to list Task Scheduler tasks.
3. Finds the single task named `wol`.
4. Runs that task.
5. Closes the window.

No task ID is stored. You can recreate the DSM task at any time, provided that exactly one task remains named `wol`.

## Security model

- The SPK runs as DSM's normal `package` user.
- It does not request `root`, `sudo`, `cap_net_raw`, PHP, Web Station, Docker, a listener, or a background service.
- Only the DSM Task Scheduler task runs as `root`.
- The package does nothing during DSM boot, package start, upgrade, or uninstall.

## Install

1. If you previously installed an older `WOLButton` build with a higher version number, uninstall it first. This does **not** remove the DSM Task Scheduler task.
2. DSM **Package Center** → **Manual Install** → select `WOLButton-0.0-1.spk`.
3. Click **Wake PC** in DSM's main menu.

The brief blank window is expected. DSM URL shortcuts require a page context; no status text is shown.

## Build

On Linux with `bash` and `tar`:

```sh
./build.sh
```

The output is `WOLButton-0.0-1.spk`.

## Notes

This package uses the DSM-internal `SYNO.Core.TaskScheduler` web API. It is not a stable public package API and may need adjustment after a DSM upgrade.

## License

MIT. Copyright © 2026 biaide.
