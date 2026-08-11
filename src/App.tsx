import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { IdentityProvider, useIdentity } from "./context/IdentityContext";
import { RoomProvider } from "./context/RoomContext";
import { IdentityScreen } from "./screens/IdentityScreen";
import { HomeScreen } from "./screens/HomeScreen";
import { HostRoomScreen } from "./screens/HostRoomScreen";
import { JoinRoomScreen } from "./screens/JoinRoomScreen";
import { BoardRoom } from "./screens/BoardRoom";

function RequireIdentity({ children }: { children: React.ReactNode }) {
  const { isReady } = useIdentity();
  if (!isReady) return <Navigate to="/" replace />;
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<IdentityScreen />} />
      <Route
        path="/home"
        element={
          <RequireIdentity>
            <HomeScreen />
          </RequireIdentity>
        }
      />
      <Route
        path="/host"
        element={
          <RequireIdentity>
            <HostRoomScreen />
          </RequireIdentity>
        }
      />
      <Route
        path="/join"
        element={
          <RequireIdentity>
            <JoinRoomScreen />
          </RequireIdentity>
        }
      />
      <Route
        path="/room/:roomId"
        element={
          <RequireIdentity>
            <BoardRoom />
          </RequireIdentity>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <IdentityProvider>
        <RoomProvider>
          <AppRoutes />
        </RoomProvider>
      </IdentityProvider>
    </BrowserRouter>
  );
}
