import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useIdentity } from "../context/IdentityContext";
import { AvatarPicker } from "../components/AvatarPicker";
import { avatarSvgDataUrl } from "../lib/avatars";

export function IdentityScreen() {
  const { identity, setIdentity } = useIdentity();
  const navigate = useNavigate();

  const [nickname, setNickname] = useState(identity?.nickname ?? "");
  const [avatarIndex, setAvatarIndex] = useState(identity?.avatarIndex ?? 0);

  const isFormValid = nickname.trim().length >= 1 && avatarIndex >= 0;

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) return;

    setIdentity({
      id: identity?.id || crypto.randomUUID(),
      nickname: nickname.trim(),
      avatarIndex,
      avatarDataUrl: null,
    });
    navigate("/home");
  };

  return (
    <div className="screen-container">
      <div className="screen-card">
        <h1 className="screen-title">✎ Classroom Board</h1>
        <p className="screen-subtitle">Jump in and start collaborating on a whiteboard.</p>

        <form onSubmit={handleContinue}>
          <div className="form-group">
            <label htmlFor="nickname-input">Nickname</label>
            <input
              id="nickname-input"
              type="text"
              className="xp-input"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={30}
              placeholder="Enter your nickname"
              autoFocus
            />
            <span className="char-counter">{nickname.length}/30</span>
          </div>

          <div className="form-group">
            <AvatarPicker selectedIndex={avatarIndex} onSelect={setAvatarIndex} />
          </div>

          <button
            type="submit"
            className="btn btn--primary btn--large"
            disabled={!isFormValid}
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
}
