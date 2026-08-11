import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useRoom } from "../context/RoomContext";
import { TagPicker } from "../components/TagPicker";
import type { RoomTag, Visibility } from "../types/room";

const COLOR_PRESETS = [
  "#ffffff",
  "#1a1a2e",
  "#f0e6d3",
  "#d4edda",
  "#cce5ff",
  "#f8d7da",
  "#e2d5f1",
];

export function HostRoomScreen() {
  const navigate = useNavigate();
  const { createRoom } = useRoom();

  const [visibility, setVisibility] = useState<Visibility>("open");
  const [name, setName] = useState("");
  const [capacity, setCapacity] = useState(10);
  const [tags, setTags] = useState<RoomTag[]>([]);
  const [boardColor, setBoardColor] = useState("#ffffff");

  const isNameValid = name.trim().length >= 1 && name.trim().length <= 30;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isNameValid) return;

    const newRoom = await createRoom({
      name: name.trim(),
      visibility,
      capacity,
      tags,
      boardColor,
    });

    navigate("/room/" + newRoom.id);
  };

  return (
    <div className="screen-container">
      <div className="screen-card screen-card--wide">
        <h1 className="screen-title">Host a room</h1>

        <form onSubmit={handleSubmit}>
          {/* Step 1: Visibility */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="step-number">1</span>
              <span className="step-label">Visibility</span>
            </div>
            <div className="toggle-group">
              <button
                type="button"
                className={`toggle-btn ${visibility === "open" ? "toggle-btn--active" : ""}`.trim()}
                onClick={() => setVisibility("open")}
              >
                Open
              </button>
              <button
                type="button"
                className={`toggle-btn ${visibility === "private" ? "toggle-btn--active" : ""}`.trim()}
                onClick={() => setVisibility("private")}
              >
                Private
              </button>
            </div>
            {visibility === "private" && (
              <div className="info-note">
                A 7-digit code will be created after you create the room.
              </div>
            )}
          </div>

          {/* Step 2: Room name */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="step-number">2</span>
              <span className="step-label">Room name</span>
            </div>
            <input
              type="text"
              className="xp-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
              placeholder="Enter room name..."
            />
            <div className="char-counter">{name.length}/30</div>
          </div>

          {/* Step 3: Capacity */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="step-number">3</span>
              <span className="step-label">Capacity</span>
            </div>
            <div className="capacity-stepper">
              <button
                type="button"
                className="btn btn--small"
                onClick={() => setCapacity((prev) => Math.max(2, prev - 1))}
                disabled={capacity <= 2}
              >
                −
              </button>
              <span className="capacity-value">{capacity}</span>
              <button
                type="button"
                className="btn btn--small"
                onClick={() => setCapacity((prev) => Math.min(30, prev + 1))}
                disabled={capacity >= 30}
              >
                +
              </button>
            </div>
          </div>

          {/* Step 4: Tags */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="step-number">4</span>
              <span className="step-label">Tags (max 3)</span>
            </div>
            <TagPicker selected={tags} onChange={setTags} />
          </div>

          {/* Step 5: Board color */}
          <div className="form-section">
            <div className="form-section-header">
              <span className="step-number">5</span>
              <span className="step-label">Board color</span>
            </div>
            <div className="board-color-row">
              {COLOR_PRESETS.map((color) => (
                <button
                  key={color}
                  type="button"
                  className={`board-color-swatch ${boardColor === color ? "board-color-swatch--selected" : ""}`.trim()}
                  aria-pressed={boardColor === color}
                  style={{ backgroundColor: color }}
                  onClick={() => setBoardColor(color)}
                />
              ))}
              <input
                type="color"
                value={boardColor}
                onChange={(e) => setBoardColor(e.target.value)}
                title="Custom color"
              />
            </div>
          </div>

          <div style={{ marginTop: "24px" }}>
            <button
              type="submit"
              className="btn btn--create btn--large"
              disabled={!isNameValid}
            >
              Create room
            </button>
          </div>
        </form>

        <button
          type="button"
          className="btn btn--back"
          onClick={() => navigate("/home")}
        >
          Back
        </button>
      </div>
    </div>
  );
}
