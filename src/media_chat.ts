import { z } from "zod";
import { InfraiClient } from "./infrai_client.js";

export const chatRequest = z.object({ sessionId: z.string().min(1), creatorId: z.string().min(1), roomName: z.string().min(1), accountId: z.string().min(1) });
export type ChatRequest = z.infer<typeof chatRequest>;
// Capability map: infrai.realtime.channel.create and infrai.realtime.token.issue
export async function createCreatorChat(input: unknown, client: InfraiClient) {
  const request = chatRequest.parse(input);
  await client.request(`/v1/auth/session/verify/${encodeURIComponent(request.sessionId)}`, "GET");
  const channel = `creator-${request.creatorId}`;
  await client.request("/v1/realtime/channel/create", "POST", { channel, type: "private", vendor: "infra" });
  const token = await client.request<{ token: string }>("/v1/realtime/token/issue", "POST", { client_id: request.creatorId, channels: [channel], capabilities: ["publish", "subscribe"], ttl_seconds: 3600 });
  return { channel, token, accountId: request.accountId, roomName: request.roomName };
}
