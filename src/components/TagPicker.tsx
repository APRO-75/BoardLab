import { useState } from "react";
import type { RoomTag } from "../types/room";
import { AVAILABLE_TAGS, MAX_CUSTOM_TAG_LENGTH, MAX_TAGS, OTHER_TAG_ID } from "../lib/tags";

type TagPickerProps = {
  selected: RoomTag[];
  onChange: (tags: RoomTag[]) => void;
};

export function TagPicker({ selected, onChange }: TagPickerProps) {
  const [customLabel, setCustomLabel] = useState("");

  const isSelected = (id: string) => selected.some((tag) => tag.id === id);
  const hasOther = selected.some((tag) => tag.id === OTHER_TAG_ID);

  const toggle = (tag: RoomTag) => {
    if (isSelected(tag.id)) {
      onChange(selected.filter((t) => t.id !== tag.id));
    } else if (selected.length < MAX_TAGS) {
      if (tag.id === OTHER_TAG_ID) {
        onChange([...selected, { ...tag, label: customLabel.trim() || tag.label, isCustom: true }]);
      } else {
        onChange([...selected, tag]);
      }
    }
  };

  const updateCustomLabel = (value: string) => {
    const trimmed = value.slice(0, MAX_CUSTOM_TAG_LENGTH);
    setCustomLabel(trimmed);
    if (hasOther) {
      onChange(
        selected.map((t) =>
          t.id === OTHER_TAG_ID ? { ...t, label: trimmed.trim() || "Other / Misc" } : t,
        ),
      );
    }
  };

  return (
    <div className="tag-picker">
      <div className="tag-picker-grid">
        {AVAILABLE_TAGS.map((tag) => (
          <button
            aria-pressed={isSelected(tag.id)}
            className={`tag-chip-btn${isSelected(tag.id) ? " tag-chip-btn--selected" : ""}`}
            disabled={!isSelected(tag.id) && selected.length >= MAX_TAGS}
            key={tag.id}
            onClick={() => toggle(tag)}
            type="button"
          >
            {tag.label}
          </button>
        ))}
      </div>
      {hasOther && (
        <label className="custom-tag-label">
          Custom tag name
          <input
            aria-label="Custom tag name"
            className="custom-tag-input"
            maxLength={MAX_CUSTOM_TAG_LENGTH}
            onChange={(event) => updateCustomLabel(event.target.value)}
            placeholder="Name your tag (max 30 chars)"
            type="text"
            value={customLabel}
          />
        </label>
      )}
    </div>
  );
}
