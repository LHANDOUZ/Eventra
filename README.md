# Eventra

Eventra is a NestJS REST API for managing events, ticket categories and reservations. It uses MongoDB through Mongoose and includes Docker Compose files for local development.

## Project structure

```text
src/
  main.ts                    # Starts the app and enables request validation
  app.module.ts              # Connects configuration, MongoDB and feature modules
  app.controller.ts          # Root route
  app.service.ts             # Root route service
  events/
    event.module.ts          # Registers the event feature and its model
    event.controller.ts      # Event HTTP routes
    event.service.ts         # Event database operations
    event.schema.ts          # Event and embedded ticket category schemas
    dto/                     # Create, update and list query validation
  reservations/
    reservation.module.ts    # Registers reservation and event models
    reservation.controller.ts  # Reservation HTTP routes
    reservation.service.ts   # Reservation and stock operations
    reservation.schema.ts    # Reservation fields and status
    dto/                     # Reservation request validation
  utils/interfaces/          # Shared response and pagination types
test/                        # End-to-end test
```

## What is implemented

- Events have a title, description, location, start and end dates, and ticket categories.
- Each ticket category has a price, capacity and available stock.
- Reservations reference an event and a ticket category and store a quantity and status.
- Controllers handle HTTP requests, services perform database operations, and schemas define stored documents.
- DTOs validate incoming requests. The global validation pipe also rejects unknown fields.

## Run locally

Install the dependencies with `npm ci`. Set `MONGODB_URI` to the connection string for your MongoDB instance and optionally set `PORT` (defaults to 3000). Then run

```bash
npm run start:dev
```

For Docker Compose, the backend and MongoDB services are defined in `compose.yml`. Compose reads its variable substitutions from the shell or the project `.env` file, while the backend also loads `.docker.env`. Ensure `PORT` is set for the published port and that the backend receives `MONGODB_URI`. Inside Compose, the MongoDB service hostname is `mongodb`.

```bash
docker compose up --build
```

The current Compose file references MongoDB environment variables and a persistent volume named `mongodb_data`. Environment files may contain credentials. Keep their values private.

## API routes

| Method | Route | Purpose |
| --- | --- | --- |
| GET | `/` | Root response |
| GET | `/events` | List events |
| GET | `/events/:id` | Get an event |
| POST | `/events` | Create an event |
| PATCH | `/events/:id` | Update an event |
| DELETE | `/events/:id` | Delete an event |
| GET | `/reservations` | List reservations |
| GET | `/reservations/:id` | Get a reservation |
| POST | `/reservations` | Create a reservation |
| PATCH | `/reservations/:id/cancel` | Cancel a reservation |

Event listing accepts `page`, `limit`, `search`, `startsAt` and `endsAt` query parameters. The default page and limit are 1 and 10.

Example event request body

```json
{
  "title": "Tech meetup",
  "description": "A local developer meetup",
  "location": "Casablanca",
  "startsAt": "2027-03-10T17:00:00Z",
  "endsAt": "2027-03-10T19:00:00Z",
  "ticketCategories": [
    { "title": "General", "price": 50, "capacity": 100, "availableStock": 100 }
  ]
}
```

A reservation request takes the event and embedded ticket category IDs returned by the API and a positive integer quantity.

```json
{
  "event": "<event ID>",
  "ticketCategory": "<ticket category ID>",
  "quantity": 2
}
```

## MongoDB data

The application currently defines event and reservation documents. It has no application user schema or user endpoint.

## Checks

```bash
npm test
npm run test:e2e
npm run lint
npm run build
```

## Current implementation notes

Pagination totals currently come from the returned page. Reservation creation uses a transaction and checks the requested quantity. Cancellation still needs transaction session handling and protection against repeated cancellation before relying on inventory totals.

## Tests

Jest runs the TypeScript tests after compilation. The unit tests mock Mongoose models. Supertest exercises the event controller with a mocked model and does not require MongoDB. Run `npm test` for all tests or `npm run test:e2e` for the HTTP tests only.


