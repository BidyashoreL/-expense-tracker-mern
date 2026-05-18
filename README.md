# Expense Tracker — MERN

A full-stack expense tracking app built with MongoDB, Express, React, and Node.js.  
No JWT — authentication is handled via `userId` stored in `localStorage`.

---

## Tech Stack

| Layer     | Technology                  |
|-----------|-----------------------------|
| Frontend  | React + Vite                |
| Backend   | Node.js + Express           |
| Database  | MongoDB Atlas (Mongoose)    |
| Auth      | bcryptjs (no JWT)           |

---

## Project Structure

```
expense-tracker-mern/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── controllers/
│   │   ├── authController.js     # Register & Login logic
│   │   └── expenseController.js  # Add, list, summarize expenses
│   ├── models/
│   │   ├── User.js               # User schema
│   │   └── Expense.js            # Expense schema
│   ├── routes/
│   │   ├── authRoutes.js         # /api/auth
│   │   └── expenseRoutes.js      # /api/expenses
│   ├── .env                      # MONGO_URI, PORT
│   └── server.js                 # App entry point
│
└── client/
    └── src/
        ├── pages/
        │   ├── Login.jsx
        │   ├── Register.jsx
        │   └── Dashboard.jsx
        ├── App.jsx                # Routes + PrivateRoute guard
        └── index.css              # Minimalist styles
```

---

## How to Run

### 1. Backend

```bash
cd backend
# Fill in your MongoDB Atlas URI in .env first
npm install
npm run dev
# Runs on http://localhost:6000
```

### 2. Frontend

```bash
cd client
npm install
npm run dev
# Runs on http://localhost:5173
```

---

## Environment Variables (`backend/.env`)

```env
MONGO_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/expense-tracker
PORT=6000
```

---

## API Reference

Base URL: `http://localhost:6000`

---

### Auth

#### `POST /api/auth/register`

Register a new user.

**Request Body:**
```json
{
  "name": "John",
  "email": "john@example.com",
  "password": "123456"
}
```

**Success Response `201`:**
```json
{
  "message": "Registered successfully",
  "userId": "664abc123def456789"
}
```

**Error Response `400`:**
```json
{ "message": "Email already registered" }
```

**curl:**
```bash
curl -X POST http://localhost:6000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com","password":"123456"}'
```

---

#### `POST /api/auth/login`

Login an existing user.

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "123456"
}
```

**Success Response `200`:**
```json
{
  "userId": "664abc123def456789",
  "name": "John"
}
```

**Error Response `400`:**
```json
{ "message": "Invalid credentials" }
```

**curl:**
```bash
curl -X POST http://localhost:6000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"123456"}'
```

---

### Expenses

#### `POST /api/expenses`

Add a new expense for a user.

**Request Body:**
```json
{
  "userId": "664abc123def456789",
  "amount": 500,
  "category": "Food"
}
```

**Success Response `201`:**
```json
{
  "_id": "664xyz...",
  "userId": "664abc123def456789",
  "amount": 500,
  "category": "Food",
  "date": "2026-04-08T08:00:00.000Z"
}
```

**curl:**
```bash
curl -X POST http://localhost:6000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"userId":"<YOUR_USER_ID>","amount":500,"category":"Food"}'
```

---

#### `GET /api/expenses/summary/:userId`

Get category-wise totals and grand total for a user.

**Success Response `200`:**
```json
{
  "categoryTotals": [
    { "_id": "Food",   "total": 2000 },
    { "_id": "Travel", "total": 1500 }
  ],
  "finalTotal": 3500
}
```

**curl:**
```bash
curl http://localhost:6000/api/expenses/summary/<YOUR_USER_ID>
```

---

#### `GET /api/expenses/:userId`

Get all individual expenses for a user, sorted by date (newest first).

**Success Response `200`:**
```json
[
  {
    "_id": "664xyz...",
    "userId": "664abc...",
    "amount": 500,
    "category": "Food",
    "date": "2026-04-08T08:00:00.000Z"
  }
]
```

**curl:**
```bash
curl http://localhost:6000/api/expenses/<YOUR_USER_ID>
```

---

## Data Models

### User
| Field    | Type   | Required | Notes          |
|----------|--------|----------|----------------|
| name     | String | ✅       |                |
| email    | String | ✅       | Unique         |
| password | String | ✅       | bcrypt hashed  |

### Expense
| Field    | Type     | Required | Notes                     |
|----------|----------|----------|---------------------------|
| userId   | ObjectId | ✅       | Ref to User               |
| amount   | Number   | ✅       |                           |
| category | String   | ✅       | Food, Travel, etc.        |
| date     | Date     | ❌       | Defaults to current time  |

---

## Frontend Flow

```
/register  →  POST /api/auth/register
/login     →  POST /api/auth/login  →  stores userId in localStorage
/dashboard →  GET  /api/expenses/summary/:userId
           →  GET  /api/expenses/:userId
           →  POST /api/expenses  (on form submit)
