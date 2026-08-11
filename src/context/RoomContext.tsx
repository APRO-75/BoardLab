import { createContext, useContext, useState, useCallback, type ReactNode } from "react";
import type { RoomConfig, RoomTag, Visibility } from "../types/room";

type RoomState = {
  room: RoomConfig | null;
  isInRoom: boolean;
  createRoom: (config: {
    name: string;
    visibility: Visibility;
    capacity: number;
    tags: RoomTag[];
    boardColor: string;
  }) => Promise<RoomConfig>;
  joinRoomByCode: (code: string) => Promise<RoomConfig>;
  setRoomConfig: (room: RoomConfig | null) => void;
  leaveRoom: () => void;
};

const generatePrivateCode = (): string => {
  return String(Math.floor(1000000 + Math.random() * 9000000));
};

const RoomContext = createContext<RoomState | null>(null);

export function RoomProvider({ children }: { children: ReactNode }) {
  const [room, setRoom] = useState<RoomConfig | null>(null);

  const createRoom = useCallback(
    async (config: {
      name: string;
      visibility: Visibility;
      capacity: number;
      tags: RoomTag[];
      boardColor: string;
    }): Promise<RoomConfig> => {
      try {
        const res = await fetch("/api/rooms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(config),
        });

        if (res.ok) {
          const data: RoomConfig = await res.json();
          setRoom(data);
          return data;
        }
      } catch (err) {
        console.warn("Worker API unavailable, creating fallback local room", err);
      }

      // Fallback local room creation if running without worker server
      const localRoom: RoomConfig = {
        id: crypto.randomUUID(),
        name: config.name,
        visibility: config.visibility,
        capacity: config.capacity,
        tags: config.tags,
        boardColor: config.boardColor,
        privateCode: config.visibility === "private" ? generatePrivateCode() : null,
      };
      setRoom(localRoom);
      return localRoom;
    },
    [],
  );

  const joinRoomByCode = useCallback(async (code: string): Promise<RoomConfig> => {
    const res = await fetch(`/api/rooms/by-code/${code}`);
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || "Room not found");
    }
    const data: RoomConfig = await res.json();
    setRoom(data);
    return data;
  }, []);

  const leaveRoom = useCallback(() => {
    setRoom(null);
  }, []);

  return (
    <RoomContext.Provider
      value={{
        room,
        isInRoom: room !== null,
        createRoom,
        joinRoomByCode,
        setRoomConfig: setRoom,
        leaveRoom,
      }}
    >
      {children}
    </RoomContext.Provider>
  );
}

export function useRoom() {
  const context = useContext(RoomContext);
  if (!context) {
    throw new Error("useRoom must be used within a RoomProvider");
  }
  return context;
}
