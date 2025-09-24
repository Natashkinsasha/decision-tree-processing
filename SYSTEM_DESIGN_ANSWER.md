# Multi-Tenant SaaS Design (gPlatform → SaaS)

## 1) Multi-domain support
- Add a **Tenant** entity linked to a domain.
- Resolve `tenantId` from the `Host` header and process the request in that tenant’s context.
- **Developer convenience:** store `tenantId` in request context using **AsyncLocalStorage**.
    - In NestJS, use **nestjs-cls** — a simple way to safely keep `tenantId` throughout the request lifecycle.

---

## 2) User model
- Add `tenant_id` to `users`.
- Enforce uniqueness on **`(tenant_id, email)`** (or model `users + tenant_users`).
- Filter all data queries by `tenant_id`.
- **Practice:** at the start of a handler, read `tenantId` from CLS/ALS instead of passing it manually through all layers.

---

## 3) Authentication & Security
- Issue tokens (JWT/session) with **`tenant_id`**.
- On every request, verify: `tenant_id (from token)` == `tenantId (from domain)`.
    - Mismatch → `401 / 403`.
- **Technique:** store decoded claims and `tenantId` in CLS (AsyncLocalStorage) for centralized authorization and auditing.

---