Logout     →  clears localStorage, redirects to /login
```

---

## How to Verify All Endpoints (Step-by-Step)

> Make sure the backend is running: `cd backend && npm run dev`  
> All commands below are for your terminal.

---

### Step 1 — Register a New User

```bash
curl -s -X POST http://localhost:6000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"123456"}'
```

**Expected Response:**
```json
{
  "message": "Registered successfully",
  "userId": "6619a3f2e4b02c001f8d1234"
}
```

> ✅ Copy the `userId` value — you'll use it in every step below.

---

### Step 2 — Try Registering Same Email Again (Error Check)

```bash
curl -s -X POST http://localhost:6000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"123456"}'
```

**Expected Response `400`:**
```json
{ "message": "Email already registered" }
```

---

### Step 3 — Login

```bash
curl -s -X POST http://localhost:6000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"123456"}'
```

**Expected Response `200`:**
```json
{
  "userId": "6619a3f2e4b02c001f8d1234",
  "name": "John"
}
```

---

### Step 4 — Login with Wrong Password (Error Check)

```bash
curl -s -X POST http://localhost:6000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"wrongpass"}'
```

**Expected Response `400`:**
```json
{ "message": "Invalid credentials" }
```

---

### Step 5 — Add Expenses

Replace `<USER_ID>` with the `userId` from Step 1.

**Add Food expense:**
```bash
curl -s -X POST http://localhost:6000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"userId":"<USER_ID>","amount":500,"category":"Food"}'
```

**Add Travel expense:**
```bash
curl -s -X POST http://localhost:6000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"userId":"<USER_ID>","amount":1500,"category":"Travel"}'
```

**Add another Food expense:**
```bash
curl -s -X POST http://localhost:6000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"userId":"<USER_ID>","amount":300,"category":"Food"}'
```

**Expected Response for each `201`:**
```json
{
  "_id": "661abc...",
  "userId": "<USER_ID>",
  "amount": 500,
  "category": "Food",
  "date": "2026-04-08T08:30:00.000Z",
  "__v": 0
}
```

---

### Step 6 — Get All Expenses

```bash
curl -s http://localhost:6000/api/expenses/<USER_ID>
```

**Expected Response `200`:**
```json
[
  { "_id": "...", "userId": "...", "amount": 300, "category": "Food",   "date": "..." },
  { "_id": "...", "userId": "...", "amount": 1500,"category": "Travel", "date": "..." },
  { "_id": "...", "userId": "...", "amount": 500, "category": "Food",   "date": "..." }
]
```

> Results are sorted newest-first.

---

### Step 7 — Get Summary (Category Totals)

```bash
curl -s http://localhost:6000/api/expenses/summary/<USER_ID>
```

**Expected Response `200`:**
```json
{
  "categoryTotals": [
    { "_id": "Travel", "total": 1500 },
    { "_id": "Food",   "total": 800  }
  ],
  "finalTotal": 2300
}
```

> `Food` total = 500 + 300 = **800**, Travel = **1500**, Grand total = **2300**

---

### Quick One-Liner Verification Script

You can run all steps at once in bash. Replace `<USER_ID>` after the register step:

```bash
# 1. Register
curl -s -X POST http://localhost:6000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@test.com","password":"123456"}' | python3 -m json.tool

# 2. Login
curl -s -X POST http://localhost:6000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@test.com","password":"123456"}' | python3 -m json.tool

# (Paste the userId from above into the commands below)

# 3. Add expense
curl -s -X POST http://localhost:6000/api/expenses \
  -H "Content-Type: application/json" \
  -d '{"userId":"<USER_ID>","amount":500,"category":"Food"}' | python3 -m json.tool

# 4. List expenses
curl -s http://localhost:6000/api/expenses/<USER_ID> | python3 -m json.tool

# 5. Summary
curl -s http://localhost:6000/api/expenses/summary/<USER_ID> | python3 -m json.tool
```

> `python3 -m json.tool` pretty-prints the JSON response in terminal.
