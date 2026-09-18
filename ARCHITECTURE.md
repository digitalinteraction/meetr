# Architecture

Meetr is made up of a frontend web app and a backend server.

## Backend server

The server is a Node.js application the provides HTTP endpoints for the web app.
It uses redis as a cache and stores things in a postgres database.

These are the models that are persisted in the database

```
Taxonomy { id, created, name, icon }
Label { id, created, name, icon, taxonomy_id }
User { id, created, email, avatar_url, name, pronouns, bio, match_token, passwords }
Event { id, created, slug, hero_url, name, location, organiser, content, questions, metadata, start_time, end_time }
EventLabel { id, created, event_id, label_id }
EventProfile { id, created, user_id, event_id, answers }
Connection { id, created, kind, user_id, target_id, event_id, metadata }
UserLink { id, created, value, order }
EventProfileLink { id, created, profile_id, link_id }
```

Which are accessed through these routes

```
GET     /users/me
POST    /users/register
PATCH   /users/me
POST    /users/login
POST    /users/forgot
POST    /users/reset
POST    /users/logout

GET   /users/events
POST  /users/{match_token}/events
GET   /vcard/{match_token}/

POST    /events/{slug}/attendance
DELETE  /events/{slug}/attendance
POST    /events/{slug}/interest
DELETE  /events/{slug}/interest
POST    /match

GET   /events/{slug}/dashboard
```

**general**

| METHOD | PATH            | PARAMS | RESULT |
| ------ | --------------- | ------ | ------ |
| GET    | /               |        |        |
| GET    | /healthz        |        |        |
| GET    | /content/{slug} |        |        |
| GET    | /taxonomies     |        |        |

**auth**

```ts
interface UserLogin {
  email: string;
  password: string;
}
interface ForgotPassword {
  email: string;
}
interface ResetPassword {
  token: string;
  password: string;
}
interface UserInfo {
  user: User;
  profiles: EventProfile[];
  connections: Connection[];
  links: UserLink[];
}
interface UserInit {
  email: string;
  password: string;
  name: string;
  avatar: File;
  bio: File;
}
interface UserPatch {
  name?: string;
  avatar?: File;
  bio?: File;
}
interface PasswordChange {
  old_password: string;
  new_password: string;
}
interface EmailChange {
  email: string;
}
interface EmailConfirm {
  email: string;
  token: string;
}
```

| METHOD | PATH                    | PARAMS         | RESULT   |
| ------ | ----------------------- | -------------- | -------- |
| POST   | /users/login            | UserLogin      |          |
| POST   | /users/forgot           | ForgotPassword |          |
| POST   | /users/reset            | ResetPassword  |          |
| POST   | /users/logout           |                |          |
| GET    | /users/me               |                | UserInfo |
| POST   | /users/register         | UserInit       | User     |
| PATCH  | /users/me               | UserPatch      | User     |
| DEL    | /users/me               |                |          |
| POST   | /users/me/password      | PasswordChange |          |
| POST   | /users/me/password      | PasswordChange |          |
| POST   | /users/me/email         | EmailChange    |          |
| POST   | /users/me/email/{token} | EmailConfirm   |          |

**events**

TODO:

```ts
interface UserWithProfile {}
interface ProfileInit {}
```

| METHOD | PATH                  | PARAMS      | RESULT            |
| ------ | --------------------- | ----------- | ----------------- |
| GET    | /events               |             | Event[]           |
| GET    | /events/{slug}        |             | Event             |
| GET    | /events/{id}/profiles |             | UserWithProfile[] |
| PUT    | /events/{id}/profiles | ProfileInit |                   |
| DEL    | /events/{id}/profiles |             |                   |

**links**

| METHOD | PATH         | PARAMS    | RESULT     |
| ------ | ------------ | --------- | ---------- |
| GET    | /links       |           | UserLink[] |
| POST   | /links       | LinkInit  | UserLink   |
| PATCH  | /links/{id}  | LinkPatch |            |
| PUT    | /links/order | int[]     |            |

**connections**

| METHOD | PATH                                    | PARAMS           | RESULT         |
| ------ | --------------------------------------- | ---------------- | -------------- |
| GET    | /connections/me                         |                  | Connection[]   |
| GET    | /event/{event_id}/connections/{user_id} |                  | ConnectionInfo |
| PATCH  | /event/{event_id}/connections/{user_id} | ConnectionUpdate |                |
| POST   | /event/{event_id}/connections/{user_id} | ConnectionInit   |                |

## Frontend web app

The frontend web app is a Vue.js client-side website the users user in their browser
that performs actions throught the HTTP API.
