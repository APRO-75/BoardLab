import { describe, expect, it } from "vitest";
import { boundsForElement, contentBounds, fitView, translateElement } from "./board";

describe("board geometry", () => {
  const rectangle = {
    id: "shape-1",
    kind: "shape" as const,
    authorId: "local",
    shape: "rectangle" as const,
    start: { x: 10, y: 20 },
    end: { x: 110, y: 70 },
    color: "#000000",
    size: 4,
  };

  it("calculates shape bounds regardless of drawing direction", () => {
    expect(boundsForElement(rectangle)).toEqual({ left: 8, top: 18, right: 112, bottom: 72 });
  });

  it("moves every point of a selected element", () => {
    expect(translateElement(rectangle, { x: -5, y: 10 })).toMatchObject({
      start: { x: 5, y: 30 },
      end: { x: 105, y: 80 },
    });
  });

  it("fits board content into a viewport", () => {
    const bounds = contentBounds([rectangle]);
    const view = fitView(bounds, { width: 1000, height: 700 });

    expect(view.zoom).toBeGreaterThan(0);
    expect(view.zoom).toBeLessThanOrEqual(2);
  });
});
