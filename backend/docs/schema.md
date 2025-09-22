# 🌐 AREA Backend API – Schemas Overview

## 📂 Database Tables
| Table        | Required Fields                  | Fields and Types                                                                 |
|--------------|----------------------------------|----------------------------------------------------------------------------------|
| **User**     | id, name, email, password                         | `id`: Id<br>`name`: string (minLength:1)<br>`email`: string<br>`password`: string                                          |
| **Service**  | id, name                         | `id`: Id<br>`name`: string (minLength:1)                                         |
| **Key**      | user_id, service_id, api_key, expires_at, refresh_key    | `user_id`: Id<br>`service_id`: Id<br>`api_key`: string (minLength:1)<br>`expires_at`: date <br>`refresh_key`: string             |
| **Area**     | id, user_id, name, is_enabled    | `id`: Id<br>`user_id`: Id<br>`name`: string (minLength:1)<br>`is_enabled`: boolean<br>`last_executed`: Timestamp |
| **Action**   | id, type, service_id, workflow_id, output | `id`: Id<br>`type`: string (minLength:1)<br>`service_id`: Id<br>`workflow_id`: integer<br>`output`: object |
| **Reaction** | id, type, service_id, workflow_id, input  | `id`: Id<br>`type`: string (minLength:1)<br>`service_id`: Id<br>`workflow_id`: integer<br>`input`: object |

---

## 📤 API-Level DTOs (Data Transfert Object)

| DTO               | Related Table | Description                                   |
|-------------------|---------------|-----------------------------------------------|
| **UserCreate**    | User          | For user registration.                        |
| **UserUpdate**    | User          | For updating user profile.                    |
| **ServiceCreate** | Service       | For creating a service.                       |
| **ServiceUpdate** | Service       | For updating a service.                       |
| **KeyCreate**     | Key           | For creating a key link between user/service. |
| **AreaCreate**    | Area          | For creating a workflow AREA.                 |
| **AreaUpdate**    | Area          | For updating a workflow AREA.                 |
| **ActionCreate**  | Action        | For creating an action.                       |
| **ReactionCreate**| Reaction      | For creating a reaction.                      |

---

## 🧰 Utils
| Name          | Type    |
|---------------|---------|
| **id**        | integer |
| **timestamp** | string  |
| **error**     | object  |
