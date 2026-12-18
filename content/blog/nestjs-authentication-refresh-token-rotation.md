---
title: "NestJS Authentication: Refresh Token Rotation, Reuse Detection and 2FA"
description: How I built auth in NestJS with short-lived JWTs, hashed rotating refresh tokens, reuse detection, argon2id, TOTP 2FA and Redis rate limiting.
date: 2026-11-19
tags: NestJS, Authentication, Security, PostgreSQL, Redis
---

Authentication is the part of a backend I never want to rebuild from scratch, so I turned mine into a reusable [NestJS auth starter pack](https://github.com/subhashio/nest-auth-starter-pack). It handles registration, login, refresh tokens, email verification, password reset, Google sign-in and two-factor authentication for a mobile API and an admin API.

This post explains the design choices that matter most: how tokens work, how stolen refresh tokens get caught, and what is stored (and never stored) in the database.

## The stack

- **NestJS 11** in a pnpm + Turborepo monorepo, with shared packages for the database, Redis, queues and email.
- **PostgreSQL 18** with **Drizzle** for the schema and migrations, and raw parameterised SQL in the repositories.
- **Redis** for rate limiting and **BullMQ** for sending emails in the background.
- **Scalar** API docs generated from `@nestjs/swagger`, one document for the mobile API and one for the admin API.

## Short-lived JWTs, long-lived opaque refresh tokens

The classic trade-off with JWTs: long-lived tokens are convenient but impossible to revoke, short-lived tokens are safe but force users to log in all the time. The usual answer is two tokens, and that's what I use, with one twist.

- **Access token:** a JWT that expires after 15 minutes. It carries only the user id, the session id and its type.
- **Refresh token:** *not* a JWT. It's 48 random bytes, and the database only ever stores its **SHA-256 hash**, in a `sessions` table.

```ts
export function generateOpaqueToken(size = 48): string {
  return randomBytes(size).toString('base64url');
}

export function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
```

If the database leaks, the attacker gets hashes they can't use. The real refresh token only ever exists on the user's device.

## The twist: access tokens are checked against the session

Most JWT setups trust the token until it expires. Mine doesn't. Because each access token carries its session id (`sid`), the guard checks on every request that the session still exists, hasn't been revoked and that the user is still active:

```ts
const session = await this.authSessionsRepository.findActiveSessionById(payload.sid);

if (!session || session.userId !== payload.sub) {
  throw new InvalidAccessTokenSessionError();
}

if (session.revokedAt) {
  throw new RevokedAccessTokenSessionError();
}
```

The result: logging out, banning a user or changing a password takes effect **immediately**, not 15 minutes later. Roles are loaded from the database too, so a role change applies on the next request. The cost is a few database queries per request, which is a trade I'm happy to make for an auth system. A Redis cache in front of these lookups is the obvious next optimisation.

## Refresh token rotation with reuse detection

Every refresh **rotates** the token: the old session row is revoked and a new one is created. All sessions created from the same login share a `token_family`.

That family is what catches stolen tokens. A refresh token should only ever be used once. If a token that was already rotated shows up again, either the real user or an attacker is replaying an old copy, and there's no way to know which. So the safe move is to **revoke the entire family**:

```ts
if (sessionRecord.revokedAt) {
  await this.authSessionsRepository.revokeSessionsByTokenFamily(
    sessionRecord.tokenFamily,
    now,
    'REFRESH_TOKEN_REUSE_DETECTED',
  );
  throw new RefreshTokenInactiveError();
}
```

Both the attacker and the real user get logged out. The real user logs in again; the attacker is locked out. Every revocation also records a reason (`ROTATED`, `USER_LOGOUT`, `PASSWORD_CHANGED`, `REFRESH_TOKEN_REUSE_DETECTED`), which makes debugging and auditing much easier.

## Passwords with argon2id

Passwords are hashed with **argon2id**, the current recommended choice, with explicit parameters instead of library defaults:

```ts
const PASSWORD_HASH_OPTIONS: argon2.Options & { raw?: false } = {
  type: argon2.argon2id,
  memoryCost: 19456,
  timeCost: 2,
  parallelism: 1,
};
```

19 MiB of memory and two iterations matches the OWASP minimum for argon2id. Registration also enforces 8 to 72 characters with upper case, lower case, a digit and a symbol.

## Nothing secret in plaintext

A simple rule kept the design honest: **if the database leaked tomorrow, nothing in it should log anyone in.**

| Secret | How it's stored |
|---|---|
| Passwords | argon2id hash |
| Refresh tokens | SHA-256 hash |
| Email verification OTPs and links | SHA-256 hash |
| Password reset OTPs | SHA-256 hash |
| 2FA backup codes | SHA-256 hash |
| TOTP secrets | AES-256-GCM encrypted, with a separate key |

OTPs expire after 5 minutes, verification links after 30, and issuing a new code revokes the previous one.

## Two-factor authentication with TOTP

2FA works with any authenticator app (Google Authenticator, 1Password and so on). Setup happens in two steps so a typo can't lock anyone out: the secret is stored as *pending* until the user proves it works by entering a valid code. Then 2FA is switched on and six one-time backup codes are generated.

When 2FA is on, a correct password doesn't return tokens. It returns a short-lived **challenge token** instead, valid for 5 minutes. Only after a valid TOTP or backup code does the user get a real session. Every JWT carries a `typ` claim (`access` or `two_factor_challenge`) and every check verifies it, so a challenge token can never be used as an access token.

## Google sign-in without account takeover

Google sign-in verifies the ID token, requires a verified email and creates the account if it's new. The interesting case is an **existing** email that was registered with a password. Automatically linking it would let anyone who controls a Google account with that address take over the account. So it's refused: the user must log in normally and then link Google explicitly, and the emails must match.

## Rate limiting that works across servers

Login, registration, password reset and the 2FA endpoints are rate limited with `@nestjs/throttler`, but the counters live in **Redis**, so limits hold even with several API instances behind a load balancer. The storage is a sliding window implemented as a single Lua script, so checking and counting happen atomically. The strictest policy allows 5 attempts per 5 minutes.

## Emails off the request path

Welcome emails, verification codes and password reset codes go through a **BullMQ** queue with 3 attempts and exponential backoff. A slow or failing SMTP server never slows down registration, and a temporary failure is retried automatically.

## What I'd still improve

No starter is finished. These are the gaps I know about:

1. **Fine-grained permissions are scaffolded, not enforced.** The tables, a `Permission` type and a `@Permissions()` decorator exist, but today only the `admin` role is checked. Wiring a permissions guard is next.
2. **Admin login doesn't require 2FA yet**, even though mobile users can use it. Admin accounts need it most.
3. **Rotation should be atomic.** Refresh reads the session and then revokes it in two steps. A conditional `UPDATE ... WHERE revoked_at IS NULL` would stop two simultaneous refreshes from both succeeding.
4. **Hardening for production:** add Helmet and an explicit CORS policy, only trust `X-Forwarded-For` behind a known proxy, protect the Bull Board queue dashboard, and give the same response for known and unknown emails on password reset so accounts can't be enumerated.

## Takeaways

- Pair a short-lived JWT with an opaque, hashed refresh token, and put a session id in the JWT so you can revoke access instantly.
- Rotate refresh tokens and group them in families. Reuse of an old token is your signal that one was stolen.
- Store hashes, not secrets. Encrypt what you must be able to read back, like TOTP secrets.
- Don't auto-link social logins to existing accounts by email.

The code is on GitHub: [nest-auth-starter-pack](https://github.com/subhashio/nest-auth-starter-pack). Clone it, copy `.env.example`, start Postgres, Redis and Mailpit with Docker Compose, run the migrations and you have a working auth API.
