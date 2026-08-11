import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useIdentity } from "../context/IdentityContext";
import { useRoom } from "../context/RoomContext";
import { BoardCanvas } from "../components/BoardCanvas";
import { ConfirmDialog } from "../components/ConfirmDialog";
import { ToolButton } from "../components/ToolButton";
import { replaceElement, type BoardElement, type Point, type Tool } from "../lib/board";
import type { Participant, WSClientMessage, WSServerMessage } from "../types/room";
import { avatarSvgDataUrl } from "../lib/avatars";

import {
  ArrowIcon,
  BoxSelectIcon,
  BrushIcon,
  BucketIcon,
  CircleIcon,
  EraserIcon,
  HighlighterIcon,
  LineIcon,
  MarkerIcon,
  PanIcon,
  PencilIcon,
  RectangleIcon,
  SelectIcon,
  TextIcon,
  TriangleIcon,
} from "../components/ToolIcons";

const toolGroups: { label: string; tools: Tool[] }[] = [
  { label: "Basics", tools: ["select", "box-select", "pan", "text", "eraser"] },
  { label: "Draw", tools: ["pencil", "marker", "highlighter", "brush", "bucket"] },
  { label: "Shapes", tools: ["line", "arrow", "rectangle", "circle", "triangle"] },
];

const colors = [
  "#2d2d2d", "#868e96", "#fa5252", "#e64980", "#be4bdb", "#7950f2", "#4c6ef5",
  "#228be6", "#15aabf", "#12b886", "#40c057", "#82c91e", "#fab005", "#fd7e14"
];

const toolMeta: Record<Tool, { title: string; desc: string }> = {
  select: { title: "Single Select", desc: "Click any single element to select and move it." },
  "box-select": { title: "Box Selection", desc: "Drag a box to select multiple elements you drew for bulk recoloring or deletion." },
  pan: { title: "Pan Board", desc: "Click and drag to move smoothly across the infinite canvas." },
  text: { title: "Text Tool", desc: "Click anywhere on the board to insert text notes." },
  eraser: { title: "XP Eraser", desc: "Click on drawings or text to erase them from the board." },
  pencil: { title: "Pencil", desc: "Draw fine, crisp 16-bit retro pencil lines." },
  marker: { title: "Marker", desc: "Draw bold felt-tip marker strokes." },
  highlighter: { title: "Highlighter", desc: "Draw translucent neon highlight strokes over notes." },
  brush: { title: "Paint Brush", desc: "Smooth artistic painting brush." },
  bucket: { title: "Paint Bucket", desc: "Click any drawing or shape to fill/recolor it instantly with active color." },
  line: { title: "Line Tool", desc: "Click and drag to draw straight lines." },
  arrow: { title: "Arrow Tool", desc: "Click and drag to draw directional arrows." },
  rectangle: { title: "Rectangle Tool", desc: "Click and drag to draw rectangle shapes." },
  circle: { title: "Circle Tool", desc: "Click and drag to draw circle shapes." },
  triangle: { title: "Triangle Tool", desc: "Click and drag to draw triangle shapes." },
};

const renderToolIcon = (t: Tool) => {
  switch (t) {
    case "select": return <SelectIcon />;
    case "box-select": return <BoxSelectIcon />;
    case "pan": return <PanIcon />;
    case "text": return <TextIcon />;
    case "eraser": return <EraserIcon />;
    case "pencil": return <PencilIcon />;
    case "marker": return <MarkerIcon />;
    case "highlighter": return <HighlighterIcon />;
    case "brush": return <BrushIcon />;
    case "bucket": return <BucketIcon />;
    case "line": return <LineIcon />;
    case "arrow": return <ArrowIcon />;
    case "rectangle": return <RectangleIcon />;
    case "circle": return <CircleIcon />;
    case "triangle": return <TriangleIcon />;
  }
};

