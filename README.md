# Express Rate Limiting Middleware

A simple **rate-limiting middleware** for Express that:
- Limits each user to **N requests per time window** (default: 5 requests per 60 seconds).
- Identifies users with a **UUID v4**.
- Tracks requests in an **in-memory Map**.
- Responds with **429 Too Many Requests** if the limit is exceeded.
- Provides helpful rate limit headers.

---

## ⚙️ Features
- **User identification**: Each user gets a UUID v4 (returned in `X-User-Id` header).  
- **Configurable**: Limit and time window set via environment variables:  
  - `RATE_LIMIT` (default: `5`)  
  - `RATE_WINDOW_SEC` (default: `60`)  
- **Global middleware**: Works on all routes.  
- **Headers included**:  
  - `X-RateLimit-Limit` → max allowed requests  
  - `X-RateLimit-Remaining` → requests left in current window  
  - `X-RateLimit-Reset` → seconds until reset  
- **Error handling**: Returns JSON on block:
  ```json
  {
    "error": "rate_limited",
    "message": "Too many requests, please try again later."
  }

# To check RUN 
## clone this repo 
##  npm install
## RATE_LIMIT=5 RATE_WINDOW_SEC=60 node server.js 


# curl -i http://localhost:3000/ -H "X-User-Id: 6b8f7c84-79cc-4a3b-9d2f-b6d9f8f9a1a2"

