import type { AbsenceRollup, AuthorityView } from "./authority.js";
import type { CommandReply, CommandRequest, Wire } from "./dto.js";

export interface ChapterFrame {
  readonly apiVersion: 1;
  readonly view: Wire<AuthorityView> | null;
  readonly blocked: string | null;
  readonly notice: string | null;
  readonly absence: Wire<AbsenceRollup> | null;
}

export interface ChapterBridge {
  read(): Promise<ChapterFrame>;
  command(input: Wire<CommandRequest>): Promise<Wire<CommandReply>>;
  observe(listener: (frame: ChapterFrame) => void): () => void;
}
