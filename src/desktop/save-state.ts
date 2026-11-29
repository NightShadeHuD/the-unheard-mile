import { initialState, project } from "../core/simulation.js";
import type {
  Carrier,
  Command,
  Destination,
  State,
} from "../core/simulation.js";
import { DtoError } from "./dto.js";

const { routes, reedCost } = project(initialState());
const initialEchoes = 4_000_000n;
const slowRate = 125_000n;
const fittedRate = 250_000n;
const firstFit = 65n;
const firstUnderstep = 161n;
const firstWindowline = 345n;
const firstStencil = 369n;
// After the refit, Windowline then two Understep calls can finish a pass
// in 280 ticks. Refit itself takes 96 ticks.
const laterStencilDelay = 376n;

const dispatchBank = {
  repeatUnderstep: "understep",
  repeatWindowline: "windowline",
  favorUnderstep: "understep",
  favorWindowline: "windowline",
} as const;

function matchesAutomationPolicy(state: State, carrier: Carrier): boolean {
  const { chart, dispatch, fallbackUsed } = state;
  return (
    dispatch !== "off" &&
    carrier.source === (chart === null ? "repeat" : "dispatcher") &&
    carrier.destination ===
      (fallbackUsed ? "understep" : dispatchBank[dispatch])
  );
}

// Check whether working Marks can include the deliveries we can actually
// witness. Chart proofs and a settled manual call are distinct arrivals.
function workingArrivals(state: State, settledManual?: Destination) {
  const { arrivals, chart, marks, proof, stencils } = state;
  const windowYield = routes.windowline.marks;
  let minUnder = settledManual === "understep" ? 1n : 0n;
  let minWindow = settledManual === "windowline" ? 1n : 0n;
  let maxUnder = arrivals.understep;
  let maxWindow = arrivals.windowline;
  if (chart !== null) {
    // Leave at least the first tutorial delivery on each bank before the Chart.
    maxUnder -= 1n;
    maxWindow -= 1n;
    if (proof.understep) minUnder += 1n;
    if (proof.windowline) minWindow += 1n;
  } else {
    if (stencils > 0n) {
      const spent = maxUnder + windowYield * maxWindow - marks;
      const fiveMarkPresses = spent - 4n * stencils;
      maxUnder -= fiveMarkPresses === 0n ? 2n : fiveMarkPresses;
      maxWindow -= fiveMarkPresses + 1n;
    }
    // Only a Windowline arrival can reach five before the Chart.
    if (marks === 5n && minWindow === 0n) minWindow = 1n;
  }
  if (
    maxUnder < minUnder ||
    maxWindow < minWindow ||
    marks < minUnder + windowYield * minWindow
  ) {
    return null;
  }
  // Fill the Marks left after Understep with a whole number of Windowline
  // arrivals. Its feasible range must intersect the available bank totals.
  const neededWindow =
    marks > maxUnder ? (marks - maxUnder + windowYield - 1n) / windowYield : 0n;
  const minWorkingWindow = minWindow > neededWindow ? minWindow : neededWindow;
  const fundedWindow = (marks - minUnder) / windowYield;
  const maxWorkingWindow = maxWindow < fundedWindow ? maxWindow : fundedWindow;
  if (minWorkingWindow > maxWorkingWindow) return null;
  return {
    understep: marks - windowYield * minWorkingWindow,
    windowline: maxWorkingWindow,
  };
}

function settledSendEchoFloor(
  state: State,
  destination: Destination,
  working: Record<Destination, bigint>,
): bigint {
  const { dispatch, carrier, proof, tick } = state;
  let floor = fittedRate * routes[destination].travelTicks;
  if (dispatch === "off") return floor;

  // Reserve the manual arrival. Each bank's maximum is an upper bound,
  // not proof of which deliveries actually followed the manual send.
  const residualUnder =
    working.understep - (destination === "understep" ? 1n : 0n);
  const residualWindow =
    working.windowline - (destination === "windowline" ? 1n : 0n);
  const under = routes.understep;
  const window = routes.windowline;
  const settledWindow =
    dispatch === "repeatWindowline" ||
    (dispatch === "favorWindowline" && proof.windowline)
      ? residualWindow
      : 0n;
  if (dispatch === "repeatUnderstep" || proof.understep) {
    let count = residualUnder;
    if (dispatch === "favorWindowline") {
      // Each settled fallback needs a preferred launch to clear it, unless
      // its reservation is still held. A live fallback occupies that extra.
      const extra =
        carrier?.destination === "windowline" ||
        (state.fallbackUsed && carrier === null)
          ? 1n
          : 0n;
      const maxFallbacks = settledWindow + extra;
      if (count > maxFallbacks) count = maxFallbacks;
    }
    floor -= count * (under.echoCost - fittedRate * under.travelTicks);
  }
  floor -= settledWindow * (window.echoCost - fittedRate * window.travelTicks);
  if (carrier !== null) {
    const route = routes[carrier.destination];
    const elapsed = tick + route.travelTicks - carrier.arrivalTick;
    floor -= route.echoCost - fittedRate * elapsed;
  }
  return floor;
}

