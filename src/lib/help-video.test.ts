import { describe, expect, it } from "vitest";
import * as root from "../index";
import {
  HELP_VIDEO_ANCHOR_ID,
  VIDEO_SLOT_DEFAULT_COPY,
  formatHelpVideoTime,
  helpSpokenDuration,
  helpVideoChapterAnchorId,
  readHelpVideoChapters,
  readHelpVideoDuration,
} from "./help-article";

/*
 * v2.69.0 (HELP PAGES R-111 points 3 and 4): the pure readers behind VideoSlot's running time and chapters. Root entry
 * (server-safe), so a page can read them too.
 */

describe("formatHelpVideoTime: whole seconds as a clock", () => {
  it.each([
    [0, "0:00"],
    [42, "0:42"],
    [161, "2:41"],
    [600, "10:00"],
    [3599, "59:59"],
    [3600, "1:00:00"],
    [3725, "1:02:05"],
  ])("%s → %s", (s, text) => {
    expect(formatHelpVideoTime(s)).toBe(text);
  });
  it.each([[-1], [1.5], [Number.NaN], [Number.POSITIVE_INFINITY], ["161"], [null], [undefined], [Number.MAX_SAFE_INTEGER + 2]])("%s → null", (s) => {
    expect(formatHelpVideoTime(s)).toBeNull();
  });
});

describe("readHelpVideoDuration: ok, absent and invalid are three values", () => {
  it("a whole number above 0 → ok, with its clock", () => {
    expect(readHelpVideoDuration(161)).toEqual({ status: "ok", seconds: 161, text: "2:41" });
    expect(readHelpVideoDuration(3725)).toEqual({ status: "ok", seconds: 3725, text: "1:02:05" });
  });
  it("no field (a bundle from before R-111) → absent", () => {
    expect(readHelpVideoDuration(undefined)).toEqual({ status: "absent" });
  });
  it.each([[0], [-5], [Number.NaN], [1.5], ["161"], [null], [{}]])("%s → invalid, never a time of 0:00", (v) => {
    const r = readHelpVideoDuration(v);
    expect(r.status).toBe("invalid");
    expect(JSON.stringify(r)).not.toContain("0:00");
  });
});

describe("readHelpVideoChapters: ok, empty, absent and invalid are four values", () => {
  const three = [
    { id: "open-signature", title: "Open Signature", startSeconds: 0 },
    { id: "copy-and-send-the-code", title: "Copy and send the code", startSeconds: 42 },
    { id: "check-it-works", title: "Check it works", startSeconds: 118 },
  ];
  it("three chapters that keep the contract → ok, in order", () => {
    expect(readHelpVideoChapters(three, 161)).toEqual({ status: "ok", chapters: three });
  });
  it("no field → absent (an older bundle); an empty list → empty (no chapters); neither is invalid", () => {
    expect(readHelpVideoChapters(undefined, 161)).toEqual({ status: "absent" });
    expect(readHelpVideoChapters([], 161)).toEqual({ status: "empty" });
  });
  it.each<[string, unknown]>([
    ["not a list", { id: "a" }],
    ["unordered", [three[0], three[2], three[1]]],
    ["equal starts", [three[0], { ...three[1], startSeconds: 0 }]],
    ["a duplicate id", [three[0], { ...three[1], id: "open-signature" }]],
    ["a start past the end", [three[0], { ...three[1], startSeconds: 200 }]],
    ["a start at the end", [three[0], { ...three[1], startSeconds: 161 }]],
    ["a first start other than 0", [{ ...three[0], startSeconds: 5 }, three[1]]],
    ["a start that is not whole", [three[0], { ...three[1], startSeconds: 42.5 }]],
    ["a start given as text", [three[0], { ...three[1], startSeconds: "42" }]],
    ["a negative start", [{ ...three[0], startSeconds: -1 }]],
    ["an id with capitals", [{ ...three[0], id: "Open-Signature" }]],
    ["an id with a space", [{ ...three[0], id: "open signature" }]],
    ["no title", [{ ...three[0], title: "  " }]],
    ["a title that is not text", [{ ...three[0], title: 7 }]],
    ["a chapter that is not an object", [three[0], null]],
  ])("%s → invalid (the whole list is dropped)", (_name, value) => {
    expect(readHelpVideoChapters(value, 161).status).toBe("invalid");
  });
  it("with no usable running time, the end cannot be checked; the other rules still hold", () => {
    expect(readHelpVideoChapters([three[0], { ...three[1], startSeconds: 900 }], null).status).toBe("ok");
    expect(readHelpVideoChapters([three[0], three[2], three[1]], null).status).toBe("invalid");
  });
});

describe("anchors and words", () => {
  it("the video is #video; a chapter is #video-<chapter id>", () => {
    expect(HELP_VIDEO_ANCHOR_ID).toBe("video");
    expect(helpVideoChapterAnchorId("copy-and-send-the-code")).toBe("video-copy-and-send-the-code");
  });
  it("the running time read aloud", () => {
    expect(helpSpokenDuration(161)).toBe("2 minutes 41 seconds");
    expect(helpSpokenDuration(60)).toBe("1 minute");
    expect(helpSpokenDuration(3601)).toBe("1 hour 1 second");
    expect(VIDEO_SLOT_DEFAULT_COPY.runningTimeLabel(161)).toBe("Running time: 2 minutes 41 seconds");
    expect(VIDEO_SLOT_DEFAULT_COPY.chapterLabel("Copy and send the code", "0:42")).toBe("Go to Copy and send the code, at 0:42 in the video");
  });
  it("every new reader is in the root entry (server-safe)", () => {
    for (const name of ["HELP_VIDEO_ANCHOR_ID", "helpVideoChapterAnchorId", "formatHelpVideoTime", "helpSpokenDuration", "readHelpVideoDuration", "readHelpVideoChapters"]) {
      expect(root, name).toHaveProperty(name);
    }
  });
});
