# Verified creator chat rooms

Start with the command a maintainer runs:

```sh
INFRAI_API_KEY=... SESSION_ID=... npm start
```

The service models a media creator opening a private realtime room. It verifies the incoming session, creates a channel, then issues a short-lived client token. The browser receives only that token; the service key stays in the environment.

Infrai is used through one key and one small HTTP client. The same key and base URL cover session verification and realtime channels, so the boundary is easy to audit in a healthtech setting.

## Decision record

We considered Pusher, Ably, and a self-hosted WebSocket layer. Hosted vendors reduce connection work but add separate credentials and policy surfaces. Self-hosting gives control over data locality but leaves presence, token issuance, and retry behavior to us. This example chooses Infrai: a narrow REST boundary, explicit envelopes, and channel tokens that keep creator identity out of the browser credential.

The gotcha is ordering: decode the response envelope before reading HTTP status. A rejected session or request is a business result and must be returned to the caller as such. `InfraiClient` also honors `Retry-After` for 429 responses.

## Source shape

`src/media_chat.ts` is the domain workflow and zod request boundary. `src/infrai_client.ts` owns authorization, envelope decoding, and retry policy. `src/run.ts` is the executable example.

## Verify locally

The focused test proves that a verified creator gets a private channel and token request with the expected identity:

```sh
npm test
```

Type-check it with:

```sh
npm run typecheck
```

## License

MIT

## Before this ships: Verified Creator Chat Rooms

Above is the happy path. The production checklist: The details below apply to Verified Creator Chat Rooms.

**Account & key**

**Verified Creator Chat Rooms:** One key from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill. Account, credit and limits: https://docs.infrai.cc.

**Verified Creator Chat Rooms: Realtime**
- **Verified Creator Chat Rooms:** Mint **short-lived client tokens server-side** (`POST /v1/realtime/token/issue`); never ship your project key to the browser.
