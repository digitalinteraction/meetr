# Architecture

Meetr is made up of a frontend web app and a backend server which stores data in Postgres and sends emails via SendGrid.

## Backend server

The server is a Node.js application the provides HTTP endpoints for the web app.
It uses redis as a cache and stores things in a postgres database.

### Database

These are the models that are persisted in the database.
The tables are managed by numbered migrations in [server/migrations](./server/migrations/),
the composite types are defined in [server/types.ts](./server/types.ts)
and "Table" definitions in [server/database.ts](./server/database.ts) are used to build SQL queries.

```
Taxonomy { id, created, name, icon }
Label { id, created, name, icon, taxonomy_id }
User { id, created, email, avatar_url, name, role, bio, match_token, password }
Event { id, created, slug, hero_url, name, location, organiser, content, questions, metadata, start_time, end_time }
EventLabel { id, created, event_id, label_id }
Attendance { id, created, user_id, event_id, answers }
Connection { id, created, user_id, target_id, kind, metadata, event_id }
```

**events.questions** configures the questions attendees are asked:

```json
[
  { "type": "string", "id": "mystery", "label": "Interesting fact" },
  {
    "type": "label",
    "taxonomy_id": 1,
    "multiple": false,
    "id": "category",
    "label": "Category"
  },
  {
    "type": "label",
    "taxonomy_id": 2,
    "multiple": true,
    "id": "themes",
    "label": "Themes"
  }
]
```

**events.metadata** configures which answers are shown on profiles and how matching is performed:

```json
{
  "profile_fields": ["category", "mystery", "themes"],
  "match_fields": ["category"]
}
```

### HTTP API

These are the HTTP routes of the server

```
GET   /
GET   /healthz

GET   /content/{slug}
GET   /taxonomies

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

## Frontend web app

The frontend web app is a Vue.js client-side website the users user in their browser
that performs actions throught the HTTP API.
