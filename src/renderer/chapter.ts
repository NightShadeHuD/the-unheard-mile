import type {
  Command,
  DispatchMode,
  Eligibility,
  TutorialStage,
} from "../core/simulation.js";
import type { ChapterBridge, ChapterFrame } from "../desktop/bridge.js";
import type { CommandRequest, ReplyReason, Wire } from "../desktop/dto.js";
import "./chapter.css";
import { openingAtlas } from "./atlas.js";

declare global {
  interface Window {
    readonly chapter: ChapterBridge;
  }
}

function element<T extends HTMLElement>(id: string): T {
  const value = document.getElementById(id);
  if (!value) throw new Error(`Missing chapter element: ${id}`);
  return value as T;
}
function text(id: string, value: string): void {
  const node = element(id);
  if (node.textContent !== value) node.textContent = value;
}
function show(id: string, value: boolean): void {
  element(id).hidden = !value;
}
function exactDecimal(amount: string, places: number): string {
  const negative = amount.startsWith("-");
  const digits = (negative ? amount.slice(1) : amount).padStart(
    places + 1,
    "0",
  );
  const fraction = digits.slice(-places).replace(/0+$/u, "");
  return `${negative ? "-" : ""}${digits.slice(0, -places)}${fraction ? `.${fraction}` : ""}`;
}
function seconds(ticks: string): string {
  return `${exactDecimal(String(BigInt(ticks) * 25n), 2)} s`;
}

const names = { understep: "Understep", windowline: "Windowline" };
const modes: Record<DispatchMode, string> = {
  off: "Off",
  repeatUnderstep: "Repeat Understep",
  repeatWindowline: "Repeat Windowline",
  favorUnderstep: "Favor Understep",
  favorWindowline: "Favor Windowline",
};
const objectives: Record<TutorialStage, string> = {
  answerMara: "Answer Mara: choose Listen.",
  fitReed: "Fit a Reed so the line can carry a reply.",
  sendUnderstep: "Let the stairwell at Understep know the earhouse is awake.",
  sendWindowline: "Send a call to the farther relay at Windowline.",
  earnStencil:
    "Earn at least four Marks, then store the working map as a Stencil.",
  pressStencil:
    "The working map is ready to exchange. Preview and press a Stencil.",
  repeatDispatch:
    "Earn the next Stencil. Dispatch manually or ask the earhouse to repeat a route.",
  soundSpan: "Overlay the two Stencils to open the span in both directions.",
  proveDispatcher:
    "Use the Dispatcher to reach both banks. Try Favor Windowline; manual calls do not count as proof.",
  complete:
    "Both banks have answered. Keep making calls or leave the Dispatcher off.",
};
const reasons: Record<ReplyReason, string> = {
  locked: "Not available at this step.",
  alreadyApplied: "Already applied.",
  carrierBusy: "The single carrier is in transit.",
  insufficientEchoes: "Not enough Echoes.",
  insufficientMarks: "Not enough Marks.",
  insufficientStencils: "Not enough Stencils.",
  busy: "The earhouse is handling another request.",
  saveUnavailable: "The checkpoint is unavailable.",
  staleRevision:
    "Progress changed. Review the current controls before trying again.",
  invalidRequest: "The request did not match the earhouse's rules.",
  unsupportedApiVersion: "This request uses an unsupported version.",
};
function eligibility(move: Wire<Eligibility>): string {
  if (move.reason === null) return "Available.";
  const short = move.shortfall;
  const amount =
    short === null
      ? ""
      : ` Need ${short.resource === "echoes" ? exactDecimal(short.amount, 6) : short.amount} more ${short.resource}.`;
  return `${reasons[move.reason]}${amount}${move.remainingTicks === null ? "" : ` Ready in ${seconds(move.remainingTicks)}.`}`;
}

const dialog = element<HTMLDialogElement>("exchange");
const confirm = element<HTMLButtonElement>("confirm");
let frame: ChapterFrame | undefined;
let preview: "pressStencil" | "soundSpan" | null = null;
let pending: Wire<CommandRequest> | null = null;
let requestFocus: HTMLElement | null = null;
let sending = false;
let disconnected = false;
const controls = element("controls");
const paintAtlas = openingAtlas(element<HTMLCanvasElement>("opening-atlas"));
const buttons = new Map<
  string,
  {
    row: HTMLDivElement;
    button: HTMLButtonElement;
    description: HTMLSpanElement;
  }
>();
function add(id: string, label: string, action: () => void): void {
  const row = document.createElement("div");
  const button = document.createElement("button");
  const description = document.createElement("span");
  description.id = `${id}-reason`;
  button.id = id;
  button.type = "button";
  button.textContent = label;
  button.setAttribute("aria-describedby", description.id);
  button.addEventListener("click", () => {
    if (button.getAttribute("aria-disabled") !== "true") {
      requestFocus = button;
      action();
    }
  });
  row.append(button, description);
  controls.append(row);
  buttons.set(id, { row, button, description });
}
add("listen", "Listen", () => submit({ type: "listen" }));
add("fit-reed", "Fit a Reed", () => submit({ type: "fitReed" }));
add("send-understep", "Send to Understep", () =>
  submit({ type: "send", destination: "understep" }),
);
add("send-windowline", "Send to Windowline", () =>
  submit({ type: "send", destination: "windowline" }),
);
for (const mode of Object.keys(modes) as DispatchMode[])
  add(`rule-${mode}`, modes[mode], () => submit({ type: "setDispatch", mode }));
