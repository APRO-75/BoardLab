import type { BoardElement } from "../lib/board";

export type Visibility = "open" | "private";

export type RoomTag = {
  id: string;
  label: string;
  isCustom?: boolean;
};

export type RoomConfig = {
  id: string;
  name: string;
  visibility: Visibility;
  capacity: number;
  tags: RoomTag[];
  boardColor: string;
  privateCode: string | null;
  createdAt?: number;
};

export type Participant = {
  id: string;
  nickname: string;
  avatarIndex: number;
  cursor?: { x: number; y: number };
};

export type WSClientMessage =
  | { type: "join"; identity: { id: string; nickname: string; avatarIndex: number } }
  | { type: "element_add"; element: BoardElement }
  | { type: "element_replace"; element: BoardElement }
  | { type: "element_remove"; id: string }
  | { type: "cursor"; x: number; y: number }
  | { type: "board_clear" };

export type WSServerMessage =
  | { type: "init_state"; room: RoomConfig; elements: BoardElement[]; participants: Participant[] }
  | { type: "element_add"; element: BoardElement }
  | { type: "element_replace"; element: BoardElement }
  | { type: "element_remove"; id: string }
  | { type: "cursor"; participantId: string; x: number; y: number }
  | { type: "presence_join"; participant: Participant }
  | { type: "presence_leave"; participantId: string }
  | { type: "room_expired" };
