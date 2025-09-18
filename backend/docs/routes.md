# 🌐 AREA Backend API – Routes Summary

## 🛠 System
| Method | Endpoint         | Auth | Description                    |
|--------|------------------|------|--------------------------------|
| GET    | `/about.json`    | No   | Returns the about.json schema. |
| GET    | `/health`        | No   | Liveness probe.                |
| GET    | `/ready`         | No   | Readiness probe.               |
| GET    | `/time`          | No   | Server time (epoch).           |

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

---

## 👤 User
| Method | Endpoint             | Auth | Description                       |
|--------|----------------------|------|-----------------------------------|
| GET    | `/users/me`          | Yes  | Get current user profile.         |
| PUT    | `/users/me`          | Yes  | Update current user profile.      |
| GET    | `/users/me/services` | Yes  | List services linked to the user. |

---

## 🧩 Services
| Method | Endpoint                        | Auth | Description                  |
|--------|---------------------------------|------|------------------------------|
| GET    | `/services`                     | No   | List all available services. |
| GET    | `/services/{service}`           | No   | Get details of a service.    |
| GET    | `/services/{service}/actions`   | No   | List actions of a service.   |
| GET    | `/services/{service}/reactions` | No   | List reactions of a service. |

---

## 🔁 AREAs
| Method | Endpoint              | Auth | Description               |
|--------|-----------------------|------|---------------------------|
| GET    | `/areas`              | Yes  | List all my AREAs.        |
| POST   | `/areas`              | Yes  | Create a new AREA.        |
| GET    | `/areas/{id}`         | Yes  | Get details of an AREA.   |
| PUT    | `/areas/{id}`         | Yes  | Update an AREA.           |
| DELETE | `/areas/{id}`         | Yes  | Delete an AREA.           |
| POST   | `/areas/{id}/enable`  | Yes  | Enable an AREA.           |
| POST   | `/areas/{id}/disable` | Yes  | Disable an AREA.          |
