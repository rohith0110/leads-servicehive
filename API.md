# GigFlow API Documentation

**Base URL:** `/api/v1`

All responses use a consistent envelope.

**Success**
```json
{ "success": true, "message": "string", "data": { } }
```

**Error**
```json
{ "success": false, "message": "string", "errors": { "field": ["msg"] } }
```

Authenticated endpoints require an `Authorization: Bearer <token>` header.

---

## Auth

### POST `/auth/register`
Create an account. Returns a JWT.

**Body**
| Field    | Type   | Rules                              |
| -------- | ------ | ---------------------------------- |
| name     | string | 2–80 chars                         |
| email    | string | valid email, unique                |
| password | string | 6–72 chars                         |
| role     | enum   | `admin` \| `sales` (default sales) |

**201**
```json
{
  "success": true,
  "message": "Account created successfully",
  "data": {
    "user": { "id": "...", "name": "...", "email": "...", "role": "sales", "createdAt": "..." },
    "token": "jwt..."
  }
}
```
**409** – email already exists · **400** – validation failed

---

### POST `/auth/login`
**Body:** `{ "email": string, "password": string }`

**200** – same shape as register · **401** – invalid credentials

---

### GET `/auth/me`  🔒
Returns the authenticated user.

**200**
```json
{ "success": true, "message": "Profile fetched successfully", "data": { "user": { } } }
```

---

## Leads

> RBAC: **Admin** operates on all leads. **Sales** is scoped to leads they own.

### GET `/leads`  🔒
List leads with filtering, search, sorting and pagination.

**Query params**
| Param   | Type   | Default  | Notes                                   |
| ------- | ------ | -------- | --------------------------------------- |
| page    | number | 1        | 1-based                                 |
| limit   | number | 10       | max 100                                 |
| status  | enum   | –        | `New`\|`Contacted`\|`Qualified`\|`Lost` |
| source  | enum   | –        | `Website`\|`Instagram`\|`Referral`      |
| search  | string | –        | matches name OR email (case-insensitive)|
| sort    | enum   | `latest` | `latest` \| `oldest`                    |

**200**
```json
{
  "success": true,
  "message": "Leads fetched successfully",
  "data": {
    "items": [ { "id": "...", "name": "...", "email": "...", "status": "New",
                 "source": "Website", "notes": "", "owner": "...",
                 "createdAt": "...", "updatedAt": "..." } ],
    "meta": { "page": 1, "limit": 10, "total": 48, "totalPages": 5,
              "hasNextPage": true, "hasPrevPage": false }
  }
}
```

---

### POST `/leads`  🔒
**Body**
| Field  | Type   | Rules                         |
| ------ | ------ | ----------------------------- |
| name   | string | 2–120 chars                   |
| email  | string | valid email                   |
| status | enum   | optional, default `New`       |
| source | enum   | required                      |
| notes  | string | optional, ≤ 1000 chars        |

**201** → `{ data: { lead } }` · **400** validation

---

### GET `/leads/:id`  🔒
**200** → `{ data: { lead } }` · **404** not found / not owned

---

### PATCH `/leads/:id`  🔒
Partial update — any subset of the create fields (at least one).

**200** → `{ data: { lead } }` · **404** · **400**

---

### DELETE `/leads/:id`  🔒 **Admin only**
**200** → `{ data: { id } }` · **403** non-admin · **404**

---

### GET `/leads/export`  🔒
Returns a `text/csv` attachment of all leads matching the supplied
filters (same query params as `GET /leads`, minus pagination).

---

## Status Codes

| Code | Meaning                              |
| ---- | ------------------------------------ |
| 200  | OK                                   |
| 201  | Created                              |
| 400  | Validation / bad request             |
| 401  | Missing / invalid token              |
| 403  | Authenticated but not allowed (RBAC) |
| 404  | Resource not found                   |
| 409  | Conflict (duplicate email)           |
| 429  | Rate limited                         |
| 500  | Internal error                       |
