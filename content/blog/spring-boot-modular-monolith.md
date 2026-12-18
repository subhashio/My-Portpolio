---
title: "Spring Boot Modular Monolith: Why I Skipped Microservices"
description: How I structured a Spring Boot 3 modular monolith with session auth, Redis caching, Flyway and audit logs, and the trade-offs I'd fix next.
date: 2026-12-18
tags: Spring Boot, Java, Architecture, PostgreSQL, Redis
---

Every backend I start faces the same early question: one service or many? For my [Spring Boot modular monolith boilerplate](https://github.com/subhashio/springboot-modular-monolith-boilerplate) I chose a **modular monolith**: one deployable Spring Boot 3 application, split inside into feature modules with clear layers. This post walks through how it is structured, the decisions behind it, and the parts I would still improve.

## Why a modular monolith instead of microservices

Microservices solve real problems: independent deployments, independent scaling, separate teams owning separate services. But they also bring network calls between every feature, distributed transactions, service discovery, and an operations bill that a new product rarely needs.

I wrote the decision down as an architecture decision record (ADR) in the repo. The two alternatives I rejected were a layer-first structure across the whole app (one big `controller/`, `service/`, `repository/` split) and **microservices from day one**. The trade-off I accepted:

- **Pros:** simpler deployment, strong internal boundaries, easier incremental evolution.
- **Cons:** it needs discipline to prevent cross-module coupling, and a large module can still turn into a monolith internally.

In short: start with one deployable app, but organise it so a module *could* be pulled out later if the product ever needs that.

## The module structure

The code lives in feature modules under `modules/`, with shared concerns in `common/` and `config/`:

```text
com.starterpack.backend
├── config/        security filter chain, OpenAPI groups, typed properties
├── common/        errors, request logging, rate limiting, paged responses
└── modules/
    ├── auth/      login, sessions, verification, password reset
    ├── users/     users, roles, permissions
    ├── audit/     audit log + retention job
    ├── upload/    file uploads behind a storage interface
    └── mobile/    mobile-facing API over auth, users and audit
```

Each module uses the same four layers, and the dependency direction is fixed: `api → application → domain → infrastructure`.

- **api**: controllers and DTOs. Entities never leave the module through the API.
- **application**: services with the business logic, plus *port* interfaces.
- **domain**: JPA entities and enums.
- **infrastructure**: repositories and adapters for Redis, SMTP and storage.

## Ports keep infrastructure swappable

Anything that touches the outside world sits behind an interface owned by the application layer. The session cache is a good example:

```java
public interface AuthSessionCachePort {
    Optional<CachedAuthContext> findBySessionToken(String sessionToken);

    Optional<CachedRefreshRef> findByRefreshToken(String refreshToken);

    void cacheSession(Session session);

    void evictSession(String sessionToken, String refreshToken, UUID userId);

    void evictAllUserSessions(UUID userId);
}
```

The Redis implementation lives in `infrastructure`. Email sending, the verification resend throttle, the user list cache and file storage follow the same pattern. Uploads go to local disk today, but because they sit behind a `MediaStorage` interface, moving to S3 or MinIO is an adapter change, not a rewrite.

## Session cookies instead of JWT

I deliberately did **not** use JWT access tokens here. Login creates an opaque, random session token (24 bytes from `SecureRandom`) stored in a Postgres `sessions` table and sent as an HTTP cookie. There are two cookies: a short-lived session cookie (15 minutes) and a refresh cookie (7 days). Refreshing deletes the old session and creates a new one, so refresh tokens rotate.

The reason is **revocation**. With a stateless JWT, a token stays valid until it expires, even if you change the user's permissions. With server-side sessions, I can kill access immediately. When an admin changes a role's permissions, every session of every user with that role is revoked:

```java
private void revokeRoleSessions(Integer roleId) {
    List<UUID> userIds = userRepository.findIdsByRoleId(roleId);
    sessionRepository.deleteByUserRoleId(roleId);
    userIds.forEach(authSessionCache::evictAllUserSessions);
}
```

Changing or resetting a password does the same for that user. Users can also list their sessions and sign out of one device or all of them.

Permissions are checked per endpoint with Spring Security method security, for example `@PreAuthorize("hasAuthority('users:read')")`. Roles and permissions live in the database, so they can be changed without a deploy.

## Redis as a cache, never the source of truth

Looking up a session in Postgres on every request would be wasteful, so sessions are cached in Redis. The important rule: **Postgres is the source of truth, Redis is only a cache.** The authentication filter tries Redis first, falls back to the database, then re-fills the cache:

```java
authSessionCache.findBySessionToken(token)
        .ifPresentOrElse(
                cached -> authenticate(cached, request),
                () -> sessionRepository.findByTokenAndExpiresAtAfter(token, OffsetDateTime.now())
                        .ifPresent(session -> {
                            authSessionCache.cacheSession(session);
                            authenticate(session, request);
                        })
        );
```

Every Redis call is wrapped so that if Redis goes down, the app logs a warning and keeps working from the database. It gets slower, but nobody gets logged out. This behaviour is covered by tests for both the cache hit and the cache miss path.

## Flyway owns the database schema

Hibernate is set to `ddl-auto: validate`, so it never changes the schema on its own. **Flyway migrations are the only way the schema changes**, and they are numbered and named per module (`V1__auth_core_baseline.sql`, `V2__upload_module.sql`, `V3__audit_logs.sql`). If an entity and the database disagree, the app refuses to start instead of drifting quietly.

## Audit logs that survive a rollback

Security-relevant actions (logins, role changes, account deletions) are written to an `audit_logs` table with the actor, action, result, IP, user agent and request ID. The audit write runs in its **own transaction**:

```java
@Transactional(propagation = Propagation.REQUIRES_NEW)
public void record(AuditEvent event) {
    try {
        // build the row from the event and the current request
        auditLogRepository.save(row);
    } catch (RuntimeException ex) {
        logger.warn("AUDIT_WRITE_FAILED action={} message={}", event.action(), ex.getMessage());
    }
}
```

`REQUIRES_NEW` means a failed login is still recorded even when the surrounding transaction rolls back, and the `try/catch` means a broken audit write can never break the actual operation. A scheduled job deletes logs older than 90 days in batches of 5,000, so each delete stays small.

## Rate limiting with one annotation

Sensitive endpoints such as login, register, refresh and password reset are protected with a custom `@RateLimited("policy")` annotation. The policies live in configuration, for example login allows 5 attempts per minute per IP and route, then blocks for 10 minutes. Counters live in Redis, so the limits hold across multiple app instances.

## What I would improve next

A boilerplate is only useful if it is honest about its gaps. These are the ones I know about:

1. **Module boundaries are enforced by convention only.** Nothing stops `auth` from importing `users` repositories directly, and right now it does, in both directions. The next step is adding [Spring Modulith](https://spring.io/projects/spring-modulith) or ArchUnit tests so a boundary violation fails the build.
2. **Modules call each other synchronously.** RabbitMQ is running in Docker Compose but not used yet. Publishing domain events (for example "user registered") instead of direct calls would loosen the coupling and make extracting a service realistic.
3. **Email is sent inside the request.** Moving it to a queue with retries would keep slow SMTP servers from slowing down sign-up.
4. **Security hardening for production:** enable `secure` cookies, add CSRF protection for the cookie-based flow, store session tokens hashed (verification tokens already are), and only trust `X-Forwarded-For` behind a known proxy.

## Takeaways

- A modular monolith gives you most of the structure of microservices with none of the network and deployment cost. Start there, and split only when you have a real reason.
- Put infrastructure behind ports owned by your application layer. Swapping Redis, SMTP or storage later becomes cheap.
- If you need instant revocation, server-side sessions with a Redis cache are simpler and safer than fighting JWT expiry.
- Boundaries you don't test will erode. Write them down in ADRs, then enforce them in the build.

The full code is on GitHub: [springboot-modular-monolith-boilerplate](https://github.com/subhashio/springboot-modular-monolith-boilerplate). It comes with Docker Compose for Postgres, Redis, RabbitMQ and Mailpit, plus Scalar API docs for the admin and mobile APIs.
