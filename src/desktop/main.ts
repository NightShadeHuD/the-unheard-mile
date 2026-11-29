import { copyFile, mkdir, mkdtemp, readFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import {
  app,
  BrowserWindow,
  dialog,
  ipcMain,
  Menu,
  powerMonitor,
  protocol,
  session,
} from "electron";
import type { IpcMainInvokeEvent } from "electron";
import { DesktopAuthority } from "./authority.js";
import type { HostUpdate, Publication } from "./authority.js";
import type { ChapterFrame } from "./bridge.js";
import {
  decodeCommandRequestDto,
  DtoError,
  encodeWire,
  readableRequestId,
  UnsupportedApiError,
} from "./dto.js";
import type { CommandReply } from "./dto.js";
import { encodeAbsence } from "./publication-wire.js";

const page = "app://game/";
const assets = new Map<string, readonly [string, string]>([
  [page, ["index.html", "text/html; charset=utf-8"]],
  [`${page}chapter.js`, ["chapter.js", "text/javascript; charset=utf-8"]],
  [`${page}chapter.css`, ["chapter.css", "text/css; charset=utf-8"]],
] as const);
const csp =
  "default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const built = fileURLToPath(new URL("../../renderer/", import.meta.url));
const preload = fileURLToPath(new URL("./preload.cjs", import.meta.url));

protocol.registerSchemesAsPrivileged([
  { scheme: "app", privileges: { standard: true, secure: true } },
]);
app.setName("The Coast Beneath Our Tongues");
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  void app
    .whenReady()
    .then(run)
    .catch((error: unknown) => {
      console.error(error);
      dialog.showErrorBox(
        "Unable to open the earhouse",
        "The desktop surface could not start. No new progress was installed.",
      );
      app.exit(1);
    });
}

