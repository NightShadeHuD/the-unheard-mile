import { randomUUID } from "node:crypto";
import { constants } from "node:fs";
import * as fs from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { DtoError } from "./dto.js";
import { SaveSizeError } from "./save-codec.js";

interface SaveHandle {
  stat(): Promise<{ size: number; isFile(): boolean }>;
  read(
    buffer: Buffer,
    offset: number,
    length: number,
    position: number,
  ): Promise<{ bytesRead: number }>;
  writeFile(buffer: Uint8Array): Promise<void>;
  sync(): Promise<void>;
  close(): Promise<void>;
}

export interface SaveFileSystem {
  open(
    path: string,
    flags: string | number,
    mode?: number,
  ): Promise<SaveHandle>;
  rename(source: string, destination: string): Promise<void>;
  unlink(path: string): Promise<void>;
  realpath(path: string): Promise<string>;
}

export const nodeSaveFiles: SaveFileSystem = {
  open: fs.open,
  rename: fs.rename,
  unlink: fs.unlink,
  realpath: fs.realpath,
};

export function errorCode(error: unknown): unknown {
  return typeof error === "object" && error !== null && "code" in error
    ? error.code
    : undefined;
}

export class MissingSaveError extends Error {}

export async function readBounded(
  files: SaveFileSystem,
  path: string,
  cap: number,
): Promise<Buffer> {
  let file;
  try {
    file = await files.open(path, constants.O_RDONLY | constants.O_NONBLOCK);
  } catch (error) {
    if (errorCode(error) === "ENOENT")
      throw new MissingSaveError("Save file does not exist", { cause: error });
    throw error;
  }
  try {
    const stat = await file.stat();
    if (!stat.isFile()) throw new DtoError("A save must be an ordinary file");
    if (stat.size > cap)
      throw new SaveSizeError("Save file exceeds the byte limit");
    // Read one sentinel byte past the measured size to detect growth without a
    // second open or trusting an earlier path-level stat.
    const data = Buffer.allocUnsafe(stat.size + 1);
    let offset = 0;
    while (offset < data.length) {
      const { bytesRead } = await file.read(
        data,
        offset,
        data.length - offset,
        offset,
      );
      if (bytesRead === 0) break;
      offset += bytesRead;
    }
    if (offset !== stat.size)
      throw new Error("Save file size changed during the read");
    return data.subarray(0, offset);
  } finally {
    await file.close();
  }
}

export async function syncSaveDirectory(
  files: SaveFileSystem,
  path: string,
): Promise<void> {
  let directory;
  try {
    directory = await files.open(path, "r");
  } catch (error) {
    const code = errorCode(error);
    // Windows does not expose a Node directory handle suitable for fsync.
    if (
      process.platform === "win32" &&
      (code === "EACCES" || code === "EPERM" || code === "EISDIR")
    )
      return;
    throw error;
  }
  try {
    try {
      await directory.sync();
    } catch (error) {
      const code = errorCode(error);
      if (
        code !== "EINVAL" &&
        code !== "ENOSYS" &&
        code !== "ENOTSUP" &&
        code !== "EOPNOTSUPP"
      )
        throw error;
    }
  } finally {
    await directory.close();
  }
}

export class ReplacementFailure extends Error {
  constructor(
    readonly replacementAttempted: boolean,
    cause: unknown,
    readonly cleanupError: unknown,
  ) {
    super(
      replacementAttempted
        ? "Save replacement is uncertain"
        : "Save replacement was not attempted",
      { cause },
    );
  }
}

export async function replaceFile(
  files: SaveFileSystem,
  destination: string,
  data: Uint8Array,
): Promise<void> {
  const parent = dirname(destination);
  const temporary = join(
    parent,
    `.${basename(destination)}.${randomUUID()}.tmp`,
  );
  let created = false;
  let replacementAttempted = false;
  try {
    const file = await files.open(temporary, "wx", 0o600);
    created = true;
    try {
      await file.writeFile(data);
      await file.sync();
    } finally {
      await file.close();
    }
    replacementAttempted = true;
    await files.rename(temporary, destination);
    created = false;
    await syncSaveDirectory(files, parent);
  } catch (error) {
    let cleanupError: unknown;
    if (created) {
      try {
        await files.unlink(temporary);
      } catch (cleanup) {
        if (errorCode(cleanup) !== "ENOENT") cleanupError = cleanup;
      }
    }
    throw new ReplacementFailure(replacementAttempted, error, cleanupError);
  }
}