add("preview-stencil", "Preview Press a Stencil", () =>
  openPreview("pressStencil"),
);
add("preview-span", "Preview Sound the Span", () => openPreview("soundSpan"));

function submit(command: Command): void {
  if (!frame?.view || pending || frame.blocked || disconnected) return;
  pending = {
    apiVersion: 1,
    requestId: crypto.randomUUID(),
    baseRevision: frame.view.revision,
    command,
  };
  void send();
}
async function send(): Promise<void> {
  if (pending === null || sending || frame?.blocked || disconnected) return;
  sending = true;
  render();
  try {
    const reply = await window.chapter.command(pending);
    text(
      "feedback",
      reply.reason === null ? "Action confirmed." : reasons[reply.reason],
    );
    if (reply.status === "retry" && dialog.open) dialog.close();
    if (reply.status !== "retry") {
      if (reply.status === "accepted" && dialog.open) dialog.close();
      pending = null;
      const latest = await window.chapter.read();
      receive(latest);
      const previousFocus = requestFocus;
      requestFocus = null;
      if (
        reply.status === "accepted" &&
        previousFocus instanceof HTMLButtonElement &&
        previousFocus.closest("[hidden]") &&
        (document.activeElement === previousFocus ||
          document.activeElement === document.body)
      ) {
        controls
          .querySelector<HTMLButtonElement>(
            ":scope > div:not([hidden]) > button",
          )
          ?.focus();
      }
    }
  } catch {
    if (dialog.open) dialog.close();
    text(
      "feedback",
      "No reply was confirmed. Retry this same request when the earhouse is ready.",
    );
    await refresh();
  } finally {
    sending = false;
    render();
  }
}

function openPreview(exchange: NonNullable<typeof preview>): void {
  preview = exchange;
  render();
  dialog.showModal();
}
dialog.addEventListener("close", () => {
  preview = null;
});
element("back").addEventListener("click", () => dialog.close());
confirm.addEventListener("click", () => {
  if (preview && !confirm.disabled) submit({ type: preview });
});
element("retry").addEventListener("click", () => {
  void send();
});
element("refresh").addEventListener("click", () => {
  void refresh();
});

function receive(value: ChapterFrame): void {
  if (value.apiVersion !== 1) return;
  disconnected = false;
  frame = value;
  render();
}
async function refresh(): Promise<void> {
  try {
    receive(await window.chapter.read());
  } catch {
    disconnected = true;
    render();
  }
}

function control(
  id: string,
  visible: boolean,
  move: Wire<Eligibility>,
  label = "",
  previewOnly = false,
): void {
  const item = buttons.get(id);
  if (!item) throw new Error(`Missing control: ${id}`);
  item.row.hidden = !visible;
  item.button.setAttribute(
    "aria-disabled",
    String(
      Boolean(
        frame?.blocked ||
          pending ||
          disconnected ||
          (!previewOnly && move.reason !== null),
      ),
    ),
  );
  const detail = `${label}${eligibility(move)}`;
  if (item.description.textContent !== detail)
    item.description.textContent = detail;
}

function details(items: readonly (readonly [string, string])[]): void {
  const list = element("exchange-details");
  const nodes = items.flatMap(([name, value]) => {
    const term = document.createElement("dt");
    const entry = document.createElement("dd");
    term.textContent = name;
    entry.textContent = value;
    return [term, entry];
  });
  list.replaceChildren(...nodes);
}

