# SwiftParcel

SwiftParcel lets customers book and track parcels and lets delivery agents advance parcel status. The React/Vite frontend calls an Express REST API, which stores customers, hubs and parcels in MongoDB using Mongoose.

## Run locally

Use Node.js 24, npm, and a running MongoDB server or an Atlas database. From the repository root, open two terminals.

### Backend

~~~powershell
cd backend
npm ci
Copy-Item .env.example .env
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
~~~

Set `MONGO_URI` to the MongoDB connection URI and paste the generated value into `JWT_SECRET` in `backend/.env`. Leave `PORT` at 4000 for the default frontend setup.

~~~powershell
npm run seed
npm start
~~~

The seed command inserts three hubs, including one initially closed hub. The server can also start with `node server.js` from `backend`. The app ignores real `.env` files in Git.

### Frontend

~~~powershell
cd frontend
npm ci
Copy-Item .env.example .env
npm run dev
~~~

Open the URL printed by Vite. Create a customer account, book a parcel, then open **My parcels**. To create an agent for the demo, register a distinct account, change its `role` to `agent` in the `Customer` collection using Compass or Atlas, and sign in again. Registration always creates customers. Run `npm run build` for a production build.

## API and data

All paths below start with `/api/v1`. Send `Authorization: Bearer <token>` for protected operations. Parcel actions use the booking's tracking ID in `:id`. Hub actions use the hub's MongoDB ID.

| Method | Path | Access | Request or result |
| --- | --- | --- | --- |
| POST | /auth/register | Public | Accepts name, email, password and optional phone |
| POST | /auth/login | Public | Accepts email and password, returns a one-hour JWT |
| GET | /hubs | Public | Returns all hubs and an X-Cache header |
| PATCH | /hubs/:id | Agent | Toggles the hub's operational state |
| POST | /parcels | Customer | Accepts originHubId, destinationCity, weightKg and serviceType |
| GET | /parcels/my | Customer | Returns own parcels newest first with populated hub name and city |
| PATCH | /parcels/:id/cancel | Owner | Cancels a booked parcel and returns the updated card |
| PATCH | /parcels/:id/status | Agent | Accepts the next status in the delivery sequence |

The API reaches **Richardson Maturity Model Level 2** by exposing resource URLs and using HTTP methods and status codes to communicate operation results.
Responses omit hypermedia links for available state transitions.

The `Customer`, `Hub` and `Parcel` collections use timestamps. Each parcel references its owner and origin hub. The parcel listing uses an index on `customerId` and descending `createdAt`. The server calculates the charge in rupees from weight and service, checks that the origin hub is operational, and uses conditional updates for cancellation and delivery transitions.

## Task 2 bundle measurement

Measured on the redesigned frontend with the same Vite version and API URL. The eager build replaced the AgentPanel import during compilation. The production build used the lazy route with Suspense.

| Build | Main JS | Gzip | AgentPanel chunk |
| --- | ---: | ---: | ---: |
| Eager import | 275.39 kB | 86.89 kB | Included in main JS |
| Lazy import | 274.85 kB | 87.16 kB | 1.83 kB (0.82 kB gzip) |

Lazy loading reduced the uncompressed main JS by 0.54 kB. Main gzip size increased by 0.27 kB. The browser deferred the separate AgentPanel file until an agent opened the route.

## Task 5 cache measurement

End-to-end timings from a local Node HTTP client against MongoDB. Each pair started with an agent toggle to clear the cache. The Postman capture is a separate exam evidence item.

| Trial | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | 5.02 | 2.21 |
| 2 | 16.89 | 12.44 |
| 3 | 16.70 | 13.17 |
| Average | 12.87 | 9.27 |

The mean cached request came back 3.60 ms faster in this local run.

### Thunder Client captures

The screenshots confirm the following timings for GET /api/v1/hubs through the response X-Cache header.

| Sample | MISS (ms) | HIT (ms) |
| --- | ---: | ---: |
| 1 | 10 | 9 |
| 2 | 10 | 5 |
| 3 | 17 | 4 |
| Average | 12.33 | 6.00 |

Thunder Client captured one additional 16 ms GET response with the body tab open. Its cache status is unconfirmed, so it is excluded. Across the three confirmed readings of each type, HITs averaged 6.33 ms faster than MISSes.

### Scaling to three API instances

Each process holds its own hub cache, so an update can leave the other instances serving stale data until their TTL expires.
A shared Redis cache gives all instances one hub key to invalidate.
An in-process EventEmitter loses queued work if its process stops and offers no cross-instance delivery or retry.
Use a durable job queue with a worker and idempotent retries, so any stateless API instance can accept a booking.

## Verification and viva

The API smoke run exercised all eight routes with a real local MongoDB instance. It checked registration role enforcement, duplicate email handling, auth and ownership failures, hub invalidation, charge calculation, a persisted parcel and populated hub, valid status transitions, skipped transitions, and cancellation. The notification log showed the 201 response before notification completion. Browser automation verified protected-route redirects, booking and listing, client-side filtering, cancellation, lazy chunk loading and agent status updates.

For an exam-format capture, use Postman for a 201 booking, a 400 or 409 response, and the MISS/HIT headers and timings. Capture the Network tab with Slow 3G throttling and the production build output. In MongoDB Compass or Atlas open the `Parcel` collection to show the saved document. Use `git rev-parse HEAD` to get the submission SHA after the final commit.
