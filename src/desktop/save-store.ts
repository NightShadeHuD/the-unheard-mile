import { basename, dirname, join } from "node:path";
import { DtoError } from "./dto.js";
import {
  decodeSave,
  encodeSave,
  LOCAL_SAVE_BYTES,
  PORTABLE_SAVE_BYTES,
  SaveSizeError,
} from "./save-codec.js";
import type {
  DecodedSave,
  FutureSave,
  SaveSnapshot,
  SupportedSave,
} from "./save-codec.js";
import {
  MissingSaveError,
  nodeSaveFiles,
  readBounded,
  replaceFile,
  ReplacementFailure,
  syncSaveDirectory,
} from "./save-files.js";
import type { SaveFileSystem } from "./save-files.js";

const slotNames = ["profile-a.ctsave", "profile-b.ctsave"] as const;
type Slot = (typeof slotNames)[number];

type SlotRead =
  | { readonly kind: "absent" }
  | { readonly kind: "invalid"; readonly error: DtoError }
  | { readonly kind: "unreadable"; readonly error: unknown }
  | {
      readonly kind: "supported";
      readonly slot: Slot;
      readonly save: SupportedSave;
    }
  | {
      readonly kind: "future";
      readonly slot: Slot;
      readonly save: FutureSave;
      readonly bytes: Uint8Array;
    };

export type SaveStoreStatus =
  | { readonly kind: "new" }
  | {
      readonly kind: "ready";
      readonly slot: Slot;
      readonly snapshot: SaveSnapshot;
      readonly checksum: string;
    }
  | {
      readonly kind: "future";
      readonly slot: Slot;
      readonly version: number;
      readonly revision: bigint;
      readonly checksum: string;
    }
  | {
      readonly kind: "recovery";
      readonly reason:
        | "noUsableSlot"
        | "divergentTie"
        | "unreadableSlot"
        | "uncertainWrite"
        | "localBudget";
      readonly details: readonly unknown[];
    };

type Recovery = Extract<SaveStoreStatus, { kind: "recovery" }>;
type Available = Extract<SaveStoreStatus, { kind: "new" | "ready" }>;
type Inspection = { status: SaveStoreStatus; futureBytes?: Uint8Array };

export type SaveInstallResult =
  | {
      readonly kind: "committed";
      readonly snapshot: SaveSnapshot;
      readonly reconciled: boolean;
    }
  | {
      readonly kind: "unchanged";
      readonly error: ReplacementFailure;
      readonly reconciled: boolean;
    }
  | Recovery;

async function readSlot(
  files: SaveFileSystem,
  directory: string,
  slot: Slot,
): Promise<SlotRead> {
  try {
    const bytes = await readBounded(
      files,
      join(directory, slot),
      LOCAL_SAVE_BYTES,
    );
    const save = decodeSave(bytes, "local");
    return save.kind === "supported"
      ? { kind: "supported", slot, save }
      : { kind: "future", slot, save, bytes };
  } catch (error) {
    if (error instanceof MissingSaveError) return { kind: "absent" };
    if (error instanceof DtoError) return { kind: "invalid", error };
    return { kind: "unreadable", error };
  }
}