function render(): void {
  const projection = frame?.view?.projection;
  text(
    "status",
    disconnected
      ? "Connection unavailable. Check current progress to reconnect."
      : (frame?.blocked ??
          frame?.notice ??
          (projection ? "Earhouse ready." : "Opening the earhouse…")),
  );
  show("work", projection !== undefined);
  const atlasState = projection?.journal.answeredMara
    ? projection.balances.reedFitted
      ? "reed"
      : "answered"
    : "waiting";
  paintAtlas(atlasState);
  text(
    "atlas-caption",
    projection?.journal.answeredMara
      ? projection.balances.reedFitted
        ? "Mara's answer is traced, and a Reed is fitted for the reply."
        : "Mara's answer is traced on the working map."
      : "The first knock is not yet on the working map.",
  );
  show("refresh", disconnected);
  if (!projection) return;
  const {
    journal,
    balances,
    moves,
    routes,
    carrier,
    proof,
    arrivals,
    previews,
    tutorial,
    dispatch,
  } = projection;
  show("heard", journal.answeredMara);
  show("understep", journal.heardUnderstep);
  show("windowline", journal.heardWindowline);
  show("stencil", journal.stencilStored);
  show("chart", journal.chart !== null);
  show("acknowledgement", journal.acknowledged);
  text("objective", objectives[tutorial]);
  text(
    "balances",
    journal.answeredMara
      ? `Echoes ${exactDecimal(balances.echoes, 6)} · ${exactDecimal(String(BigInt(projection.echoRate) * 4n), 6)} per second · Marks ${balances.marks} · Stencils ${balances.stencils}`
      : "",
  );
  text(
    "carrier",
    carrier
      ? `${names[carrier.destination]} carrier (${carrier.source}), arriving in ${seconds(carrier.remainingTicks)}.`
      : balances.reedFitted
        ? "Carrier ready for a call."
        : "",
  );
  const forecast = dispatch.next;
  text(
    "dispatch-status",
    journal.stencilStored
      ? `Dispatch: ${modes[balances.dispatch]}.${forecast ? ` Next: ${names[forecast.destination]} in ${seconds(forecast.remainingTicks)}.` : ""}${dispatch.fallbackUsed ? " The preferred lane is reserved." : ""}`
      : "",
  );
  text(
    "proof",
    journal.chart !== null
      ? proof.missing.length
        ? `Still needed: ${proof.missing.map(({ destination, favor }) => `${names[destination]} (${modes[favor]})`).join(", ")}.`
        : "Dispatcher proof recorded for both banks."
      : "",
  );
  text(
    "totals",
    journal.chart !== null
      ? `Arrivals: Understep ${arrivals.understep}, Windowline ${arrivals.windowline}.`
      : "",
  );
  const absence = frame?.absence;
  show(
    "absence",
    absence !== null && absence !== undefined && absence.elapsedMs !== "0",
  );
  if (absence)
    text(
      "absence",
      `While away: ${absence.creditedMs} ms credited; ${absence.discardedMs} ms discarded. Net Echoes ${exactDecimal(absence.echoChange, 6)}, Marks ${absence.markChange}. Arrivals: Understep ${absence.arrivals.understep}, Windowline ${absence.arrivals.windowline}. ${objectives[absence.nextGate]}`,
    );
  control("listen", !journal.answeredMara, moves.listen);
  control(
    "fit-reed",
    journal.answeredMara && !balances.reedFitted,
    moves.fitReed,
    `Cost ${exactDecimal(projection.reedCost, 6)} Echoes. `,
  );
  for (const bank of ["understep", "windowline"] as const) {
    const route = routes[bank];
    control(
      `send-${bank}`,
      balances.reedFitted && (bank === "understep" || journal.heardUnderstep),
      moves.send[bank],
      `${exactDecimal(route.echoCost, 6)} Echoes · ${seconds(route.travelTicks)} · ${route.marks} Mark(s). `,
    );
  }
  for (const mode of Object.keys(modes) as DispatchMode[]) {
    const move = moves.setDispatch[mode];
    control(
      `rule-${mode}`,
      balances.reedFitted && journal.stencilStored && move.reason !== "locked",
      move,
    );
  }
  control(
    "preview-stencil",
    journal.heardWindowline && previews.pressStencil !== null,
    moves.pressStencil,
    "",
    true,
  );
  control(
    "preview-span",
    journal.stencilStored && previews.soundSpan !== null,
    moves.soundSpan,
    "",
    true,
  );
  show(
    "retry",
    pending !== null && !sending && !frame?.blocked && !disconnected,
  );

  if (preview !== null) {
    const bill = previews[preview];
    if (bill === null || frame?.blocked) {
      if (dialog.open) dialog.close();
      return;
    }
    const span = previews.soundSpan;
    const stencil = previews.pressStencil;
    const sound = preview === "soundSpan";
    const name = sound ? "Sound the Span" : "Press a Stencil";
    text("exchange-title", name);
    confirm.textContent = name;
    confirm.disabled = Boolean(
      pending || disconnected || moves[preview].reason !== null,
    );
    text("exchange-reason", eligibility(moves[preview]));
    const exchange = bill.exchange;
    details([
      [
        "Keep",
        `Listening, transcript, destinations and arrival counts${!sound && stencil ? `, and ${stencil.keep.stencils} existing Stencil(s)` : ""}.`,
      ],
      [
        "Exchange",
        `${exactDecimal(exchange.echoes, 6)} Echoes, ${exchange.marks} Marks${sound && span ? `, ${span.exchange.stencils} Stencils` : ""}; ${exchange.reedFitted ? "fitted Reed" : "no Reed fitted"}; dispatch resets from ${modes[exchange.dispatch]} to Off.`,
      ],
      [
        "Gain",
        sound && span
          ? `${span.gain.chart}; a fitted Reed; the two-bank Dispatcher.`
          : `${stencil?.gain.stencils ?? ""} Stencil.`,
      ],
    ]);
  }
}

window.chapter.observe(receive);
void refresh();
