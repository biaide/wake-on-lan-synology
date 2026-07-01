# Wake PC for Synology DSM

A minimal Synology DSM 7 package that adds a **Wake PC** shortcut to the DSM main menu.

Clicking the shortcut finds and runs one DSM Task Scheduler task whose name is exactly:

```text
wol
```

The package does not contain a MAC address, network interface, shell command, or Task Scheduler task ID. Those settings stay in DSM, so the task can be deleted and recreated without changing this package.

> This project was tested on DSM 7.4.

## How it works

```text
DSM main-menu shortcut
  → opens a tiny blank DSM window
  → finds the unique Task Scheduler task named "wol"
  → runs that task
  → closes the window
```

The brief blank window is expected. DSM URL shortcuts need a page context to make the internal API call.

## Requirements

- Synology DSM 7.x
- A DSM Task Scheduler task named exactly `wol` (lowercase)
- That task must run as `root`
- The task must work when started manually from DSM before this package is installed

## Setup: create the `wol` task

1. In DSM, open **Control Panel → Task Scheduler**.
2. Click **Create → Scheduled Task → User-defined script**.
3. Set the task name to exactly:

   ```text
   wol
   ```

   The name is case-sensitive. Do not create two tasks with this name.

4. Set **User** to:

   ```text
   root
   ```

5. Under **Task Settings → User-defined script**, enter your working Wake-on-LAN command.

   Example:

   ```sh
   /usr/syno/sbin/synonet --wake 00:00:00:00:00:00 eth0
   ```

   Replace the MAC address and interface for your own network. On systems using a bonded interface, the working physical interface can still be `eth0` rather than the bond name.

6. Do **not** enable **Run on boot**.
7. Set any schedule you prefer, or use a far-future schedule. The package starts the task manually through DSM; it does not rely on the task's scheduled time.
8. Save the task, select it, and click **Run** once from Task Scheduler. Confirm that the target computer wakes successfully.

The package will silently do nothing when there is no task named `wol`, more than one task named `wol`, or the DSM account is not allowed to run it.

## Install the SPK

1. Download `WOLButton-0.0-1.spk` from this repository's Releases page.
2. Open **Package Center → Manual Install** in DSM.
3. Select the `.spk` file and complete installation.
4. If DSM blocks an unsigned manual package, temporarily adjust Package Center's trust setting to allow manual installation from an unknown publisher, then restore your preferred setting afterward.
5. Open DSM's main menu and click **Wake PC**.

If an older WOLButton package with a higher version number is installed, uninstall it before installing version `0.0-1`. Uninstalling this package does not remove the DSM Task Scheduler task.

## Security model

- The package itself runs as DSM's normal low-privilege `package` user.
- It does not request `root`, `sudo`, `cap_net_raw`, PHP, Web Station, Docker, a listener, or a background service.
- Only the DSM Task Scheduler task runs as `root`.
- The package does nothing at DSM boot, package startup, upgrade, or uninstall.
- The main-menu shortcut is visible to all DSM users. Test with each intended DSM account; DSM decides whether that account may invoke the task.

## Build from source

Build on Linux with `bash` and `tar`:

```sh
chmod +x build.sh
./build.sh
```

The script creates:

```text
WOLButton-0.0-1.spk
```

## Project layout

```text
INFO                       DSM package metadata
conf/privilege             Package runs as low-privilege user
payload/ui/config          DSM main-menu shortcut definition
payload/ui/wake.html       Minimal page opened by the shortcut
payload/ui/wake.js         Finds task name "wol", runs it, then closes
scripts/                   Empty lifecycle scripts; no WOL at boot
build.sh                   Creates the SPK file
```

## Limitations

- This uses DSM's internal `SYNO.Core.TaskScheduler` web API, not a stable public API. A future DSM release may require an update.
- The shortcut deliberately has no success or error message. Check Task Scheduler's last-run time or the target machine if troubleshooting is needed.
- A brief blank window appears and closes on every click; this is the current implementation's expected behavior.

## License

MIT © 2026 biaide
