import {
  boundsForElement,
  clamp,
  contentBounds,
  findElementsInBox,
  findTopmostAtPoint,
  fitView,
  makeId,
  type BoardElement,
  type Bounds,
  type Point,
  type ShapeElement,
  type StrokeElement,
  type Tool,
  translateElement,
} from "../lib/board";
import { avatarSvgDataUrl } from "../lib/avatars";
import {
  type CSSProperties,
  type PointerEvent,
  type WheelEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

type View = {
  x: number;
  y: number;
  zoom: number;
};

type TextDraft = {
  position: Point;
  value: string;
};

type BoardCanvasProps = {
  backgroundColor: string;
  color: string;
  elements: BoardElement[];
  onAddElement: (element: BoardElement) => void;
  onReplaceElement: (element: BoardElement) => void;
  onRemoveElement: (id: string) => void;
  remoteCursors?: Record<string, { x: number; y: number; nickname: string; avatarIndex: number }>;
  onCursorMove?: (point: Point) => void;
  size: number;
  tool: Tool;
};

const localAuthorId = "local-user";

const isShapeTool = (tool: Tool): tool is ShapeElement["shape"] =>
  ["line", "arrow", "rectangle", "circle", "triangle"].includes(tool);

const screenPoint = (event: PointerEvent<HTMLCanvasElement> | WheelEvent<HTMLCanvasElement>): Point => {
  const bounds = event.currentTarget.getBoundingClientRect();
  return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
};

const toWorldPoint = (point: Point, view: View): Point => ({
  x: (point.x - view.x) / view.zoom,
  y: (point.y - view.y) / view.zoom,
});

const toScreenPoint = (point: Point, view: View): Point => ({
  x: point.x * view.zoom + view.x,
  y: point.y * view.zoom + view.y,
});

const renderArrowHead = (context: CanvasRenderingContext2D, start: Point, end: Point) => {
  const angle = Math.atan2(end.y - start.y, end.x - start.x);
  const length = 12;

  context.beginPath();
  context.moveTo(end.x, end.y);
  context.lineTo(end.x - length * Math.cos(angle - Math.PI / 6), end.y - length * Math.sin(angle - Math.PI / 6));
  context.moveTo(end.x, end.y);
  context.lineTo(end.x - length * Math.cos(angle + Math.PI / 6), end.y - length * Math.sin(angle + Math.PI / 6));
  context.stroke();
};

const drawElement = (context: CanvasRenderingContext2D, element: BoardElement, isSelected: boolean) => {
  context.save();

  if (element.kind === "stroke") {
    context.strokeStyle = element.color;
    context.lineWidth = element.size;
    context.globalAlpha = element.opacity;
    context.lineCap = "round";
    context.lineJoin = "round";

    context.beginPath();
    element.points.forEach((point, index) => {
      if (index === 0) {
        context.moveTo(point.x, point.y);
      } else {
        context.lineTo(point.x, point.y);
      }
    });
    context.stroke();
  }

  if (element.kind === "shape") {
    context.strokeStyle = element.color;
    context.lineWidth = element.size;
    context.lineCap = "round";
    context.lineJoin = "round";

    const width = element.end.x - element.start.x;
    const height = element.end.y - element.start.y;

    if (element.shape === "line") {
      context.beginPath();
      context.moveTo(element.start.x, element.start.y);
      context.lineTo(element.end.x, element.end.y);
      context.stroke();
    }

    if (element.shape === "arrow") {
      context.beginPath();
      context.moveTo(element.start.x, element.start.y);
      context.lineTo(element.end.x, element.end.y);
      context.stroke();
      renderArrowHead(context, element.start, element.end);
    }

    if (element.shape === "rectangle") {
      context.strokeRect(element.start.x, element.start.y, width, height);
    }

    if (element.shape === "circle") {
      context.beginPath();
      context.ellipse(
        element.start.x + width / 2,
        element.start.y + height / 2,
        Math.abs(width / 2),
        Math.abs(height / 2),
        0,
        0,
        Math.PI * 2,
      );
      context.stroke();
    }

    if (element.shape === "triangle") {
      context.beginPath();
      context.moveTo(element.start.x + width / 2, element.start.y);
      context.lineTo(element.end.x, element.end.y);
      context.lineTo(element.start.x, element.end.y);
      context.closePath();
      context.stroke();
    }
  }

  if (element.kind === "text") {
    context.fillStyle = element.color;
    context.font = `${element.size}px monospace`;
    context.textBaseline = "alphabetic";

    element.text.split("\n").forEach((line, index) => {
      context.fillText(line, element.position.x, element.position.y + index * element.size * 1.2);
    });
  }

  if (isSelected) {
    const bounds = boundsForElement(element);
    context.strokeStyle = "#1565c0";
    context.lineWidth = 1.5;
    context.setLineDash([4, 4]);
    context.strokeRect(
      bounds.left,
      bounds.top,
      bounds.right - bounds.left,
      bounds.bottom - bounds.top,
    );
    context.setLineDash([]);
  }

  context.restore();
};

export function BoardCanvas({
  backgroundColor,
  color,
  elements,
  onAddElement,
  onReplaceElement,
  onRemoveElement,
  remoteCursors,
  onCursorMove,
  size,
  tool,
}: BoardCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const [viewport, setViewport] = useState({ width: 1, height: 1 });
  const [view, setView] = useState<View>({ x: 520, y: 360, zoom: 1 });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectionBox, setSelectionBox] = useState<{ start: Point; current: Point } | null>(null);
  const [draftStroke, setDraftStroke] = useState<StrokeElement | null>(null);
  const [draftShape, setDraftShape] = useState<ShapeElement | null>(null);
  const [textDraft, setTextDraft] = useState<TextDraft | null>(null);
  const [drag, setDrag] = useState<
    | { kind: "pan"; start: Point; startView: View }
    | { kind: "move"; start: Point; element: BoardElement }
    | null
  >(null);
  const [previewElement, setPreviewElement] = useState<BoardElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      setViewport({ width: entry.contentRect.width, height: entry.contentRect.height });
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const renderedElements = useMemo(
    () => [...elements, ...(draftStroke ? [draftStroke] : []), ...(draftShape ? [draftShape] : []), ...(previewElement ? [previewElement] : [])],
    [draftShape, draftStroke, elements, previewElement],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || viewport.width < 1 || viewport.height < 1) return;

    const pixelRatio = window.devicePixelRatio || 1;
    canvas.width = Math.max(1, Math.floor(viewport.width * pixelRatio));
    canvas.height = Math.max(1, Math.floor(viewport.height * pixelRatio));
    canvas.style.width = `${viewport.width}px`;
    canvas.style.height = `${viewport.height}px`;

    const context = canvas.getContext("2d");
    if (!context) return;

    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    context.fillStyle = backgroundColor;
    context.fillRect(0, 0, viewport.width, viewport.height);
    context.save();
    context.translate(view.x, view.y);
    context.scale(view.zoom, view.zoom);

    renderedElements.forEach((element) => {
      const isSelected = element.id === selectedId || selectedIds.includes(element.id);
      drawElement(context, element, isSelected);
    });

    // Draw active box-select marquee rectangle
    if (selectionBox) {
      context.save();
      context.strokeStyle = "#2177ce";
      context.fillStyle = "rgba(33, 119, 206, 0.12)";
      context.lineWidth = 1.5;
      context.setLineDash([5, 5]);

      const x = Math.min(selectionBox.start.x, selectionBox.current.x);
      const y = Math.min(selectionBox.start.y, selectionBox.current.y);
      const w = Math.abs(selectionBox.current.x - selectionBox.start.x);
      const h = Math.abs(selectionBox.current.y - selectionBox.start.y);

      context.fillRect(x, y, w, h);
      context.strokeRect(x, y, w, h);
      context.restore();
    }

    if (remoteCursors) {
      Object.entries(remoteCursors).forEach(([_id, cursor]) => {
        context.save();
        // Draw a small name label only; avatar rendered as DOM overlay below
        context.font = "bold 11px Arial, sans-serif";
        context.fillStyle = "rgba(0,0,0,0.65)";
        const label = cursor.nickname;
        const metrics = context.measureText(label);
        const px = cursor.x + 18;
        const py = cursor.y - 4;
        context.fillRect(px - 3, py - 12, metrics.width + 6, 16);
        context.fillStyle = "#ffffff";
        context.fillText(label, px, py);
        context.restore();
      });
    }

    context.restore();
  }, [backgroundColor, remoteCursors, renderedElements, selectedId, selectedIds, selectionBox, view, viewport]);

  const getWorldPoint = (event: PointerEvent<HTMLCanvasElement>) =>
    toWorldPoint(screenPoint(event), view);

  const startPan = (event: PointerEvent<HTMLCanvasElement>) => {
    const point = screenPoint(event);
    event.currentTarget.setPointerCapture(event.pointerId);
    setDrag({ kind: "pan", start: point, startView: view });
  };

  const textDraftRef = useRef(textDraft);
  textDraftRef.current = textDraft;

  const commitText = useCallback(() => {
    const current = textDraftRef.current;
    if (!current) return;

    const text = current.value.trim();
    if (text) {
      onAddElement({
        id: makeId(),
        kind: "text",
        authorId: localAuthorId,
        position: current.position,
        text,
        color,
        size: Math.max(16, size * 3),
      });
    }
    setTextDraft(null);
  }, [color, size, onAddElement]);

  useEffect(() => {
    if (textDraft && textareaRef.current) {
      textareaRef.current.focus();
    }
  }, [textDraft]);

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (event.button !== 0) return;
    const point = getWorldPoint(event);

    if (tool === "pan") {
      startPan(event);
      return;
    }

    if (tool === "text") {
      event.preventDefault();
      if (textDraftRef.current) {
        commitText();
      }
      setTextDraft({ position: point, value: "" });
      setSelectedId(null);
      setSelectedIds([]);
      return;
    }

    if (tool === "bucket") {
      const target = findTopmostAtPoint(elements, point);
      if (target) {
        onReplaceElement({ ...target, color });
      }
      return;
    }

    if (tool === "box-select") {
      event.currentTarget.setPointerCapture(event.pointerId);
      setSelectionBox({ start: point, current: point });
      setSelectedIds([]);
      setSelectedId(null);
      return;
    }

    if (tool === "eraser") {
      const target = findTopmostAtPoint(elements, point);
      if (target) {
        onRemoveElement(target.id);
        if (target.id === selectedId) setSelectedId(null);
        setSelectedIds((prev) => prev.filter((id) => id !== target.id));
      }
      return;
    }

    if (["pencil", "marker", "highlighter", "brush"].includes(tool)) {
      event.currentTarget.setPointerCapture(event.pointerId);
      const strokeSize = tool === "highlighter" ? Math.max(16, size * 2.5) : size;
      const opacity = tool === "highlighter" ? 0.35 : tool === "marker" ? 0.6 : 1;
      setDraftStroke({
        id: makeId(),
        kind: "stroke",
        authorId: localAuthorId,
        points: [point],
        color,
        size: strokeSize,
        opacity,
      });
      setSelectedId(null);
      setSelectedIds([]);
      return;
    }

    if (isShapeTool(tool)) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setDraftShape({
        id: makeId(),
        kind: "shape",
        authorId: localAuthorId,
        shape: tool,
        start: point,
        end: point,
        color,
        size,
      });
      setSelectedId(null);
      setSelectedIds([]);
      return;
    }

    const target = findTopmostAtPoint(elements, point);
    setSelectedId(target?.id ?? null);
    setSelectedIds([]);

    if (target) {
      event.currentTarget.setPointerCapture(event.pointerId);
      setDrag({ kind: "move", start: point, element: target });
    } else {
      startPan(event);
    }
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    const point = getWorldPoint(event);
    onCursorMove?.(point);

    if (selectionBox) {
      setSelectionBox({ start: selectionBox.start, current: point });
      return;
    }

    if (draftStroke) {
      setDraftStroke((current) => current && { ...current, points: [...current.points, point] });
      return;
    }

    if (draftShape) {
      setDraftShape((current) => current && { ...current, end: point });
      return;
    }

    if (!drag) return;

    if (drag.kind === "pan") {
      const screen = screenPoint(event);
      setView({
        ...drag.startView,
        x: drag.startView.x + screen.x - drag.start.x,
        y: drag.startView.y + screen.y - drag.start.y,
      });
      return;
    }

    setPreviewElement(
      translateElement(drag.element, { x: point.x - drag.start.x, y: point.y - drag.start.y }),
    );
  };

  const handlePointerUp = () => {
    if (selectionBox) {
      const box: Bounds = {
        left: selectionBox.start.x,
        top: selectionBox.start.y,
        right: selectionBox.current.x,
        bottom: selectionBox.current.y,
      };
      const matched = findElementsInBox(elements, box, localAuthorId);
      setSelectedIds(matched.map((e) => e.id));
      setSelectionBox(null);
    }

    if (draftStroke) {
      onAddElement(draftStroke);
      setDraftStroke(null);
    }

    if (draftShape) {
      const hasMeaningfulSize =
        Math.abs(draftShape.end.x - draftShape.start.x) > 3 ||
        Math.abs(draftShape.end.y - draftShape.start.y) > 3;

      if (hasMeaningfulSize) {
        onAddElement(draftShape);
      }
      setDraftShape(null);
    }

    if (previewElement) {
      onReplaceElement(previewElement);
      setPreviewElement(null);
    }

    setDrag(null);
  };

  const handleWheel = (event: WheelEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const cursor = screenPoint(event);
    const zoomFactor = event.deltaY < 0 ? 1.1 : 0.9;
    const nextZoom = clamp(view.zoom * zoomFactor, 0.25, 3);

    setView((current) => ({
      x: cursor.x - (cursor.x - current.x) * (nextZoom / current.zoom),
      y: cursor.y - (cursor.y - current.y) * (nextZoom / current.zoom),
      zoom: nextZoom,
    }));
  };

  const selectedElement = useMemo(
    () => elements.find((element) => element.id === selectedId),
    [elements, selectedId],
  );

  const textScreenPosition = useMemo(
    () => textDraft && toScreenPoint(textDraft.position, view),
    [textDraft, view],
  );

  const handleBulkRecolor = () => {
    elements.forEach((el) => {
      if (selectedIds.includes(el.id)) {
        onReplaceElement({ ...el, color });
      }
    });
  };

  const handleBulkDelete = () => {
    selectedIds.forEach((id) => onRemoveElement(id));
    setSelectedIds([]);
  };

  const textStyle = useMemo<CSSProperties>(
    () => ({
      position: "absolute",
      left: `${textScreenPosition?.x ?? 0}px`,
      top: `${textScreenPosition?.y ?? 0}px`,
      minWidth: "120px",
      minHeight: `${Math.max(24, size * 3)}px`,
      fontSize: `${Math.max(14, size * 2.5 * view.zoom)}px`,
      color: "#111827",
      backgroundColor: "rgba(255, 255, 255, 0.95)",
      border: "2px dashed #2177ce",
      borderRadius: "4px",
      padding: "4px 8px",
      outline: "none",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
      zIndex: 100,
    }),
    [size, textScreenPosition, view.zoom],
  );

  return (
    <div ref={containerRef} className="board-stage">
      <canvas
        ref={canvasRef}
        className={`board-canvas board-canvas--${tool}`}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onWheel={handleWheel}
      />

      {/* Remote participant cursor overlays — real avatar images */}
      {remoteCursors && Object.entries(remoteCursors).map(([id, cursor]) => (
        <div
          key={id}
          style={{
            position: "absolute",
            left: cursor.x - 13,
            top: cursor.y - 13,
            pointerEvents: "none",
            zIndex: 150,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 2,
          }}
        >
          <img
            src={avatarSvgDataUrl(cursor.avatarIndex)}
            alt={cursor.nickname}
            width={26}
            height={26}
            style={{
              borderRadius: "50%",
              border: "2.5px solid #fff",
              boxShadow: "0 1px 6px rgba(0,0,0,0.35)",
              display: "block",
            }}
          />
        </div>
      ))}

      {textDraft && (
        <textarea
          ref={textareaRef}
          className="text-editor"
          style={textStyle}
          value={textDraft.value}
          onBlur={commitText}
          onChange={(e) => setTextDraft((prev) => prev && { ...prev, value: e.target.value })}
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault();
              commitText();
            }
          }}
        />
      )}

      {/* Floating Action Bar for Bulk Rectangular Selection */}
      {selectedIds.length > 0 && (
        <div
          style={{
            position: "absolute",
            top: "16px",
            left: "50%",
            transform: "translateX(-50%)",
            backgroundColor: "#ffffff",
            border: "1px solid #719abe",
            borderRadius: "8px",
            padding: "8px 14px",
            display: "flex",
            alignItems: "center",
            gap: "12px",
            boxShadow: "0 4px 16px rgba(0,0,0,0.2)",
            zIndex: 200,
          }}
        >
          <span style={{ fontSize: "12px", fontWeight: "bold", color: "#152f54" }}>
            📦 {selectedIds.length} items selected
          </span>

          <button
            type="button"
            className="btn btn--small"
            onClick={handleBulkRecolor}
            title="Recolor all selected items with active color"
            style={{ display: "flex", alignItems: "center", gap: "4px" }}
          >
            🎨 Recolor
          </button>

          <button
            type="button"
            className="btn btn--small"
            onClick={handleBulkDelete}
            style={{ backgroundColor: "#ff4d4f", color: "#fff", borderColor: "#d9363e" }}
            title="Delete all selected items"
          >
            🗑️ Delete ({selectedIds.length})
          </button>

          <button
            type="button"
            className="btn btn--small"
            onClick={() => setSelectedIds([])}
            title="Clear Selection"
          >
            ✖
          </button>
        </div>
      )}

      <aside className="board-corner-controls">
        {selectedElement && (
          <button
            type="button"
            className="btn btn--small"
            onClick={() => {
              onRemoveElement(selectedElement.id);
              setSelectedId(null);
            }}
          >
            Delete Element
          </button>
        )}
        <div className="zoom-chip">{Math.round(view.zoom * 100)}%</div>
        <div className="zoom-controls">
          <button
            type="button"
            onClick={() => setView((v) => ({ ...v, zoom: clamp(v.zoom * 1.15, 0.25, 3) }))}
          >
            +
          </button>
          <button
            type="button"
            onClick={() => setView((v) => ({ ...v, zoom: clamp(v.zoom * 0.85, 0.25, 3) }))}
          >
            −
          </button>
          <button
            type="button"
            onClick={() => {
              const bounds = contentBounds(elements);
              if (containerRef.current) {
                setView(
                  fitView(bounds, {
                    width: containerRef.current.clientWidth,
                    height: containerRef.current.clientHeight,
                  }),
                );
              }
            }}
          >
            Fit
          </button>
        </div>
      </aside>
    </div>
  );
}
