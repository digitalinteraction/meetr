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
