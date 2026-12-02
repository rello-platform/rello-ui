import { describe, expect, it } from "vitest";
import { parseSetupGuideState, SETUP_GUIDE_STATE_INITIAL } from "./setup-guide";

/** S-32 (prompts 2701 + 2703): an early close is kept in the guide's saved state as `closedEarly: true`. */

const BASE = { version: 1, started: true, currentStepId: "lenders", minimized: false, later: ["widget"] } as const;

describe("parseSetupGuideState — closedEarly", () => {
  it("keeps closedEarly when it is exactly true", () => {
    expect(parseSetupGuideState({ ...BASE, closedEarly: true })).toEqual({ ...BASE, later: ["widget"], closedEarly: true });
  });

  it("drops any other value (false, 'true', 1, null, an object): the key is absent, not false", () => {
    for (const v of [false, "true", 1, null, {}, undefined]) {
      const out = parseSetupGuideState({ ...BASE, closedEarly: v });
      expect("closedEarly" in out).toBe(false);
      expect(out).toEqual({ ...BASE, later: ["widget"] });
    }
  });

  it("a state saved before the field existed parses exactly as before (no closedEarly key)", () => {
    const out = parseSetupGuideState({ ...BASE });
    expect(out).toEqual({ version: 1, started: true, currentStepId: "lenders", minimized: false, later: ["widget"] });
    expect(Object.keys(out)).toEqual(["version", "started", "currentStepId", "minimized", "later"]);
  });

  it("the initial state has no closedEarly", () => {
    expect("closedEarly" in SETUP_GUIDE_STATE_INITIAL).toBe(false);
    expect("closedEarly" in parseSetupGuideState(undefined)).toBe(false);
  });
});