async function run(): Promise<void> {
  const allowed = new Map(
    await Promise.all(
      Array.from(
        assets,
        async ([url, [file, type]]) =>
          [url, { bytes: await readFile(join(built, file)), type }] as const,
      ),
    ),
  );
  const browserSession = session.defaultSession;
  browserSession.protocol.handle("app", (request) => {
    const asset = allowed.get(request.url);
    if (request.method !== "GET" || asset === undefined)
      return new Response(null, { status: 404 });
    return new Response(new Uint8Array(asset.bytes), {
      headers: {
        "Content-Type": asset.type,
        "Content-Security-Policy": csp,
        "X-Content-Type-Options": "nosniff",
      },
    });
  });
  browserSession.webRequest.onBeforeRequest(({ url }, callback) =>
    callback({ cancel: !allowed.has(url) }),
  );
  browserSession.setPermissionCheckHandler(() => false);
  browserSession.setPermissionRequestHandler((_contents, _permission, answer) =>
    answer(false),
  );
  browserSession.setDevicePermissionHandler(() => false);
  browserSession.on("will-download", (event) => event.preventDefault());

  const profile = app.getPath("userData");
  await mkdir(profile, { recursive: true });
  const authority = await DesktopAuthority.open(profile);
  const window = new BrowserWindow({
    width: 920,
    height: 840,
    minWidth: 430,
    minHeight: 480,
    webPreferences: {
      preload,
      sandbox: true,
      contextIsolation: true,
      nodeIntegration: false,
      webviewTag: false,
      spellcheck: false,
    },
  });
  const contents = window.webContents;
  contents.setWindowOpenHandler(() => ({ action: "deny" }));
  contents.on("will-navigate", (event) => event.preventDefault());
  contents.on("will-frame-navigate", (event) => event.preventDefault());
  contents.on("will-attach-webview", (event) => event.preventDefault());
  app.on("second-instance", () => {
    if (window.isDestroyed()) return;
    if (window.isMinimized()) window.restore();
    window.focus();
  });

  const trusted = (event: IpcMainInvokeEvent) => {
    if (
      event.sender !== contents ||
      event.senderFrame !== contents.mainFrame ||
      event.senderFrame?.url !== page
    ) {
      throw new Error("Untrusted chapter sender");
    }
  };

  let frame: ChapterFrame = {
    apiVersion: 1,
    view: null,
    notice: null,
    absence: null,
    blocked: "Opening the last confirmed checkpoint…",
  };
  let blocked: string | null = frame.blocked;
  let pageReady = false;
  let notice: string | null = null;
  let sleeping = false;
  let quitting = false;
  let closed = false;
  let commandActive = false;
  let foreground = false;
  let foregroundGeneration = 0;
  let poll: Promise<void> | null = null;
  let recovery: "future" | "damaged" | null = null;

  function publish(publication?: Publication): void {
    const absence = publication?.absence;
    const view = publication?.view;
    frame = {
      apiVersion: 1,
      view: view === undefined ? frame.view : encodeWire(view),
      blocked:
        blocked ??
        (!pageReady
          ? "Opening the earhouse…"
          : foreground
            ? "A native file dialog is open."
            : null),
      notice,
      absence: absence ? encodeAbsence(absence) : frame.absence,
    };
    if (!contents.isDestroyed() && contents.getURL() === page)
      contents.send("chapter:frame", frame);
  }

  function report(update: HostUpdate): void {
    if (update.kind === "published") publish(update.publication);
    if (update.kind === "recovery") {
      recovery = update.store.kind === "future" ? "future" : "damaged";
      blocked =
        recovery === "future"
          ? "This profile was saved by a newer version. Back it up through File, then update the game."
          : "A save could not be confirmed. Progress is blocked; back up the recovery files through File before troubleshooting.";
      publish();
      installMenu();
    }
    if (update.kind === "saveUnavailable") {
      if (authority.phase !== "ready")
        blocked =
          "Checkpoint unavailable. Close and reopen to retry from disk.";
      else
        notice =
          "A checkpoint could not be written. The last confirmed result remains visible.";
      publish();
    }
  }

  function fault(error: unknown): void {
    console.error(error);
    blocked =
      "The earhouse cannot confirm its state. Close and reopen before continuing.";
    publish();
  }

  ipcMain.handle(
    "chapter:read",
    (event, version: unknown, ...extra: unknown[]) => {
      trusted(event);
      if (version !== 1 || extra.length !== 0)
        throw new Error("Invalid chapter read");
      return frame;
    },
  );
  ipcMain.handle(
    "chapter:command",
    async (event, input: unknown, ...extra: unknown[]) => {
      trusted(event);
      if (extra.length !== 0)
        throw new Error("Invalid chapter command arguments");
      if (!pageReady || frame.view === null)
        throw new Error("Chapter is not interactive");
      if (
        blocked !== null ||
        sleeping ||
        quitting ||
        foreground ||
        commandActive
      ) {
        try {
          decodeCommandRequestDto(input);
        } catch (error) {
          if (!(error instanceof DtoError)) throw error;
          return encodeWire({
            apiVersion: 1,
            requestId: readableRequestId(input),
            status: "rejected",
            reason:
              error instanceof UnsupportedApiError
                ? "unsupportedApiVersion"
                : "invalidRequest",
            committedRevision: null,
            projection: null,
          } satisfies CommandReply);
        }
        const reply: CommandReply = {
          apiVersion: 1,
          requestId: readableRequestId(input),
          status: "retry",
          reason:
            blocked !== null || sleeping || quitting
              ? "saveUnavailable"
              : "busy",
          committedRevision: null,
          projection: authority.read()?.projection ?? null,
        };
        return encodeWire(reply);
      }
      commandActive = true;
      try {
        const result = await authority.command(input);
        if (result.publication) publish(result.publication);
        if (
          result.reply.reason === "saveUnavailable" &&
          authority.phase === "recovery"
        )
          report(await authority.poll());
        return encodeWire(result.reply);
      } catch (error) {
        fault(error);
        throw error;
      } finally {
        commandActive = false;
      }
    },
  );

  function fileOperation(
    action: (valid: () => boolean) => Promise<void>,
  ): void {
    if (!pageReady || foreground || commandActive || sleeping || quitting)
      return;
    foreground = true;
    const epoch = foregroundGeneration;
    const valid = () =>
      epoch === foregroundGeneration && !quitting && !sleeping;
    notice = null;
    publish();
    void (async () => {
      try {
        await poll;
        if (valid()) await action(valid);
      } catch (error) {
        notice =
          error instanceof Error ? error.message : "The file operation failed.";
      } finally {
        foreground = false;
        publish();
      }
    })();
  }

  const filters = [{ name: "Earhouse saves", extensions: ["ctsave"] }];
  function installMenu(): void {
    Menu.setApplicationMenu(
      Menu.buildFromTemplate([
        ...(process.platform === "darwin"
          ? [{ role: "appMenu" as const }]
          : []),
        {
          label: "File",
          submenu: [
            {
              label: "Import save…",
              enabled: recovery === null,
              click: () =>
                fileOperation(async (valid) => {
                  if (blocked !== null) return;
                  const selected = await dialog.showOpenDialog(window, {
                    properties: ["openFile"],
                    filters,
                  });
                  const path = selected.filePaths[0];
                  if (selected.canceled || path === undefined || !valid())
                    return;
                  const update = await authority.importFile(
                    path,
                    async (candidate, signal) => {
                      if (!valid()) return false;
                      const decision = await dialog.showMessageBox(window, {
                        type: "warning",
                        buttons: ["Cancel", "Replace progress"],
                        cancelId: 0,
                        defaultId: 0,
                        signal,
                        message: "Replace this earhouse's progress?",
                        detail: `The selected checkpoint is at simulation tick ${candidate.snapshot.state.tick}. The current checkpoint is retained in the other slot.`,
                      });
                      return valid() && decision.response === 1;
                    },
                  );
                  if (update.kind === "published") {
                    frame = { ...frame, absence: null };
                    notice =
                      "Imported checkpoint. No time was replayed from that file.";
                  }
                  report(update);
                }),
            },
            {
              label:
                recovery === "future" ? "Back up newer save…" : "Export save…",
              enabled: recovery !== "damaged",
              click: () =>
                fileOperation(async (valid) => {
                  if (blocked !== null && recovery !== "future") return;
                  const selected = await dialog.showSaveDialog(window, {
                    filters,
                    defaultPath: "earhouse.ctsave",
                  });
                  if (
                    selected.canceled ||
                    selected.filePath === undefined ||
                    !valid()
                  )
                    return;
                  const update = await authority.exportFile(selected.filePath);
                  if (update.kind === "idle")
                    notice = "Saved a copy of the committed checkpoint.";
                  report(update);
                }),
            },
            {
              label: "Back up recovery files…",
              enabled: recovery === "damaged",
              click: () =>
                fileOperation(async (valid) => {
                  const selected = await dialog.showOpenDialog(window, {
                    properties: ["openDirectory"],
                  });
                  const folder = selected.filePaths[0];
                  if (selected.canceled || folder === undefined || !valid())
                    return;
                  const backup = await mkdtemp(
                    join(folder, "earhouse-recovery-"),
                  );
                  let copied = 0;
                  for (const name of ["profile-a.ctsave", "profile-b.ctsave"]) {
                    try {
                      await copyFile(join(profile, name), join(backup, name));
                      copied++;
                    } catch (error) {
                      if (
                        !(
                          error instanceof Error &&
                          "code" in error &&
                          error.code === "ENOENT"
                        )
                      )
                        throw error;
                    }
                  }
                  notice =
                    copied === 0
                      ? "No slot files were found to back up."
                      : `Copied ${copied} slot file(s) to ${backup}.`;
                }),
            },
            { type: "separator" },
            { role: "quit" },
          ],
        },
      ]),
    );
  }
  installMenu();

  let lifecycle = Promise.resolve();
  function lifecycleTask(work: () => Promise<void>): void {
    lifecycle = lifecycle.then(work).catch(fault);
  }

  // Enqueue before power listeners exist, not after the DOM finishes loading.
  // Report through the same ordered lane as suspend/resume; loading the page
  // only opens the presentation gate and must never replay a startup result.
  const startupEpoch = foregroundGeneration;
  const startup = authority.start();
  lifecycleTask(async () => {
    const update = await startup;
    if (update.kind === "published" && startupEpoch === foregroundGeneration)
      blocked = null;
    report(update);
  });

  app.on("before-quit", (event) => {
    if (closed) return;
    event.preventDefault();
    if (quitting) return;
    quitting = true;
    foregroundGeneration++;
    clearInterval(timer);
    blocked = "Closing the earhouse…";
    publish();
    void authority
      .close()
      .then((update) => {
        if (update.kind === "saveUnavailable")
          dialog.showErrorBox(
            "Checkpoint not written",
            "The previous durable checkpoint was preserved.",
          );
        if (update.kind === "recovery")
          dialog.showErrorBox(
            "Save needs recovery",
            "The slot files have been retained. Reopen to verify the profile before playing.",
          );
      })
      .catch(fault)
      .finally(() => {
        closed = true;
        app.quit();
      });
  });
  window.on("close", (event) => {
    if (!closed) {
      event.preventDefault();
      app.quit();
    }
  });
  app.on("window-all-closed", () => app.quit());
  powerMonitor.on("suspend", () => {
    if (quitting || sleeping) return;
    sleeping = true;
    foregroundGeneration++;
    blocked = "The earhouse is suspended.";
    publish();
    const update = authority.suspend();
    lifecycleTask(async () => report(await update));
  });
  powerMonitor.on("resume", () => {
    if (quitting || !sleeping) return;
    sleeping = false;
    const epoch = foregroundGeneration;
    blocked = "Confirming work done while away…";
    publish();
    const resumed = authority.resume();
    lifecycleTask(async () => {
      const update = await resumed;
      if (
        !quitting &&
        epoch === foregroundGeneration &&
        (update.kind === "published" ||
          (update.kind === "idle" && authority.phase === "ready"))
      ) {
        blocked = null;
      }
      report(update);
      publish();
    });
  });

  const timer = setInterval(() => {
    if (
      quitting ||
      sleeping ||
      !pageReady ||
      blocked !== null ||
      frame.view === null ||
      poll !== null ||
      foreground ||
      commandActive
    )
      return;
    poll = authority
      .poll()
      .then(report)
      .catch(fault)
      .finally(() => {
        poll = null;
      });
  }, 250);
  await window.loadURL(page);
  pageReady = true;
  publish();
}
