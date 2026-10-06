import { InfraiClient } from "./infrai_client.js";
import { createCreatorChat } from "./media_chat.js";
const key = process.env.INFRAI_API_KEY;
if (!key) throw new Error("Set INFRAI_API_KEY");
const result = await createCreatorChat({ sessionId: process.env.SESSION_ID ?? "session-id", creatorId: "creator-1", roomName: "Premiere", accountId: "account-1" }, new InfraiClient(key));
console.log(JSON.stringify(result, null, 2));
