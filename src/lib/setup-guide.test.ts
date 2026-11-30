import { describe, expect, it } from "vitest";
import {
  SETUP_GUIDE_STATE_INITIAL,
  nextSetupStep,
  parseSetupGuideState,
  type SetupDone,
  type SetupGuideState,
  type SetupGuideStep,
  setupMissingItems,
} from "./setup-guide";

function step(id: string, required: boolean, done: SetupDone): SetupGuideStep {
  return {
    id,
    title: id,
    required,
    href: `/${id}`,
    findPath: ["menu", `nav:${id}`],
    section: `section:${id}`,
    coach: { find: `${id} is in your menu.`, tip: "Why.", todo: ["Do it."] },
    done,
  };
}

const state = (over: Partial<SetupGuideState> = {}): SetupGuideState => ({ ...SETUP_GUIDE_STATE_INITIAL, later: [], ...over });

describe("SETUP_GUIDE_STATE_INITIAL", () => {
  it("is version 1, not started, no step, open, nothing put off", () => {
    expect(SETUP_GUIDE_STATE_INITIAL).toEqual({ version: 1, started: false, currentStepId: null, minimized: false, later: [] });
  });

  it("is frozen, so a consumer cannot change everyone's starting state", () => {
    expect(Object.isFrozen(SETUP_GUIDE_STATE_INITIAL)).toBe(true);
    expect(Object.isFrozen(SETUP_GUIDE_STATE_INITIAL.later)).toBe(true);
  });
});

describe("parseSetupGuideState", () => {
  it("keeps a good saved state", () => {
    const saved = { version: 1, started: true, currentStepId: "lenders", minimized: true, later: ["widget"] };
    expect(parseSetupGuideState(saved)).toEqual(saved);
  });

  it.each([
    ["null", null],
    ["undefined", undefined],
    ["a number", 42],
    ["NaN", Number.NaN],
    ["a string", "started"],
    ["an empty string", ""],
    ["a boolean", true],
    ["an array", [1, 2]],
    ["an empty object", {}],
    ["version 2", { version: 2, started: true, currentStepId: "x", minimized: false, later: [] }],
    ["version as a string", { version: "1", started: true }],
  ])("bad input (%s) → the initial state", (_label, input) => {
    expect(parseSetupGuideState(input)).toEqual({ version: 1, started: false, currentStepId: null, minimized: false, later: [] });
  });

  it("never returns the frozen constant itself (callers may change what they get)", () => {
    const parsed = parseSetupGuideState(null);
    expect(parsed).not.toBe(SETUP_GUIDE_STATE_INITIAL);
    expect(Object.isFrozen(parsed.later)).toBe(false);
  });

  it("a wrong-typed field falls back to its initial value and the rest is kept", () => {
    expect(
      parseSetupGuideState({ version: 1, started: "yes", currentStepId: 7, minimized: 1, later: "widget" }),
    ).toEqual({ version: 1, started: false, currentStepId: null, minimized: false, later: [] });
    expect(parseSetupGuideState({ version: 1, started: true, currentStepId: "  ", minimized: false, later: [] }).currentStepId).toBeNull();
    expect(parseSetupGuideState({ version: 1, started: true, currentStepId: "pay", minimized: "no", later: [] })).toEqual({
      version: 1,
      started: true,
      currentStepId: "pay",
      minimized: false,
      later: [],
    });
  });

  it("later keeps only non-empty string ids, once each, at most 200", () => {
    const junk = ["a", "", "  ", 3, null, {}, "a", "b", "x".repeat(201)];
    expect(parseSetupGuideState({ version: 1, later: junk }).later).toEqual(["a", "b"]);
    const many = Array.from({ length: 500 }, (_, i) => `s${i}`);
    expect(parseSetupGuideState({ version: 1, later: many }).later).toHaveLength(200);
  });

  it("never throws, even on an object whose fields throw when read", () => {
    const hostile = new Proxy(
      {},
      {
        get() {
          throw new Error("boom");
        },
      },
    );
    expect(() => parseSetupGuideState(hostile)).not.toThrow();
    expect(parseSetupGuideState(hostile)).toEqual({ version: 1, started: false, currentStepId: null, minimized: false, later: [] });
  });
});

describe("nextSetupStep", () => {
  const steps = [step("license", true, true), step("lenders", true, false), step("widget", false, false), step("signature", false, false)];

  it("from the start: the first step not done", () => {
    expect(nextSetupStep(steps, state())).toBe("lenders");
  });

  it("after the current step: the next one not done and not put off", () => {
    expect(nextSetupStep(steps, state({ currentStepId: "lenders" }))).toBe("widget");
    expect(nextSetupStep(steps, state({ currentStepId: "lenders", later: ["widget"] }))).toBe("signature");
  });

  it("wraps round to steps before the current one", () => {
    expect(nextSetupStep(steps, state({ currentStepId: "signature" }))).toBe("lenders");
  });

  it("when only put-off steps are left, it comes back to a required step that isn't done", () => {
    const s = [step("license", true, false), step("widget", false, false)];
    // A required id in `later` is bad data; it still comes back.
    expect(nextSetupStep(s, state({ currentStepId: "widget", later: ["license", "widget"] }))).toBe("license");
  });

  it("null when every required step is done and the rest are done or put off", () => {
    const s = [step("license", true, true), step("widget", false, false), step("signature", false, true)];
    expect(nextSetupStep(s, state({ currentStepId: "license", later: ["widget"] }))).toBeNull();
  });

  it("a step the app couldn't check is never treated as done", () => {
    const s = [step("license", true, "unknown"), step("widget", false, true)];
    expect(nextSetupStep(s, state({ currentStepId: "widget" }))).toBe("license");
    expect(nextSetupStep(s, state({ currentStepId: "widget", later: ["license"] }))).toBe("license");
  });

  it("a current id that is not in the list starts from the first step", () => {
    expect(nextSetupStep(steps, state({ currentStepId: "gone" }))).toBe("lenders");
  });

  it("bad step lists and bad state never throw", () => {
    expect(nextSetupStep([], state())).toBeNull();
    expect(nextSetupStep(null as unknown as SetupGuideStep[], state())).toBeNull();
    expect(nextSetupStep([null, { id: "" }, step("pay", true, false)] as unknown as SetupGuideStep[], state())).toBe("pay");
    expect(nextSetupStep(steps, "garbage" as unknown as SetupGuideState)).toBe("lenders");
  });
});

describe("K-1716 setupMissingItems", () => {
  it("strings and items, in order; blanks and malformed entries dropped; a blank field means none", () => {
    expect(
      setupMissingItems({
        missing: ["  your logo ", "", { label: "your personal NMLS number", field: "field:nmls" }, { label: " " }, { label: "x", field: " " }, null, 3] as never,
      }),
    ).toEqual([{ label: "your logo" }, { label: "your personal NMLS number", field: "field:nmls" }, { label: "x" }]);
    expect(setupMissingItems({})).toEqual([]);
    expect(setupMissingItems({ missing: "your logo" as never })).toEqual([]);
  });
});
