export type Point = {
  x: number;
  y: number;
};

export type Tool =
  | "select"
  | "box-select"
  | "pan"
  | "text"
  | "pencil"
  | "marker"
  | "highlighter"
  | "brush"
  | "bucket"
  | "eraser"
  | "line"
  | "arrow"
  | "rectangle"
  | "circle"
  | "triangle";

export type StrokeElement = {
  id: string;
  kind: "stroke";
  authorId: string;
  points: Point[];
  color: string;
  size: number;
  opacity: number;
};

export type ShapeKind = "line" | "arrow" | "rectangle" | "circle" | "triangle";

export type ShapeElement = {
  id: string;
  kind: "shape";
  authorId: string;
  shape: ShapeKind;
  start: Point;
  end: Point;
  color: string;
  size: number;
};

export type TextElement = {
  id: string;
  kind: "text";
  authorId: string;
  position: Point;
  text: string;
  color: string;
  size: number;
};

export type BoardElement = StrokeElement | ShapeElement | TextElement;

export type Bounds = {
  left: number;
  top: number;
  right: number;
  bottom: number;
};

export const makeId = () => crypto.randomUUID();

export const clamp = (value: number, lower: number, upper: number) =>
  Math.min(upper, Math.max(lower, value));

export const boundsForElement = (element: BoardElement): Bounds => {
  if (element.kind === "stroke") {
    const xs = element.points.map((point) => point.x);
    const ys = element.points.map((point) => point.y);
    const padding = element.size / 2;
    return {
      left: Math.min(...xs) - padding,
      top: Math.min(...ys) - padding,
      right: Math.max(...xs) + padding,
      bottom: Math.max(...ys) + padding,
    };
  }

  if (element.kind === "shape") {
    const padding = element.size / 2;
    return {
      left: Math.min(element.start.x, element.end.x) - padding,
      top: Math.min(element.start.y, element.end.y) - padding,
      right: Math.max(element.start.x, element.end.x) + padding,
      bottom: Math.max(element.start.y, element.end.y) + padding,
    };
  }

  const estimatedWidth = Math.max(element.size, element.text.length * element.size * 0.56);
  return {
    left: element.position.x,
    top: element.position.y - element.size,
    right: element.position.x + estimatedWidth,
    bottom: element.position.y + element.size * 0.25,
  };
};

export const contentBounds = (elements: BoardElement[]): Bounds | null => {
  if (elements.length === 0) {
    return null;
  }

  return elements.map(boundsForElement).reduce(
    (combined, bounds) => ({
      left: Math.min(combined.left, bounds.left),
      top: Math.min(combined.top, bounds.top),
      right: Math.max(combined.right, bounds.right),
      bottom: Math.max(combined.bottom, bounds.bottom),
    }),
  );
};

export const containsPoint = (bounds: Bounds, point: Point, padding = 8) =>
  point.x >= bounds.left - padding &&
  point.x <= bounds.right + padding &&
  point.y >= bounds.top - padding &&
  point.y <= bounds.bottom + padding;

export const findTopmostAtPoint = (elements: BoardElement[], point: Point) =>
  [...elements].reverse().find((element) => containsPoint(boundsForElement(element), point));

export const translateElement = (element: BoardElement, delta: Point): BoardElement => {
  if (element.kind === "stroke") {
    return {
      ...element,
      points: element.points.map((point) => ({ x: point.x + delta.x, y: point.y + delta.y })),
    };
  }

  if (element.kind === "shape") {
    return {
      ...element,
      start: { x: element.start.x + delta.x, y: element.start.y + delta.y },
      end: { x: element.end.x + delta.x, y: element.end.y + delta.y },
    };
  }

  return {
    ...element,
    position: { x: element.position.x + delta.x, y: element.position.y + delta.y },
  };
};

export const replaceElement = (
  elements: BoardElement[],
  replacement: BoardElement,
) => elements.map((element) => (element.id === replacement.id ? replacement : element));

export const fitView = (
  bounds: Bounds | null,
  viewport: { width: number; height: number },
) => {
  if (!bounds) {
    return { x: viewport.width / 2, y: viewport.height / 2, zoom: 1 };
  }

  const padding = 96;
  const contentWidth = Math.max(1, bounds.right - bounds.left);
  const contentHeight = Math.max(1, bounds.bottom - bounds.top);
  const zoom = clamp(
    Math.min((viewport.width - padding) / contentWidth, (viewport.height - padding) / contentHeight),
    0.25,
    2,
  );

  return {
    x: viewport.width / 2 - ((bounds.left + bounds.right) / 2) * zoom,
    y: viewport.height / 2 - ((bounds.top + bounds.bottom) / 2) * zoom,
    zoom,
  };
};

export const isBoundsIntersecting = (a: Bounds, b: Bounds) =>
  a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;

export const findElementsInBox = (
  elements: BoardElement[],
  box: Bounds,
  authorId?: string
): BoardElement[] => {
  const normBox: Bounds = {
    left: Math.min(box.left, box.right),
    top: Math.min(box.top, box.bottom),
    right: Math.max(box.left, box.right),
    bottom: Math.max(box.top, box.bottom),
  };
  return elements.filter((el) => {
    if (authorId && el.authorId !== authorId) return false;
    const b = boundsForElement(el);
    return isBoundsIntersecting(b, normBox);
  });
};