// A receipt is replaced by every accepted human command or cleared by import.
// While it remains latest, only credit, arrivals and automation may follow it.
export function validateLatestCommand(state: State, command: Command): void {
  const {
    carrier,
    chart,
    dispatch,
    fallbackUsed,
    marks,
    reedFitted,
    stencils,
  } = state;
  const preChart = chart === null;
  const quietPass = marks === 0n && carrier === null && dispatch === "off";
  const dispatchUnlocked = reedFitted && (!preChart || stencils > 0n);
  if (state.listening) {
    switch (command.type) {
      case "listen":
        if (preChart && stencils === 0n && !reedFitted && quietPass) return;
        break;
      case "fitReed":
        if (preChart && reedFitted && quietPass) return;
        break;
      case "pressStencil":
        if (preChart && stencils > 0n && !reedFitted && quietPass) return;
        break;
      case "soundSpan":
        if (!preChart && reedFitted && quietPass) return;
        break;
      case "setDispatch":
        // Even Off had to change an unlocked rule. Changing the rule resets
        // fallback, so a new fallback cannot have been followed by a manual call.
        if (
          dispatchUnlocked &&
          dispatch === command.mode &&
          !(fallbackUsed && carrier?.source === "manual")
        ) {
          return;
        }
        break;
      case "send": {
        const { destination } = command;
        if (!reedFitted) break;
        if (carrier?.source === "manual") {
          if (carrier.destination === destination) return;
          break;
        }
        const working = workingArrivals(state, destination);
        if (
          state.arrivals[destination] === 0n ||
          working === null ||
          (preChart &&
            marks === 5n &&
            destination !== "windowline" &&
            dispatch !== "repeatWindowline")
        ) {
          break;
        }
        if (preChart && stencils === 0n) {
          // Before Repeat is unlocked the sequence is Understep, Windowline,
          // then either bank. The final arrival identifies the latest send.
          const lastBank =
            marks === 1n || marks === 4n ? "understep" : "windowline";
          if (destination !== lastBank) break;
        }
        if (
          (carrier === null || matchesAutomationPolicy(state, carrier)) &&
          state.echoes >= settledSendEchoFloor(state, destination, working)
        ) {
          return;
        }
        break;
      }
    }
  }
  throw new DtoError("Command receipt conflicts with saved progress");
}

