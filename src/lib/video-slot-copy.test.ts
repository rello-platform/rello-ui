import { describe, expect, it } from "vitest";
import { VIDEO_SLOT_DEFAULT_COPY, resolveHelpCopy, type VideoSlotCopy } from "./help-article";

/*
 * The words of the video slot as v3.0.1 had them, whole (HELP PAGES 576, HA-2314). An app that keeps a whole copy object of
 * that shape still compiles and still works: what came later is optional and has its default. tsc reads this file (the
 * *.test.tsx files it does not), so a new required word is a type error here.
 */
interface VideoSlotCopy301 {
  comingSoonTitle: string;
  comingSoonBody: string;
  videoLabel: (title: string) => string;
  captionsLabel: string;
  transcript: string;
  readyTitle: string;
  runningTimeLabel: (seconds: number) => string;
  chapters: string;
  chapterLabel: (title: string, start: string) => string;
}
const OLD: VideoSlotCopy301 = {
  comingSoonTitle: "Pronto",
  comingSoonBody: "Pronto.",
  videoLabel: (title) => `Vídeo: ${title}`,
  captionsLabel: "Subtítulos",
  transcript: "Leer",
  readyTitle: "Recorrido",
  runningTimeLabel: (seconds) => `${seconds} s`,
  chapters: "Capítulos",
  chapterLabel: (title, start) => `${title}, ${start}`,
};

describe("a whole copy object of v3.0.1", () => {
  it("is a VideoSlotCopy, keeps its words, and gets the later ones by default", () => {
    const asNow: VideoSlotCopy = OLD;
    const asOld: VideoSlotCopy301 = VIDEO_SLOT_DEFAULT_COPY;
    expect(Object.keys(asOld)).toEqual(expect.arrayContaining(Object.keys(OLD)));
    const copy = resolveHelpCopy(VIDEO_SLOT_DEFAULT_COPY, asNow);
    const later: string[] = [copy.captionsOn, copy.captionsOff, copy.fullScreen, copy.exitFullScreen]; // never undefined
    expect(later).toEqual(["Captions on", "Captions off", "Full screen", "Exit full screen"]);
    expect(copy).toMatchObject(OLD);
  });
});
