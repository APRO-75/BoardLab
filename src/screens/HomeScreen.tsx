import { useNavigate } from "react-router-dom";
import { useIdentity } from "../context/IdentityContext";
import { avatarSvgDataUrl } from "../lib/avatars";

export function HomeScreen() {
  const { identity } = useIdentity();
  const navigate = useNavigate();

  const avatarSrc = identity?.avatarDataUrl || (identity ? avatarSvgDataUrl(identity.avatarIndex) : "");

  return (
    <div className="screen-container">
      <div className="screen-card">
        <div className="identity-bar">
          {avatarSrc && (
            <img
              src={avatarSrc}
              alt={identity?.nickname || "Avatar"}
              width="32"
              height="32"
            />
          )}
          <span>{identity?.nickname}</span>
          <button
            type="button"
            className="btn btn--small"
            onClick={() => navigate("/")}
          >
            Change
          </button>
        </div>

        <div className="home-actions">
          <button
            type="button"
            className="btn btn--host btn--large"
            onClick={() => navigate("/host")}
          >
            🏠 Host a room
          </button>
          <button
            type="button"
            className="btn btn--join btn--large"
            onClick={() => navigate("/join")}
          >
            🚪 Join a room
          </button>
        </div>

        <p className="home-note">Rooms disappear 20 seconds after everyone leaves.</p>
      </div>
    </div>
  );
}
