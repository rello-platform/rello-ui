import * as React from "react";
import { renderToString } from "react-dom/server";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { VideoSlot } from "./VideoSlot";

/* v2.65.0 (HELP PAGES P-6), VideoSlot: coming-soon card, a captioned video with a transcript, or nothing. */

beforeEach(() => {
  // The page reads the caption file itself (VideoSlot.captions.test.tsx); here no host answers.
  vi.stubGlobal("fetch", () => new Promise(() => undefined));
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
const TITLE = "Put your rates on your website";

describe("VideoSlot", () => {
  it("coming-soon → the M2 card 'Video coming soon' and its sentence, as a note", () => {
    render(<VideoSlot video={{ status: "coming-soon" }} title={TITLE} />);
    const note = screen.getByRole("note");
    expect(note).toHaveTextContent("Video coming soon");
    expect(note).toHaveTextContent("A short walk-through of these steps, with captions and a written transcript.");
  });

  const READY = (
    <VideoSlot
      video={{
        status: "ready",
        src: "https://help.example/v.mp4",
        captions: "https://help.example/v.vtt",
        poster: "https://help.example/v.jpg",
        transcript: [{ t: "p", c: [{ t: "text", v: "First, open your account menu." }] }],
      }}
      title={TITLE}
    />
  );
  const isReady = (container: HTMLElement, trackSrc: string | null) => {
    const video = container.querySelector("video")!;
    expect(video).toHaveAttribute("controls");
    expect(video).toHaveAttribute("preload", "none");
    expect(video).toHaveAttribute("src", "https://help.example/v.mp4");
    expect(video).toHaveAttribute("aria-label", `Video: ${TITLE}`);
    const track = video.querySelector("track")!;
    expect(track).toHaveAttribute("kind", "captions");
    expect(track.getAttribute("src")).toBe(trackSrc);
    expect(track.hasAttribute("default")).toBe(true);
    const details = container.querySelector("details")!;
    expect(details.querySelector("summary")).toHaveTextContent("Read the transcript");
    expect(details).toHaveTextContent("First, open your account menu.");
  };

  it("ready → <video controls preload=none> with captions on by default and a 'Read the transcript' fold", () => {
    isReady(render(READY).container, null); // in the page, after its effects: the caption file is still being read
  });

  it("ready, as the server writes it → the same, with the caption file's own address on the track", () => {
    const container = document.createElement("div");
    container.innerHTML = renderToString(READY);
    isReady(container, "https://help.example/v.vtt");
  });

  it("null → nothing", () => {
    const { container, rerender } = render(<VideoSlot video={{ status: "coming-soon" }} title={TITLE} />);
    expect(screen.getByRole("note")).toBeInTheDocument();
    rerender(<VideoSlot video={null} title={TITLE} />);
    expect(container.innerHTML).toBe("");
  });

  it("a video address we won't load → nothing, and it is logged", () => {
    const err = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { container } = render(
      <VideoSlot video={{ status: "ready", src: "javascript:alert(1)", captions: "https://help.example/v.vtt", transcript: [] }} title={TITLE} />,
    );
    expect(container.querySelector("video")).toBeNull();
    expect(err).toHaveBeenCalled();
  });
});