async function inspect(
  files: SaveFileSystem,
  directory: string,
): Promise<Inspection> {
  const a = await readSlot(files, directory, slotNames[0]);
  const b = await readSlot(files, directory, slotNames[1]);
  const candidates = [a, b];
  if (a.kind === "absent" && b.kind === "absent")
    return { status: { kind: "new" } };
  if (a.kind === "unreadable" || b.kind === "unreadable") {
    return {
      status: {
        kind: "recovery",
        reason: "unreadableSlot",
        details: candidates,
      },
    };
  }
  let newest: Extract<SlotRead, { kind: "supported" | "future" }> | undefined;
  let newestRevision = -1n;
  for (const candidate of candidates) {
    if (candidate.kind !== "supported" && candidate.kind !== "future") continue;
    const revision =
      candidate.kind === "supported"
        ? candidate.save.snapshot.revision
        : candidate.save.revision;
    if (
      revision === newestRevision &&
      newest?.save.checksum !== candidate.save.checksum
    ) {
      return {
        status: { kind: "recovery", reason: "divergentTie", details: [] },
      };
    }
    if (revision > newestRevision) {
      newest = candidate;
      newestRevision = revision;
    }
  }
  if (newest === undefined)
    return {
      status: { kind: "recovery", reason: "noUsableSlot", details: candidates },
    };
  if (newest.kind === "future") {
    return {
      status: {
        kind: "future",
        slot: newest.slot,
        revision: newestRevision,
        version: newest.save.schemaVersion,
        checksum: newest.save.checksum,
      },
      futureBytes: newest.bytes,
    };
  }
  return {
    status: {
      kind: "ready",
      slot: newest.slot,
      snapshot: newest.save.snapshot,
      checksum: newest.save.checksum,
    },
  };
}

export async function readPortableSave(
  path: string,
  files: SaveFileSystem = nodeSaveFiles,
): Promise<DecodedSave> {
  return decodeSave(
    await readBounded(files, path, PORTABLE_SAVE_BYTES),
    "portable",
  );
}

export class SaveStore {
  #status: SaveStoreStatus;
  #futureBytes: Uint8Array | undefined;
  #busy = false;

  private constructor(
    private readonly directory: string,
    private readonly files: SaveFileSystem,
    inspection: Inspection,
  ) {
    this.#status = Object.freeze(inspection.status);
    this.#futureBytes = inspection.futureBytes;
  }

  // The process host creates the profile directory and holds its OS-managed
  // single-instance lock before opening it. Never open competing stores.
  static async open(
    directory: string,
    files: SaveFileSystem = nodeSaveFiles,
  ): Promise<SaveStore> {
    const path = await files.realpath(directory);
    const inspection = await inspect(files, path);
    if (inspection.status.kind === "ready") {
      try {
        // A previous process may have died after rename but before its sync.
        await syncSaveDirectory(files, path);
      } catch (error) {
        return new SaveStore(path, files, {
          status: {
            kind: "recovery",
            reason: "uncertainWrite",
            details: [inspection.status, error],
          },
        });
      }
    }
    return new SaveStore(path, files, inspection);
  }

  get status(): SaveStoreStatus {
    return this.#status;
  }

