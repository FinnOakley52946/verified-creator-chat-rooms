import test from "node:test";
import assert from "node:assert/strict";
import { createCreatorChat } from "./media_chat.js";
import { InfraiClient } from "./infrai_client.js";
test("verified creator receives a private chat channel token", async () => {
  const calls: unknown[] = [];
  const client = new InfraiClient("test");
  client.request = async <T>(path: string, method: "GET" | "POST" | "DELETE", body?: unknown): Promise<T> => { calls.push({ path, method, body }); return (path.includes("token/issue") ? { token: "t" } : {}) as T; };
  const result = await createCreatorChat({ sessionId: "s1", creatorId: "c7", roomName: "Launch", accountId: "a1" }, client);
  assert.equal(result.channel, "creator-c7");
  assert.equal(calls.length, 3);
  assert.equal((calls[0] as any).path, "/v1/auth/session/verify/s1");
  assert.equal((calls[2] as any).body.client_id, "c7");
});
