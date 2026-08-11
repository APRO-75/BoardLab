import { DurableObject } from "cloudflare:workers";
import type { BoardElement } from "../src/lib/board";
import type { Participant, RoomConfig, WSClientMessage, WSServerMessage } from "../src/types/room";

type SocketAttachment = {
  participantId: string;
  nickname: string;
  avatarIndex: number;
};

export class RoomDurableObject extends DurableObject {
  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/init" && request.method === "POST") {
      const config: RoomConfig = await request.json();
      await this.ctx.storage.put("room", config);
      await this.ctx.storage.put("elements", []);
      return new Response(JSON.stringify({ ok: true }), {
        headers: { "Content-Type": "application/json" },
      });
    }

    if (url.pathname === "/get_info" && request.method === "GET") {
      const room = await this.ctx.storage.get<RoomConfig>("room");
      if (!room) return new Response("Room not found", { status: 404 });

      const activeSockets = this.ctx.getWebSockets();
      return new Response(
        JSON.stringify({
          room,
          activeCount: activeSockets.length,
        }),
        { headers: { "Content-Type": "application/json" } }
      );
    }

    if (request.headers.get("Upgrade") === "websocket") {
      const pair = new WebSocketPair();
      const client = pair[0];
      const server = pair[1];

      this.ctx.acceptWebSocket(server);
      return new Response(null, { status: 101, webSocket: client });
    }

    return new Response("Not found", { status: 404 });
  }

  async webSocketMessage(ws: WebSocket, message: string | ArrayBuffer) {
    if (typeof message !== "string") return;

    try {
      const data: WSClientMessage = JSON.parse(message);

      if (data.type === "join") {
        const attachment: SocketAttachment = {
          participantId: data.identity.id,
          nickname: data.identity.nickname,
          avatarIndex: data.identity.avatarIndex,
        };
        ws.serializeAttachment(attachment);

        // Cancel expiry alarm since a client is connected
        await this.ctx.storage.deleteAlarm();

        const room = (await this.ctx.storage.get<RoomConfig>("room"))!;
        const elements = (await this.ctx.storage.get<BoardElement[]>("elements")) || [];

        // Build participant list from already-attached sockets (excludes the joiner
        // whose attachment was just set above and may not be visible to other sockets yet)
        const activeSockets = this.ctx.getWebSockets();
        const existingParticipants: Participant[] = activeSockets
          .filter((s) => s !== ws)
          .map((s) => {
            const att: SocketAttachment | null = s.deserializeAttachment();
            if (!att) return null;
            return {
              id: att.participantId,
              nickname: att.nickname,
              avatarIndex: att.avatarIndex,
            };
          })
          .filter((p): p is Participant => p !== null);

        // Include the joiner themselves in the list they receive
        const participants: Participant[] = [
          ...existingParticipants,
          {
            id: attachment.participantId,
            nickname: attachment.nickname,
            avatarIndex: attachment.avatarIndex,
          },
        ];

        // Send full state to joining client
        const initState: WSServerMessage = {
          type: "init_state",
          room,
          elements,
          participants,
        };
        ws.send(JSON.stringify(initState));

        // Notify OTHER participants about the new joiner
        const joinNotice: WSServerMessage = {
          type: "presence_join",
          participant: {
            id: attachment.participantId,
            nickname: attachment.nickname,
            avatarIndex: attachment.avatarIndex,
          },
        };
        this.broadcast(ws, joinNotice);
        return;
      }

      const sender: SocketAttachment | null = ws.deserializeAttachment();
      if (!sender) return;

      if (data.type === "element_add") {
        const elements = (await this.ctx.storage.get<BoardElement[]>("elements")) || [];
        elements.push(data.element);
        await this.ctx.storage.put("elements", elements);

        const msg: WSServerMessage = { type: "element_add", element: data.element };
        this.broadcast(ws, msg);
      } else if (data.type === "element_replace") {
        let elements = (await this.ctx.storage.get<BoardElement[]>("elements")) || [];
        elements = elements.map((e) => (e.id === data.element.id ? data.element : e));
        await this.ctx.storage.put("elements", elements);

        const msg: WSServerMessage = { type: "element_replace", element: data.element };
        this.broadcast(ws, msg);
      } else if (data.type === "element_remove") {
        let elements = (await this.ctx.storage.get<BoardElement[]>("elements")) || [];
        elements = elements.filter((e) => e.id !== data.id);
        await this.ctx.storage.put("elements", elements);

        const msg: WSServerMessage = { type: "element_remove", id: data.id };
        this.broadcast(ws, msg);
      } else if (data.type === "cursor") {
        const msg: WSServerMessage = {
          type: "cursor",
          participantId: sender.participantId,
          x: data.x,
          y: data.y,
        };
        this.broadcast(ws, msg);
      } else if (data.type === "board_clear") {
        await this.ctx.storage.put("elements", []);
        this.broadcast(ws, { type: "init_state", room: (await this.ctx.storage.get("room"))!, elements: [], participants: [] }, true);
      }
    } catch (err) {
      console.error("Error processing WS message:", err);
    }
  }

  async webSocketClose(ws: WebSocket) {
    const attachment: SocketAttachment | null = ws.deserializeAttachment();
    if (attachment) {
      const leaveNotice: WSServerMessage = {
        type: "presence_leave",
        participantId: attachment.participantId,
      };
      this.broadcast(ws, leaveNotice);
    }

    // getWebSockets() still includes the closing socket at this point,
    // so subtract 1 to get the count AFTER this socket has gone
    const remaining = this.ctx.getWebSockets().filter((s) => s !== ws);
    if (remaining.length === 0) {
      // 20-second expiry timer as per product requirement
      await this.ctx.storage.setAlarm(Date.now() + 20000);
    }
  }

  async webSocketError(ws: WebSocket) {
    await this.webSocketClose(ws);
  }

  async alarm() {
    // 20 seconds elapsed with 0 participants -> erase room data
    const active = this.ctx.getWebSockets();
    if (active.length > 0) return; // Client reconnected in time

    await this.ctx.storage.deleteAll();
  }

  private broadcast(sender: WebSocket, message: WSServerMessage, includeSender = false) {
    const json = JSON.stringify(message);
    for (const socket of this.ctx.getWebSockets()) {
      if (includeSender || socket !== sender) {
        try {
          socket.send(json);
        } catch {
          // Socket might have closed
        }
      }
    }
  }
}
