import type { RoomConfig } from "../src/types/room";
import { RoomDurableObject } from "./RoomDurableObject";

export { RoomDurableObject };

export interface Env {
  ROOM_DO: DurableObjectNamespace<RoomDurableObject>;
}

// In-memory registries (persisted per Worker instance, DO handles true room state)
const publicRoomsMap = new Map<string, RoomConfig>();
const privateCodeMap = new Map<string, string>(); // code -> roomId

function generateId(length = 8): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

function generate7DigitCode(): string {
  let code = "";
  for (let i = 0; i < 7; i++) {
    code += Math.floor(Math.random() * 10).toString();
  }
  return code;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    // API: Create a room
    if (url.pathname === "/api/rooms" && request.method === "POST") {
      try {
        const body: Partial<RoomConfig> = await request.json();
        const roomId = generateId();
        let privateCode: string | null = null;

        if (body.visibility === "private") {
          privateCode = generate7DigitCode();
          while (privateCodeMap.has(privateCode)) {
            privateCode = generate7DigitCode();
          }
          privateCodeMap.set(privateCode, roomId);
        }

        const roomConfig: RoomConfig = {
          id: roomId,
          name: body.name || "Untitled Room",
          visibility: body.visibility || "open",
          capacity: body.capacity || 10,
          tags: body.tags || [],
          boardColor: body.boardColor || "#ffffff",
          privateCode,
          createdAt: Date.now(),
        };

        if (roomConfig.visibility === "open") {
          publicRoomsMap.set(roomId, roomConfig);
        }

        // Initialize Durable Object
        const doId = env.ROOM_DO.idFromName(roomId);
        const stub = env.ROOM_DO.get(doId);
        await stub.fetch("http://do/init", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(roomConfig),
        });

        return new Response(JSON.stringify(roomConfig), {
          status: 201,
          headers: { "Content-Type": "application/json" },
        });
      } catch (err) {
        return new Response(JSON.stringify({ error: String(err) }), {
          status: 500,
          headers: { "Content-Type": "application/json" },
        });
      }
    }

    // API: List public rooms
    if (url.pathname === "/api/rooms/public" && request.method === "GET") {
      const rooms = Array.from(publicRoomsMap.values());
      return new Response(JSON.stringify({ rooms }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    // API: Resolve private code
    if (url.pathname.startsWith("/api/rooms/by-code/") && request.method === "GET") {
      const code = url.pathname.replace("/api/rooms/by-code/", "");
      const roomId = privateCodeMap.get(code);
      if (!roomId) {
        return new Response(JSON.stringify({ error: "Room not found" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }

      const doId = env.ROOM_DO.idFromName(roomId);
      const stub = env.ROOM_DO.get(doId);
      const res = await stub.fetch("http://do/get_info");
      if (!res.ok) {
        privateCodeMap.delete(code);
        return new Response(JSON.stringify({ error: "Room expired or unavailable" }), {
          status: 404,
          headers: { "Content-Type": "application/json" },
        });
      }

      const data = (await res.json()) as { room: RoomConfig };
      return new Response(JSON.stringify(data.room), {
        headers: { "Content-Type": "application/json" },
      });
    }

    // WebSocket / DO proxy endpoint
    if (url.pathname.startsWith("/api/rooms/") && url.pathname.endsWith("/ws")) {
      const parts = url.pathname.split("/");
      const roomId = parts[3];

      if (!roomId) {
        return new Response("Missing roomId", { status: 400 });
      }

      const doId = env.ROOM_DO.idFromName(roomId);
      const stub = env.ROOM_DO.get(doId);
      return stub.fetch(request);
    }

    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;
