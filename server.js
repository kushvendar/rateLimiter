const express = require("express");
const { v4: uuidv4 } = require("uuid");

const app = express();
app.use(express.json());

// rate limiting from envrionment variable
const RATE_LIMIT = parseInt(process.env.RATE_LIMIT || "5", 10); 
const RATE_WINDOW_SEC = parseInt(process.env.RATE_WINDOW_SEC || "60", 10); 

// local map storage
const requestsMap = new Map();

// middleware to assign uuid if new user and setting x-user-id as req.userId
app.use((req, res, next) => {
  if (!req.headers["x-user-id"]) {
    // If no ID provided, assign one
    const newId = uuidv4();
    res.setHeader("X-User-Id", newId);
    req.userId = newId;
  } else {
    req.userId = req.headers["x-user-id"];
  }
  next();
});


// 
app.use((req, res, next) => {
  const userId = req.userId;
  const now = Date.now();

  let userData = requestsMap.get(userId);
  if (!userData || userData.expiresAt < now) {
    // First request or expired window -> reset
    userData = {
      count: 0,
      expiresAt: now + RATE_WINDOW_SEC * 1000,
    };
  }

  userData.count += 1;

  const remaining = Math.max(RATE_LIMIT - userData.count, 0);
  const resetIn = Math.ceil((userData.expiresAt - now) / 1000);

  // Update storage
  requestsMap.set(userId, userData);
  console.log(requestsMap)
  // Set headers
  res.setHeader("X-RateLimit-Limit", RATE_LIMIT);
  res.setHeader("X-RateLimit-Remaining", remaining);
  res.setHeader("X-RateLimit-Reset", resetIn);

  console.log("X-RateLimit-Limit", RATE_LIMIT)
  console.log("X-RateLimit-Remaining", remaining)
  console.log("X-RateLimit-Reset", resetIn)
   console.log("------------------------------")

  if (userData.count > RATE_LIMIT) {
    return res.status(429).json({
      error: "rate_limited",
      message: "Too many requests, please try again later.",
    });
  }

  next();
});

app.get("/", (req, res) => {
  res.json({ message: "Hello, world!", userId: req.userId });
});


// checking the middleware
app.post("/submit", (req, res) => {
  const { name, message } = req.body;
  res.json({
    userId: req.userId,
    status: "received",
    data: { name, message }
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
