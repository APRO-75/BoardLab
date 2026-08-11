import { AVATARS, avatarSvgDataUrl } from "../lib/avatars";

type AvatarPickerProps = {
  selectedIndex: number;
  onSelect: (index: number) => void;
};

export function AvatarPicker({ selectedIndex, onSelect }: AvatarPickerProps) {
  return (
    <div className="avatar-grid" role="radiogroup" aria-label="Choose an avatar">
      {AVATARS.map((avatar, index) => (
        <button
          aria-checked={selectedIndex === index}
          aria-label={avatar.label}
          className={`avatar-option${selectedIndex === index ? " avatar-option--selected" : ""}`}
          key={avatar.label}
          onClick={() => onSelect(index)}
          role="radio"
          title={avatar.label}
          type="button"
        >
          <img alt={avatar.label} height="48" src={avatarSvgDataUrl(index)} width="48" />
        </button>
      ))}
    </div>
  );
}
