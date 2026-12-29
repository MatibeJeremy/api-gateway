# API Gateway

The single HTTP entry point for clients. A NestJS app that accepts requests, publishes work to Kafka and caches responses in Redis.

## Why it exists

- Clients talk HTTP to one address and never connect to Kafka or a database.
- Shared concerns such as validation, authentication and rate limiting live in one place.
- Services behind it can change without breaking clients.

Business rules belong in the services, not here.

## Architecture

```mermaid
flowchart LR
  C[Web and mobile clients] -- HTTP --> G[API Gateway]
  G <--> R[(Redis cache)]
  G -- events --> K[(Kafka)]
  K --> O[Orders Service]
  K <--> P[Payments Service]
  O --> DB[(PostgreSQL)]
```

## Endpoints

| Method | Path | Behaviour |
|---|---|---|
| POST | `/orders` | Passes a new order to the order service layer |
| GET | `/orders/:id` | Returns the cached order, or a placeholder |

`GET /orders/:id` checks the Redis key `order:<id>` and caches results for 10 seconds. The response includes `"source": "cache"` or `"api"`.

**Current limitation:** on a cache miss it returns `status: "unknown"`. It doesn't yet ask the Orders Service.

## Running it

```bash
npm ci
npm run start:dev
```

Requires Redis and Kafka.

| Variable | Example |
|---|---|
| `REDIS_URL` | `redis://localhost:6379` |
| `KAFKA_BROKERS` | `localhost:9092` |
| `PORT` | `3000` |

Give the gateway and each service different ports when running them on one machine.

## Try it

```bash
curl -i http://localhost:3000/orders/123
```

## Before production

- [ ] Authenticate users and check they may see the requested order
- [ ] Validate request bodies with a typed DTO and `ValidationPipe`
- [ ] Add rate limiting and request timeouts
- [ ] Fetch real order data on a cache miss, and don't cache placeholders
- [ ] Add a `/health` endpoint