  #available(): Available {
    const status = this.#status;
    if (status.kind === "new" || status.kind === "ready") return status;
    throw new Error(`Profile writes are suspended: ${status.kind}`);
  }

  async #exclusive<T>(work: () => Promise<T>): Promise<T> {
    if (this.#busy) throw new Error("A profile operation is already in flight");
    this.#busy = true;
    try {
      return await work();
    } finally {
      this.#busy = false;
    }
  }

  async install(snapshot: SaveSnapshot): Promise<SaveInstallResult> {
    return this.#exclusive(async () => {
      const prior = this.#available();
      const expected =
        prior.kind === "ready" ? prior.snapshot.revision + 1n : 1n;
      if (snapshot.revision !== expected)
        throw new DtoError("Checkpoint must use the next local revision");
      return this.#install(prior, snapshot);
    });
  }

  // The enclosing service first reads and confirms this exact portable
  // candidate. It supplies the observed local revision and a new clock sample.
  async installImport(
    candidate: DecodedSave,
    expectedLocalRevision: bigint,
    nowUnixMs: bigint,
  ): Promise<SaveInstallResult> {
    return this.#exclusive(async () => {
      const prior = this.#available();
      const revision = prior.kind === "ready" ? prior.snapshot.revision : 0n;
      if (expectedLocalRevision !== revision)
        throw new DtoError(
          "The local revision changed before import confirmation",
        );
      if (candidate.kind !== "supported")
        throw new DtoError(
          "Update the game before importing this future save version",
        );
      // Recheck scope even if a caller supplied a decoded local snapshot.
      const imported = encodeSave(candidate.snapshot, "portable").save.snapshot;
      return this.#install(prior, {
        revision: revision + 1n,
        savedAtUnixMs: nowUnixMs,
        carryMs: 0,
        commandFenceRevision: revision + 1n,
        lastCommandBatch: null,
        state: imported.state,
      });
    });
  }

  async #install(
    prior: Available,
    snapshot: SaveSnapshot,
  ): Promise<SaveInstallResult> {
    let encoded;
    try {
      encoded = encodeSave(snapshot, "local");
    } catch (error) {
      if (!(error instanceof SaveSizeError)) throw error;
      const recovery: Recovery = {
        kind: "recovery",
        reason: "localBudget",
        details: [error],
      };
      this.#status = Object.freeze(recovery);
      return recovery;
    }
    const slot =
      prior.kind === "ready" && prior.slot === slotNames[0]
        ? slotNames[1]
        : slotNames[0];
    const { save, bytes } = encoded;
    const ready = {
      kind: "ready",
      slot,
      snapshot: save.snapshot,
      checksum: save.checksum,
    } as const;
    try {
      await replaceFile(this.files, join(this.directory, slot), bytes);
    } catch (error) {
      if (!(error instanceof ReplacementFailure)) throw error;
      if (!error.replacementAttempted)
        return { kind: "unchanged", error, reconciled: false };
      const { status: observed } = await inspect(this.files, this.directory);
      try {
        if (
          observed.kind === "ready" &&
          observed.slot === slot &&
          observed.checksum === save.checksum
        ) {
          await syncSaveDirectory(this.files, this.directory);
          this.#status = Object.freeze(observed);
          return {
            kind: "committed",
            snapshot: observed.snapshot,
            reconciled: true,
          };
        }
        if (
          (observed.kind === "new" && prior.kind === "new") ||
          (observed.kind === "ready" &&
            prior.kind === "ready" &&
            observed.slot === prior.slot &&
            observed.checksum === prior.checksum)
        ) {
          await syncSaveDirectory(this.files, this.directory);
          return { kind: "unchanged", error, reconciled: true };
        }
      } catch (confirmationError) {
        const recovery: Recovery = {
          kind: "recovery",
          reason: "uncertainWrite",
          details: [error, observed, confirmationError],
        };
        this.#status = Object.freeze(recovery);
        return recovery;
      }
      const recovery: Recovery = {
        kind: "recovery",
        reason: "uncertainWrite",
        details: [error, observed],
      };
      this.#status = Object.freeze(recovery);
      return recovery;
    }
    this.#status = Object.freeze(ready);
    return { kind: "committed", snapshot: save.snapshot, reconciled: false };
  }

  async #exportDestination(path: string): Promise<string> {
    const folder = await this.files.realpath(dirname(path));
    const name = basename(path);
    if (
      folder.toLowerCase() === this.directory.toLowerCase() &&
      slotNames.some((slot) => name.toLowerCase() === slot)
    ) {
      throw new DtoError("An export cannot replace a profile slot");
    }
    return join(folder, name);
  }

  async exportFile(path: string): Promise<void> {
    return this.#exclusive(async () => {
      const status = this.#status;
      if (status.kind !== "ready")
        throw new Error("No committed supported profile to export");
      const { bytes } = encodeSave(status.snapshot, "portable");
      await replaceFile(this.files, await this.#exportDestination(path), bytes);
    });
  }

  // Preserve a newer envelope verbatim for transfer to a compatible version;
  // this does not reinterpret it as a validated v1 portable save.
  async exportFutureBackup(path: string): Promise<void> {
    return this.#exclusive(async () => {
      const bytes = this.#futureBytes;
      if (this.#status.kind !== "future" || bytes === undefined)
        throw new Error("No newer profile to back up");
      await replaceFile(this.files, await this.#exportDestination(path), bytes);
    });
  }
}
