import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRoom } from "../context/RoomContext";
import type { RoomConfig } from "../types/room";

export function JoinRoomScreen() {
  const navigate = useNavigate();
  const { joinRoomByCode, setRoomConfig } = useRoom();
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [publicRooms, setPublicRooms] = useState<RoomConfig[]>([]);

  useEffect(() => {
    fetch("/api/rooms/public")
      .then((res) => (res.ok ? res.json() : { rooms: [] }))
      .then((data) => setPublicRooms(data.rooms || []))
      .catch(() => setPublicRooms([]));
  }, []);

  const handleJoinByCode = async () => {
    if (code.length !== 7) return;
    setLoading(true);
    setError(null);

    try {
      const room = await joinRoomByCode(code);
      navigate("/room/" + room.id);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to join room");
    } finally {
      setLoading(false);
    }
  };

  const handleJoinPublic = (room: RoomConfig) => {
    setRoomConfig(room);
    navigate("/room/" + room.id);
  };

  return (
    <div className="screen-container">
      <div className="screen-card">
        <h1 className="screen-title">Join a room</h1>

        <div className="join-section">
          <label>Enter 7-digit private code</label>
          <div className="code-input-row" style={{ display: "flex", gap: "8px", marginTop: "6px" }}>
            <input
              type="text"
              className="xp-input code-input"
              maxLength={7}
              pattern="[0-9]*"
              inputMode="numeric"
              value={code}
              onChange={(e) => {
                setError(null);
                setCode(e.target.value.replace(/[^0-9]/g, ""));
              }}
              placeholder="1234567"
            />
            <button
              className="btn btn--primary"
              disabled={code.length !== 7 || loading}
              onClick={handleJoinByCode}
            >
              {loading ? "Joining..." : "Join"}
            </button>
          </div>
          {error && <div style={{ color: "#d93025", fontSize: "13px", marginTop: "6px" }}>{error}</div>}
        </div>

        <div className="divider">
          <span>or</span>
        </div>

        <div className="join-section">
          <label>Browse public rooms</label>
          {publicRooms.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
              {publicRooms.map((r) => (
                <div
                  key={r.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    background: "#ffffff",
                    border: "1px solid #b3cde0",
                    borderRadius: "8px",
                  }}
                >
                  <div>
                    <strong style={{ color: "#0c3e7d" }}>{r.name}</strong>
                    <div style={{ display: "flex", gap: "4px", marginTop: "4px" }}>
                      {r.tags.map((t) => (
                        <span
                          key={t.id}
                          style={{
                            fontSize: "11px",
                            padding: "2px 6px",
                            background: "#e8f3ff",
                            borderRadius: "4px",
                            color: "#31537e",
                          }}
                        >
                          {t.label}
                        </span>
                      ))}
                    </div>
                  </div>
                  <button className="btn btn--small btn--primary" onClick={() => handleJoinPublic(r)}>
                    Join
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state" style={{ marginTop: "8px" }}>
              <div className="empty-state-icon">🌐</div>
              <strong>No public rooms active right now</strong>
              <p>Host a room to get started, or ask a friend for a 7-digit room code!</p>
            </div>
          )}
        </div>

        <button className="btn btn--back" onClick={() => navigate("/home")}>
          Back
        </button>
      </div>
    </div>
  );
}
