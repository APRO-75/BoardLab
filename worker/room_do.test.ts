import { describe, expect, it } from "vitest";
import worker from "./index";

describe("Room REST API & Logic", () => {
  it("should create an open room via REST API", async () => {
    const fakeEnv = {
      ROOM_DO: {
        idFromName: (name: string) => ({ toString: () => name }),
        get: () => ({
          fetch: async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
        }),
      },
    } as any;

    const req = new Request("http://localhost/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Test Classboard",
        visibility: "open",
        capacity: 10,
        tags: [{ id: "math", label: "Math" }],
        boardColor: "#ffffff",
      }),
    });

    const res = await worker.fetch(req, fakeEnv);
    expect(res.status).toBe(201);
    const data = (await res.json()) as any;
    expect(data.name).toBe("Test Classboard");
    expect(data.visibility).toBe("open");
    expect(data.privateCode).toBeNull();
  });

  it("should generate a 7-digit code for private rooms", async () => {
    const fakeEnv = {
      ROOM_DO: {
        idFromName: (name: string) => ({ toString: () => name }),
        get: () => ({
          fetch: async () => new Response(JSON.stringify({ ok: true }), { status: 200 }),
        }),
      },
    } as any;

    const req = new Request("http://localhost/api/rooms", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Private Study Room",
        visibility: "private",
        capacity: 5,
        tags: [],
        boardColor: "#1a1a2e",
      }),
    });

    const res = await worker.fetch(req, fakeEnv);
    expect(res.status).toBe(201);
    const data = (await res.json()) as any;
    expect(data.visibility).toBe("private");
    expect(data.privateCode).toMatch(/^[0-9]{7}$/);
  });
});
