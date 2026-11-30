# API Endpoints

Shortcut: keep a high-level overview and link to the auto-generated docs at `http://localhost:8000/redoc`.

## Overview

- Lost/Found item reporting and listing
- Claims (submit, approve, reject, return)
- User authentication (JWT-based)
- Admin metrics and management

## Quick Reference

| Endpoint | Method | Scope |
|----------|--------|-------|
| `/` | GET | Health (no auth) |
| `/api/auth/login` | POST | Authenticate (form) |
| `/api/auth/register` | POST | Create user (no auth) |
| `/api/auth/me` | GET | Current user profile |
| `/api/auth/me` | PATCH | Update profile |
| `/api/auth/users/{id}` | GET | User by ID (admin/staff) |
| `/api/auth/users` | GET | Batch users by IDs (admin/staff) |
| `/api/items` | GET | List items (no auth) |
| `/api/items` | POST | Report lost or found (auth) |
| `/api/items/ai-search` | POST | Find similar items (auth, image+text) |
| `/api/items/{id}` | GET | Item details (no auth) |
| `/api/items/{id}` | DELETE | Delete own item (auth) |
| `/api/claims` | GET | List my claims (auth) |
| `/api/claims` | POST | Submit claim (auth) |
| `/api/claims/{id}` | GET | Claim details (auth) |
| `/api/claims/me` | GET | My claim history (auth) |
| `/api/claims/{id}/approve` | PATCH | Approve claim (admin/staff) |
| `/api/claims/{id}/reject` | PATCH | Reject claim (admin/staff) |
| `/api/claims/{id}/return` | PATCH | Return item (admin/staff) |
| `/api/admin/stats` | GET | System stats (admin/staff) |
| `/api/admin/claims/pending` | GET | Pending claims (admin/staff) |
| `/api/admin/matches/top` | GET | Top matches (admin/staff) |
| `/uploads/{file_id}.{ext}` | GET | Uploaded images (no auth) |

For the complete interactive OpenAPI spec, see [Swagger UI](http://localhost:8000/docs) or [ReDoc](http://localhost:8000/redoc).