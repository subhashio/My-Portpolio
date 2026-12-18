---
title: "Building a Slack-Style Team Chat with NestJS and Socket.IO"
description: "Building TeamFlow in public: workspaces, roles, channels and real-time messaging with NestJS, Socket.IO, Prisma and Next.js, plus what comes next."
date: 2026-12-18
tags: NestJS, WebSockets, Socket.IO, Next.js, Real-time
---

I'm currently building **TeamFlow**, a Slack-style collaboration app: companies get a workspace, invite their team, talk in public and private channels, and see messages arrive instantly. It isn't finished, and that's the point of this post. I want to write down the design while I'm making the decisions, not after.

The code is open: [backend](https://github.com/subhashio/teamflow-backend) and [frontend](https://github.com/subhashio/teamflow-frontend).

## The stack

- **Backend:** NestJS 11, Prisma 7 with PostgreSQL, Socket.IO for real-time events, Redis, and Nodemailer for invite and verification emails.
- **Frontend:** Next.js 16 (App Router), TanStack Query for server state, and `socket.io-client`.
- **Local setup:** Docker Compose runs Postgres, Redis, RedisInsight and Mailpit, so emails can be tested without sending anything real.

## Workspaces: the multi-tenant core

Everything in TeamFlow belongs to a **workspace**. When someone creates one, a single database transaction creates the workspace, makes them its owner and creates a `#general` channel, so a new workspace is never half-built.

Members have one of four roles: **owner, admin, member or guest**. Instead of listing every allowed role on every endpoint, the guard ranks them:

```ts
const ROLE_HIERARCHY: Record<WorkspaceRole, number> = {
  OWNER: 4,
  ADMIN: 3,
  MEMBER: 2,
  GUEST: 1,
};
```

An endpoint marked `@WorkspaceRoles('ADMIN')` then means "admin or higher", and the guard compares numbers. A few rules sit on top: nobody can be made owner through the normal role endpoint, the owner can't be removed, and admins can only change the roles of people below them.

Each workspace has a plan, and the plan caps the number of members (10 on the free plan). The check counts active members **plus pending invites**, so you can't get around the limit by sending 50 invites at once.

## Invites

Admins invite people by email. Each invite gets a random token and expires after **three days**. The interesting rule is on accepting it: **the logged-in user's email must match the invited email.** A forwarded invite link is useless to anyone else, which matters for a product where the whole point is keeping company conversations private. Accepting adds the person to the workspace with the invited role and joins them to `#general`.

## Channels: public and private

The channel list query expresses the visibility rule directly: you see **every public channel, plus private channels you're a member of**.

```ts
where: {
  workspaceId,
  deletedAt: null,
  isArchived: false,
  OR: [{ type: ChannelType.PUBLIC }, { members: { some: { userId } } }],
},
```

Anyone in the workspace can join a public channel themselves. Private channels can only be joined by being added. Channels can also be **read-only** (only channel admins post, good for announcements) or **archived**. `#general` is protected: nobody can leave, archive or delete it.

## Real-time messaging: REST to write, WebSockets to broadcast

The biggest design decision was how messages travel. I chose to **send messages over normal HTTP** and use the WebSocket **only to broadcast** them.

Why not send messages through the socket? With a REST endpoint, sending a message gets everything the rest of the API already has for free: validation DTOs, guards, error codes, API docs and easy testing. The socket stays simple: it just pushes events.

So posting a message works like this:

1. The client sends `POST .../channels/:channelId/messages`.
2. The server checks membership, saves the message and marks the channel as read for the sender.
3. Only after the database write succeeds does it broadcast:

```ts
const response = this.mapMessageResponse(message);
this.messagesGateway.emitTypingStop(workspaceId, channelId, {
  id: userId,
  username: message.sender.username,
  avatarUrl: message.sender.avatarUrl,
});
this.messagesGateway.emitMessageCreated(workspaceId, channelId, response);
```

Broadcasting after the write means no one ever sees a message that failed to save.

### Socket authentication and rooms

The Socket.IO gateway checks the user's access token **when the connection opens**, and disconnects immediately if it's missing or invalid. After that, the client asks to join a room per channel (`channel:{id}`), and the server only allows it if the user is actually a member of that channel. Events such as `message.created`, `message.updated` and `message.deleted` are emitted to that room, so they only reach people allowed to see them.

### Typing indicators that clean up after themselves

"Sarah is typing…" sounds trivial until someone closes their laptop mid-sentence and the indicator stays forever. The fix is a timeout on the server: each `typing.start` is broadcast to the channel and schedules an automatic `typing.stop` after 4 seconds.

```ts
client
  .to(this.channelRoom(dto.channelId))
  .emit('typing.start', typingPayload);

const timeout = setTimeout(() => {
  this.server
    .to(this.channelRoom(dto.channelId))
    .emit('typing.stop', typingPayload);
  this.typingTimeouts.delete(this.typingKey(dto.channelId, user.id));
}, 4000);
```

The client repeats `typing.start` every 2.5 seconds while the person keeps typing, just under the 4-second timeout, so the indicator stays on while they type and disappears on its own if they vanish. Sending the message also stops it instantly. The UI handles one, two or many people: "X is typing", "X and Y are typing", "3 people are typing".

## Loading history with cursor pagination

Chat history is paginated with a **cursor**, the ID of the oldest message already loaded, rather than page numbers:

```ts
...(input.cursor
  ? {
      cursor: { id: input.cursor },
      skip: 1,
    }
  : {}),
take: input.limit,
orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
```

Page numbers break in a live chat: if three new messages arrive while you scroll up, "page 2" shifts and you see duplicates. A cursor always means "messages older than this one", no matter what arrives in between. Pages hold 30 messages by default.

## Keeping the frontend in sync

On the frontend, **TanStack Query** owns all server data. When a socket event arrives, I don't refetch anything. I write the change straight into the query cache with `setQueryData`, so the message appears instantly and every component using that data updates together.

There's one subtle case: when I send a message, I get it back twice, once from my own POST response and once from the socket broadcast. Both paths go through the same helper, which inserts **by message ID**, so the second copy is ignored instead of showing up as a duplicate.

## Unread counts

Instead of tracking "read" per message, each channel membership stores a `lastReadAt` timestamp. The unread count is simply the number of messages newer than it. Opening a channel moves the timestamp forward. It's cheap to store and easy to reason about, and it's how most chat apps handle unread badges.

## Accounts and security

TeamFlow already has the full account side: email verification before first login, password reset, sign-in with **Google and GitHub**, a list of active sessions you can sign out of, and **two-factor authentication** with an authenticator app and backup codes. Refresh tokens rotate on every use and are stored only as hashes. Login, registration and 2FA checks are **rate limited in Redis**.

## What's next

This is very much a work in progress. On my list, roughly in order:

1. **Threads, reactions and direct messages.** The interface for them is designed; the backend models and endpoints are next.
2. **Presence.** Showing who's online needs connection tracking on the socket, not just a status field.
3. **Scaling the socket server.** Today it runs as a single instance. Adding the Socket.IO **Redis adapter** will let several servers share rooms, and typing state will need to move out of process memory with it.
4. **Search, notifications and file storage** in S3 instead of local disk.
5. **AI features.** The plan is things like summarising a busy channel you missed, or asking questions about past conversations.
6. **Hardening and tests** before anyone uses it for real: shorter-lived access tokens, stricter upload rules, and proper test coverage.

## Takeaways so far

- Write messages over REST, broadcast over WebSockets. Each part stays simple and testable.
- Only broadcast after the database write succeeds.
- Authenticate the socket on connect, and check membership before letting anyone into a room.
- Give every "temporary" real-time state, like typing, a server-side timeout.
- Use cursor pagination for anything live.

I'll write follow-ups as threads, presence and the AI features land. The code is on GitHub: [teamflow-backend](https://github.com/subhashio/teamflow-backend) and [teamflow-frontend](https://github.com/subhashio/teamflow-frontend).