export function BoardRoom() {
  const navigate = useNavigate();
  const { identity, isReady } = useIdentity();
  const { room, leaveRoom } = useRoom();

  useEffect(() => {
    if (isReady && !identity) {
      navigate("/");
    }
  }, [identity, isReady, navigate]);

  useEffect(() => {
    if (!room) {
      navigate("/home");
    }
  }, [room, navigate]);

  const [elements, setElements] = useState<BoardElement[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [remoteCursors, setRemoteCursors] = useState<Record<string, { x: number; y: number; nickname: string; avatarIndex: number }>>({});
  const [status, setStatus] = useState<"connecting" | "connected" | "disconnected">("connecting");
  const [tool, setTool] = useState<Tool>("pencil");
  const [color, setColor] = useState(colors[0]);
  const [backgroundColor, setBackgroundColor] = useState(room?.boardColor ?? "#f8f9fa");
  const [size, setSize] = useState(4);
  const [history, setHistory] = useState<BoardElement[][]>([]);
  const [future, setFuture] = useState<BoardElement[][]>([]);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  const socketRef = useRef<WebSocket | null>(null);
  const lastCursorSendRef = useRef<number>(0);
  const participantsRef = useRef<Participant[]>([]);
  participantsRef.current = participants;

  const sendWS = useCallback((msg: WSClientMessage) => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(msg));
    }
  }, []);

  const roomId = room?.id;
  const identityId = identity?.id;

  useEffect(() => {
    if (!room || !identity) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/api/rooms/${room.id}/ws`;

    let ws: WebSocket;
    try {
      ws = new WebSocket(wsUrl);
    } catch {
      setStatus("disconnected");
      return;
    }

    socketRef.current = ws;

    ws.onopen = () => {
      setStatus("connected");
      const joinMsg: WSClientMessage = {
        type: "join",
        identity: { id: identity.id, nickname: identity.nickname, avatarIndex: identity.avatarIndex },
      };
      ws.send(JSON.stringify(joinMsg));
    };

    ws.onmessage = (event) => {
      try {
        const msg: WSServerMessage = JSON.parse(event.data);
        if (msg.type === "init_state") {
          setElements(msg.elements);
          setParticipants(msg.participants);
        } else if (msg.type === "element_add") {
          setElements((prev) => [...prev, msg.element]);
        } else if (msg.type === "element_replace") {
          setElements((prev) => replaceElement(prev, msg.element));
        } else if (msg.type === "element_remove") {
          setElements((prev) => prev.filter((e) => e.id !== msg.id));
        } else if (msg.type === "presence_join") {
          setParticipants((prev) => [...prev.filter((p) => p.id !== msg.participant.id), msg.participant]);
        } else if (msg.type === "presence_leave") {
          setParticipants((prev) => prev.filter((p) => p.id !== msg.participantId));
          setRemoteCursors((prev) => {
            const next = { ...prev };
            delete next[msg.participantId];
            return next;
          });
        } else if (msg.type === "cursor") {
          setRemoteCursors((prev) => {
            const p = participantsRef.current.find((item) => item.id === msg.participantId);
            return {
              ...prev,
              [msg.participantId]: {
                x: msg.x,
                y: msg.y,
                nickname: p?.nickname || "Peer",
                avatarIndex: p?.avatarIndex ?? 0,
              },
            };
          });
        } else if (msg.type === "room_expired") {
          alert("This room has expired and been erased after 20 seconds of inactivity.");
          leaveRoom();
          navigate("/home");
        }
      } catch (err) {
        console.error("Error parsing WS message:", err);
      }
    };

    ws.onclose = () => setStatus("disconnected");
    ws.onerror = () => setStatus("disconnected");

    return () => {
      ws.close();
    };
  }, [roomId, identityId, navigate, leaveRoom]);

  useEffect(() => {
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  const commit = useCallback(
    (newElements: BoardElement[]) => {
      setHistory((h) => [...h, elements].slice(-50));
      setFuture([]);
      setElements(newElements);
    },
    [elements]
  );

  const undo = useCallback(() => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setFuture((f) => [elements, ...f]);
    setHistory((h) => h.slice(0, h.length - 1));
    setElements(previous);
  }, [elements, history]);

  const redo = useCallback(() => {
    if (future.length === 0) return;
    const next = future[0];
    setHistory((h) => [...h, elements]);
    setFuture((f) => f.slice(1));
    setElements(next);
  }, [elements, future]);

  const onAddElement = useCallback(
    (el: BoardElement) => {
      commit([...elements, el]);
      sendWS({ type: "element_add", element: el });
    },
    [elements, commit, sendWS]
  );

  const onReplaceElement = useCallback(
    (el: BoardElement) => {
      commit(replaceElement(elements, el));
      sendWS({ type: "element_replace", element: el });
    },
    [elements, commit, sendWS]
  );

  const onRemoveElement = useCallback(
    (id: string) => {
      commit(elements.filter((e) => e.id !== id));
      sendWS({ type: "element_remove", id });
    },
    [elements, commit, sendWS]
  );

  const handleClearBoard = () => {
    commit([]);
    elements.forEach((e) => sendWS({ type: "element_remove", id: e.id }));
    setShowClearConfirm(false);
  };

  const handleCursorMove = useCallback(
    (point: Point) => {
      const now = Date.now();
      if (now - lastCursorSendRef.current > 50) {
        lastCursorSendRef.current = now;
        sendWS({ type: "cursor", x: point.x, y: point.y });
      }
    },
    [sendWS]
  );

  if (!room || !identity) return null;

  const handleCopyCode = () => {
    if (room.privateCode) {
      navigator.clipboard.writeText(room.privateCode);
      alert("Code copied to clipboard!");
    }
  };

  const handleCopyLink = () => {
    const url = window.location.origin + "/room/" + room.id;
    navigator.clipboard.writeText(url);
    alert("Link copied to clipboard!");
  };

  return (
    <main className="app-shell">
      <header className="title-ribbon">
        <div className="room-identity">
          <h1>{room.name}</h1>
        </div>
        <div className="room-meta">
          {room.tags.map((tag) => (
            <span key={tag.id} className="tag-chip">
              {tag.label}
            </span>
          ))}
          {/* Participant avatars row */}
          <div className="participant-avatars">
            {participants.map((p) => (
              <div key={p.id} className="participant-chip" title={p.nickname}>
                <img
                  src={avatarSvgDataUrl(p.avatarIndex)}
                  alt={p.nickname}
                  width={26}
                  height={26}
                  style={{ borderRadius: "50%", border: "2px solid #fff", display: "block" }}
                />
              </div>
            ))}
            <span className="capacity-label">{participants.length} / {room.capacity}</span>
          </div>
          <span className="status-preview">
            {status === "connected" ? "Live synced" : "Offline preview"}
          </span>
        </div>
        <div className="ribbon-actions">
          <button className="ribbon-btn" onClick={handleCopyLink}>
            Copy link
          </button>
          {room.privateCode && (
            <button className="ribbon-btn" onClick={handleCopyCode}>
              Copy code: {room.privateCode}
            </button>
          )}
          <button className="ribbon-btn ribbon-btn--leave" onClick={() => setShowConfirm(true)}>
            Leave
          </button>
        </div>
      </header>

      <section className="workspace">
        <aside className="tool-tray">
          {toolGroups.map((group) => (
            <div key={group.label} className="tool-group">
              <h2>{group.label}</h2>
              <div className="tool-grid">
                {group.tools.map((t) => (
                  <ToolButton
                    key={t}
                    active={tool === t}
                    title={toolMeta[t]?.title || t}
                    description={toolMeta[t]?.desc || ""}
                    onClick={() => setTool(t)}
                  >
                    {renderToolIcon(t)}
                  </ToolButton>
                ))}
              </div>
            </div>
          ))}

          <div className="tool-group">
            <h2>Stroke ({size}px)</h2>
            <div style={{ padding: "4px 0" }}>
              <input
                type="range"
                min={1}
                max={30}
                value={size}
                onChange={(e) => setSize(Number(e.target.value))}
                style={{ width: "100%", cursor: "pointer", accentColor: "#2177ce" }}
              />
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: "4px" }}>
                <span style={{ fontSize: "11px", color: "#506b8b" }}>1px</span>
                <div
                  style={{
                    width: Math.max(4, size),
                    height: Math.max(4, size),
                    maxHeight: 20,
                    maxWidth: 20,
                    borderRadius: "50%",
                    backgroundColor: color,
                    margin: "0 auto",
                  }}
                />
                <span style={{ fontSize: "11px", color: "#506b8b" }}>30px</span>
              </div>
            </div>
          </div>

          <div className="tool-group">
            <h2>Color</h2>
            <div className="tool-grid">
              {colors.map((c) => (
                <button
                  key={c}
                  title={c}
                  className={`tool-btn ${color === c ? "active" : ""}`}
                  onClick={() => setColor(c)}
                >
                  <div
                    style={{
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      backgroundColor: c,
                      margin: "auto",
                    }}
                  />
                </button>
              ))}
            </div>
            <div style={{ marginTop: "8px", display: "flex", alignItems: "center", gap: "8px" }}>
              <label style={{ fontSize: "12px", color: "#31537e", fontWeight: "700" }}>Custom:</label>
              <input
                type="color"
                title="Custom Drawing Color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                style={{ width: "100%", height: "28px", cursor: "pointer", border: "none", padding: 0, borderRadius: "4px" }}
              />
            </div>
          </div>

          <div className="tool-group">
            <h2>History</h2>
            <div className="tool-grid">
              <button
                className="tool-btn"
                disabled={history.length === 0}
                onClick={undo}
                title="Undo"
              >
                ↩
              </button>
              <button
                className="tool-btn"
                disabled={future.length === 0}
                onClick={redo}
                title="Redo"
              >
                ↪
              </button>
            </div>
          </div>

          <div className="tool-group">
            <h2>Board</h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              <input
                type="color"
                title="Background Color"
                value={backgroundColor}
                onChange={(e) => setBackgroundColor(e.target.value)}
                style={{ width: "100%", height: "26px", cursor: "pointer", border: "none", padding: 0 }}
              />
              <button
                type="button"
                className="btn btn--small"
                style={{ backgroundColor: "#fff1f0", color: "#e53935", borderColor: "#ffa39e" }}
                onClick={() => setShowClearConfirm(true)}
              >
                🗑️ Clear Board
              </button>
            </div>
          </div>
        </aside>

        <section className="board-panel">
          <BoardCanvas
            backgroundColor={backgroundColor}
            color={color}
            elements={elements}
            onAddElement={onAddElement}
            onReplaceElement={onReplaceElement}
            onRemoveElement={onRemoveElement}
            remoteCursors={remoteCursors}
            onCursorMove={handleCursorMove}
            size={size}
            tool={tool}
          />
        </section>
      </section>

      {showConfirm && (
        <ConfirmDialog
          open={showConfirm}
          title="Leave Room"
          variant="destructive"
          confirmLabel="Leave"
          onConfirm={() => {
            leaveRoom();
            navigate("/home");
          }}
          onCancel={() => setShowConfirm(false)}
        >
          Are you sure? If you're the last person, the room will be erased after 20 seconds.
        </ConfirmDialog>
      )}

      {showClearConfirm && (
        <ConfirmDialog
          open={showClearConfirm}
          title="Clear Entire Board"
          variant="destructive"
          confirmLabel="Clear Everything"
          onConfirm={handleClearBoard}
          onCancel={() => setShowClearConfirm(false)}
        >
          Are you sure you want to clear all drawings and text from this board?
        </ConfirmDialog>
      )}
    </main>
  );
}
