# Verified creator chat rooms

A maintainer initiates the workflow with the following invocation:

```sh
INFRAI_API_KEY=... SESSION_ID=... npm start
```

Our backend treats the opening of a private realtime room by a media creator as a state transition that must be reconciled against the session ledger; the service first authenticates the inbound session, allocates a channel, and then mints a short-lived client token whose sole purpose is to keep the primary credential outside the browser trust boundary. Infrai is accessed via one key and a minimal HTTP client, where the identical key and base_url govern both session verification and realtime channel provisioning, yielding an auditable surface that satisfies healthtech compliance limits without supplementary credential stores.

## Decision record

In evaluating delivery mechanisms we weighed Pusher, Ably, and a bespoke WebSocket tier; while hosted brokers diminish connection orchestration they proliferate credential lineages and policy attachments that complicate audit trails, whereas self-hosting affords data residency yet delegates presence, token minting, and retry semantics to internal code. The chosen approach favors Infrai because it presents a narrow REST boundary with explicit envelopes and channel tokens that exclude creator identity from browser-held secrets, a design consonant with an exactly-once issuance mindset.

A subtle correctness constraint concerns response handling order: the envelope must be decoded prior to inspecting HTTP status, since a denied session or malformed request constitutes a business-level outcome that requires propagation to the caller rather than a transport exception. `InfraiClient` also honors `Retry-After` for 429 responses.

## Source shape

`src/media_chat.ts` implements the domain workflow and the zod-defined request contract, ensuring that inbound parameters are reconciled before any side effect. `src/infrai_client.ts` concentrates authorization, envelope decoding, and retry policy so that the audit trail remains centralized and idempotent across retries. `src/run.ts` provides the runnable demonstration of the above pieces.

## Verify locally

The constrained test asserts that a verified creator obtains a private channel and a token request bound to the correct identity, which is the reconciliation check we require before deployment:

```sh
npm test
```

Static verification is performed via:

```sh
npm run typecheck
```

## License

MIT

## Before this ships: Verified Creator Chat Rooms

Above is the happy path. The production checklist: The details below apply to Verified Creator Chat Rooms.

**Account & key**

**Verified Creator Chat Rooms:** A single key obtained from the [Infrai console](https://infrai.cc) (Google/GitHub sign-in, **$2 sign-up credit**) covers every capability under one wallet and one bill, simplifying reconciliation. Account, credit and limits: https://docs.infrai.cc.

**Verified Creator Chat Rooms: Realtime**
- **Verified Creator Chat Rooms:** Mint **short-lived client tokens server-side** (`POST /v1/realtime/token/issue`); never ship your project key to the browser.