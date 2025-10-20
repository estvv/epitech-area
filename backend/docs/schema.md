# 🌐 AREA Backend API – Schemas Overview

## 📂 Database Tables
| Table        | Required Fields                  | Fields and Types                                                                 |
|--------------|----------------------------------|----------------------------------------------------------------------------------|
| **User**     | id, name, email, password                         | `id`: number (primary key)<br>`name`: string<br>`email`: string<br>`password`: string |
| **Service**  | code, name                         | `code`: string (primary key)<br>`name`: string |
| **Key**      | id, user_id, service_id, api_key, expires_at, refresh_key, status    | `id`: number (primary key)<br>`user_id`: number (foreign key)<br>`service_code`: string (foreign key)<br>`api_key`: string<br>`expires_at`: date <br>`refresh_key`: string<br>`status`: bool |
| **Area**     | id, user_id, name, description, is_enabled | `id`: number (primary key)<br>`user_id`: number (User foreign key)<br>`name`: string<br>`is_enabled`: boolean |
| **Action**   | id, area_id, action_code, payload | `id`: number (primary key)<br>`area_id`: number (foreign key Area) <br>`action_code`: string (foreign key ActionCatalog) <br>`payload`: object |
| **ActionCatalog**   | code, service_code, description, payload_schema, result_schema | `code`: string (primary key)<br>`service_code`: string (foreign key Service) <br>`description`: string<br>`payload_schema`: object<br> `result_schema`: object |
| **Reaction** | id, area_id, reaction_code, payload | `id`: number (primary key)<br>`area_id`: number (foreign key Area) <br>`reaction_code`: string (foreign key ReactionCatalog)<br>`payload`: object |
| **ReactionCatalog**   | code, service_code, description, payload_schema, result_schema | `code`: string (primary key)<br>`service_code`: string (foreign key Service) <br>`description`: string<br>`payload_schema`: object<br> `result_schema`: object |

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
