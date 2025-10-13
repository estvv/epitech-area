# 🌐 AREA Backend API – Routes Summary

## 🛠 System
| Method | Endpoint         | Auth | Description                    |
|--------|------------------|------|--------------------------------|
| GET    | `/about.json`    | No   | Returns the about.json schema. |
| GET    | `/health`        | No   | Liveness probe.                |
| GET    | `/ready`         | No   | Readiness probe.               |
| GET    | `/time`          | No   | Server time (epoch).           |
| GET    | `/version`       | No   | API version and build info.    |

---

## 🔑 Authentication
| Method | Endpoint                               | Auth | Description                          |
|--------|----------------------------------------|------|--------------------------------------|
| POST   | `/auth/register`                       | No   | Register with login/password.        |
| POST   | `/auth/login`                          | No   | Authenticate with login/password.    |
| POST   | `/auth/logout`                         | Yes  | Logout current session.              |
| POST   | `/auth/confirm`                        | No   | Confirm account registration.        |
| GET    | `/auth/oauth2/{provider}/start`        | No   | Start OAuth2 flow (redirect).        |
| POST   | `/auth/oauth2/{provider}/callback`     | No   | Handle OAuth2 callback.              |
| POST   | `/auth/password/forgot`                | No   | Start password reset flow.           |
| POST   | `/auth/password/reset`                 | No   | Complete password reset with token.  |

---

## 👤 Users
| Method | Endpoint             | Auth | Description                       |
|--------|----------------------|------|-----------------------------------|
| GET    | `/users/me`          | Yes  | Get current user profile.         |
| PUT    | `/users/me`          | Yes  | Update current user profile.      |
| GET    | `/users/me/services` | Yes  | List services linked to the user. |

---

## 🧩 Services
| Method | Endpoint                                     | Auth | Description                                |
|--------|----------------------------------------------|------|--------------------------------------------|
| GET    | `/services`                                  | No   | List all available services.               |
| GET    | `/services/{service}`                        | No   | Get details of a service.                  |
| GET    | `/services/{service}/actions`                | No   | List actions of a service.                 |
| GET    | `/services/{service}/reactions`              | No   | List reactions of a service.               |
| GET    | `/services/{service}/schema/action/{type}`   | No   | JSON schema for an action type (output).   |
| GET    | `/services/{service}/schema/reaction/{type}` | No   | JSON schema for an reaction type (output). |

---

## 🔁 AREAs
| Method | Endpoint                             | Auth | Description                         |
|--------|--------------------------------------|------|-------------------------------------|
| GET    | `/areas`                             | Yes  | List all my AREAs.                  |
| POST   | `/areas`                             | Yes  | Create a new AREA.                  |
| GET    | `/areas/{id}`                        | Yes  | Get details of an AREA.             |
| PUT    | `/areas/{id}`                        | Yes  | Update an AREA.                     |
| DELETE | `/areas/{id}`                        | Yes  | Delete an AREA.                     |
| POST   | `/areas/{id}/enable`                 | Yes  | Enable an AREA.                     |
| POST   | `/areas/{id}/disable`                | Yes  | Disable an AREA.                    |
| GET    | `/areas/{id}/actions`                | Yes  | List actions of an AREA.            |
| POST   | `/areas/{id}/actions`                | Yes  | Add an action to an AREA.           |
| GET    | `/areas/{id}/actions/{actionId}`     | Yes  | Get details of an action.           |
| PUT    | `/areas/{id}/actions/{actionId}`     | Yes  | Update an action.                   |
| DELETE | `/areas/{id}/actions/{actionId}`     | Yes  | Delete an action.                   |
| GET    | `/areas/{id}/reactions`              | Yes  | List reactions of an AREA.          |
| POST   | `/areas/{id}/reactions`              | Yes  | Add a reaction to an AREA.          |
| GET    | `/areas/{id}/reactions/{reactionId}` | Yes  | Get details of a reaction.          |
| PUT    | `/areas/{id}/reactions/{reactionId}` | Yes  | Update a reaction.                  |
| DELETE | `/areas/{id}/reactions/{reactionId}` | Yes  | Delete a reaction.                  |

---

## 🧪 Unit Tests
| Method | Endpoint                                        | Auth | Description         |
|--------|-------------------------------------------------|------|--------------------|
| POST   | `/trigger/action/:actionId`                     | No   | Trigger an action  |
| POST   | `/trigger/reaction/:reactionId`                 | No   | Trigger a reaction |

---