// V1 validates causal gates, bounded working state, and conservative cumulative
// bounds. It does not reconstruct an unrecorded command/delivery history.
export function validateSaveState(state: State): void {
  const {
    tick,
    echoes,
    marks,
    stencils,
    listening,
    reedFitted,
    carrier,
    dispatch,
    fallbackUsed,
    chart,
    arrivals,
    proof,
  } = state;
  const under = arrivals.understep;
  const window = arrivals.windowline;
  const fail = (reason: string): never => {
    throw new DtoError(`Unreachable saved state: ${reason}`);
  };
  if (!listening) {
    if (
      echoes !== 0n ||
      marks !== 0n ||
      stencils !== 0n ||
      reedFitted ||
      carrier !== null ||
      dispatch !== "off" ||
      fallbackUsed ||
      chart !== null ||
      under !== 0n ||
      window !== 0n ||
      proof.understep ||
      proof.windowline
    ) {
      fail("a silent receiver cannot have working material or discoveries");
    }
    return;
  }
  if (tick === 0n || echoes % slowRate !== 0n)
    fail("receiver tick or Echo subunits");
  if (under > 0n && tick < firstUnderstep) fail("Understep heard too early");
  if (window > 0n && (under === 0n || tick < firstWindowline))
    fail("Windowline heard out of order");
  if (window === 0n && under > 1n)
    fail("the second tutorial delivery must be Windowline");
  if (!reedFitted && (marks > 0n || carrier !== null || dispatch !== "off"))
    fail("working delivery requires a Reed");
  if (reedFitted && tick < firstFit) fail("Reed fitted too early");
  const favor = dispatch === "favorUnderstep" || dispatch === "favorWindowline";
  const repeat =
    dispatch === "repeatUnderstep" || dispatch === "repeatWindowline";
  if (fallbackUsed && dispatch !== "favorWindowline")
    fail("only Windowline can need an affordable fallback");
  if (
    fallbackUsed &&
    (carrier?.source === "dispatcher"
      ? carrier.destination !== "understep"
      : !proof.understep)
  ) {
    fail("fallback reservation has no paid or settled Understep call");
  }
  const totalMarks =
    under * routes.understep.marks + window * routes.windowline.marks;
  if (marks > totalMarks) fail("Marks exceed delivery yield");
  const spentMarks = totalMarks - marks;
  if (chart === null) {
    if (favor || proof.understep || proof.windowline)
      fail("Dispatcher requires the Chart");
    if (repeat && stencils === 0n) fail("Repeat requires a stored Stencil");
    if (marks > 5n || (marks >= 4n && carrier !== null))
      fail("launch at the Stencil gate");
    if (spentMarks < 4n * stencils || spentMarks > 5n * stencils)
      fail("exchange count and delivered Marks disagree");
    if (stencils > 0n && window === 0n)
      fail("the first Stencil requires both banks");
    if (stencils === 0n && under + window > 3n)
      fail("too many arrivals in the first tutorial pass");
    if (!reedFitted && stencils === 0n) {
      if (
        under !== 0n ||
        echoes < initialEchoes ||
        echoes > initialEchoes + (tick - 1n) * slowRate
      ) {
        fail("unfitted first pass accrual");
      }
      return;
    }
  } else {
    if (
      !reedFitted ||
      stencils !== 0n ||
      repeat ||
      window === 0n ||
      spentMarks < 8n
    )
      fail("invalid Chart exchange history");
    if (echoes % fittedRate !== 0n) fail("post-Chart Echo subunits");
  }
  if (workingArrivals(state) === null) {
    fail("working Marks cannot be assigned to the recorded banks");
  }

  const exchanges = chart !== null ? 2n : stencils;
  const earliestExchange = firstStencil + (exchanges - 1n) * laterStencilDelay;
  if (exchanges > 0n && tick < earliestExchange)
    fail("exchange achieved too early");
  const pendingCost =
    carrier === null ? 0n : routes[carrier.destination].echoCost;
  if (
    chart !== null &&
    echoes + pendingCost > (tick - earliestExchange) * fittedRate
  ) {
    fail("post-Chart Echoes exceed accrual since the exchange");
  }
  if (
    chart !== null &&
    ((proof.understep && tick < earliestExchange + 96n) ||
      (proof.windowline && tick < earliestExchange + 208n))
  )
    fail("Dispatcher proof arrived before a call could be paid and delivered");
  if (
    chart === null &&
    exchanges > 0n &&
    reedFitted &&
    tick < earliestExchange + 96n
  )
    fail("Reed refitted too early");

  let paidEchoes =
    under * routes.understep.echoCost + window * routes.windowline.echoCost;
  let occupiedTicks =
    under * routes.understep.travelTicks +
    window * routes.windowline.travelTicks;
  if (carrier !== null) {
    const { destination, arrivalTick, source } = carrier;
    const route = routes[destination];
    const remaining = arrivalTick - tick;
    if (remaining <= 0n || remaining > route.travelTicks)
      fail("carrier due tick outside transit");
    const launched = arrivalTick - route.travelTicks;
    const elapsed = tick - launched;
    // While the paid call occupies the carrier there can be no Echo spend,
    // exchange, or loss of the fitted rate, even if dispatch policy changes.
    const accrued = fittedRate * elapsed;
    if (echoes < accrued) fail("paid call accrual is missing");
    if (
      fallbackUsed &&
      source === "dispatcher" &&
      destination === "understep" &&
      echoes - accrued >= routes.windowline.echoCost - route.echoCost
    ) {
      // A retained reservation on the live fallback identifies its policy.
      // At equality the preferred Windowline was affordable before payment.
      fail("fallback paid when the preferred Windowline was affordable");
    }
    // Humans run before automation. A policy can differ from a paid call's
    // launch policy only on a later boundary, not the boundary that paid it.
    if (
      elapsed === 0n &&
      source !== "manual" &&
      !matchesAutomationPolicy(state, carrier)
    ) {
      fail("new automatic call does not match the current policy");
    }
    if (
      launched <
      (destination === "understep"
        ? firstUnderstep - routes.understep.travelTicks
        : firstWindowline - routes.windowline.travelTicks)
    ) {
      fail("call launched before its route was affordable");
    }
    if (chart === null) {
      if (source === "dispatcher" || (source === "repeat" && stencils === 0n))
        fail("carrier source unavailable in this span");
      if (
        (under === 0n && destination !== "understep") ||
        (under > 0n && window === 0n && destination !== "windowline")
      ) {
        fail("paid call skips the tutorial route");
      }
    } else if (
      source === "repeat" ||
      launched < earliestExchange + route.echoCost / fittedRate
    ) {
      fail("paid call cannot have crossed the Chart exchange");
    }
    paidEchoes += pendingCost;
    occupiedTicks += elapsed;
  }
  if (occupiedTicks > tick - firstFit)
    fail("single carrier transit budget exceeded");

  // Bound lifetime accrual before any lower-layer balances were discarded.
  // Each pre-Chart refit needs 96 ticks at the slower rate after a press.
  const refits = chart !== null ? 1n : reedFitted ? stencils : stencils - 1n;
  const slowTicks = 64n + 96n * refits;
  const maxEchoes =
    initialEchoes +
    (tick - 1n) * fittedRate -
    slowTicks * (fittedRate - slowRate);
  if (echoes + paidEchoes + reedCost * (1n + refits) > maxEchoes)
    fail("lifetime Echo budget exceeded");
  if (!reedFitted && echoes > (tick - earliestExchange) * slowRate)
    fail("unfitted pass accrual");

  if (
    carrier === null &&
    dispatch !== "off" &&
    (chart !== null || marks < 4n)
  ) {
    if (
      echoes >= routes[dispatchBank[dispatch]].echoCost ||
      (dispatch === "favorWindowline" &&
        !fallbackUsed &&
        echoes >= routes.understep.echoCost)
    ) {
      fail("affordable automation should already be in transit");
    }
  }
}
