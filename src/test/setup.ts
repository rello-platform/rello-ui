import "@testing-library/jest-dom/vitest";

// jsdom, like a browser, gives the body a margin of 8px; an app sets it to 0. The room below a phone's page
// (lib/page-room) is added to the body's own margin, so the tests start from an app's body.
if (typeof document !== "undefined") {
  const reset = document.createElement("style");
  reset.textContent = "body{margin:0}";
  document.documentElement.append(reset); // the last one in the document: a test that reads the first <style> finds its own
}
