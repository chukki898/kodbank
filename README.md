# Kodbank - Banking Application

A full-stack banking application with JWT authentication, user registration, login, and balance checking features.

## Features

- ✅ User Registration with encrypted passwords
- ✅ User Login with JWT token generation
- ✅ JWT Token Verification
- ✅ Balance Checking with token validation
- ✅ Beautiful animated UI with confetti effects
- ✅ Secure password hashing using bcrypt
- ✅ Token expiry handling
- ✅ Cookie-based authentication

## Tech Stack

- **Backend**: Node.js + Express.js
- **Database**: MySQL (Aiven)
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs
- **Frontend**: HTML, CSS, JavaScript
- **Animations**: Canvas Confetti

## Project Structure

```
kodbank/
├── config/
│   └── database.js          # Database connection configuration
├── routes/
│   ├── auth.js              # Authentication routes (register, login)
│   └── balance.js           # Balance checking routes
├── scripts/
│   └── setup-database.js    # Database setup script
├── public/
│   ├── register.html        # Registration page
│   ├── login.html           # Login page
│   ├── dashboard.html       # User dashboard
│   ├── styles.css           # Styling and animations
│   ├── register.js          # Registration logic
│   ├── login.js             # Login logic
│   └── dashboard.js         # Dashboard logic
├── server.js                # Express server
├── package.json             # Dependencies
├── .env.example            # Environment variables template
└── README.md               # This file
```

## Database Schema

### KodUser Table
- `uid` (VARCHAR, PRIMARY KEY)
- `username` (VARCHAR, UNIQUE)
- `email` (VARCHAR, UNIQUE)
- `password` (VARCHAR, encrypted)
- `balance` (DECIMAL, default: 100000.00)
- `phone` (VARCHAR)
- `role` (ENUM: Customer/Manager/Admin, default: Customer)
- `created_at` (TIMESTAMP)

### UserToken Table
- `tid` (INT, AUTO_INCREMENT, PRIMARY KEY)
- `token` (TEXT)
- `uid` (VARCHAR, FOREIGN KEY)
- `expiry` (DATETIME)
- `created_at` (TIMESTAMP)

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your Aiven MySQL credentials:

```bash
cp .env.example .env
```

Edit `.env` file:
```
DB_HOST=your-aiven-mysql-host.a.aivencloud.com
DB_PORT=12345
DB_USER=avnadmin
DB_PASSWORD=your-password
DB_NAME=defaultdb

JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
PORT=3000
NODE_ENV=development
```

### 3. Setup Database

Run the database setup script to create tables:

```bash
npm run setup-db
```

### 4. Start the Server

```bash
npm start
```

For development with auto-reload:

```bash
npm run dev
```

The server will start on `http://localhost:3000`

## Usage

### Registration Flow

1. Navigate to `http://localhost:3000/`
2. Fill in the registration form:
   - User ID (uid)
   - Username
   - Email
   - Phone
   - Password
   - Role (only Customer is allowed)
3. Click "Register"
4. You'll be redirected to the login page

### Login Flow

1. Navigate to `http://localhost:3000/login`
2. Enter username and password
3. Click "Login"
4. JWT token will be generated and stored in cookie
5. You'll be redirected to the dashboard

### Check Balance

1. On the dashboard, click "Check Balance"
2. Backend verifies JWT token:
   - Checks token signature
   - Validates token expiry
   - Extracts username from token
   - Fetches balance from database
3. Balance is displayed with confetti animation

## API Endpoints

### POST `/api/auth/register`
Register a new user.

**Request Body:**
```json
{
  "uid": "user123",
  "username": "john_doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "password123",
  "role": "Customer"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Registration successful. Please login."
}
```

### POST `/api/auth/login`
Login and get JWT token.

**Request Body:**
```json
{
  "username": "john_doe",
  "password": "password123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

### GET `/api/balance/check`
Check user balance (requires JWT token).

**Headers:**
```
Authorization: Bearer <token>
```

**Response:**
```json
{
  "success": true,
  "balance": 100000.00,
  "message": "Balance retrieved successfully"
}
```

## Security Features

- ✅ Passwords are encrypted using bcryptjs (10 salt rounds)
- ✅ JWT tokens are signed with a secret key
- ✅ Token expiry is checked both in JWT and database
- ✅ Tokens are stored in HTTP-only cookies
- ✅ Token verification middleware protects balance endpoint
- ✅ Only Customer role is allowed during registration

## Error Handling

- Invalid credentials → 401 Unauthorized
- Token expired → 401 with "Token expired" message
- Invalid token → 401 with "Invalid token" message
- Missing token → 401 with "No token provided" message
- User not found → 404 Not Found
- Server errors → 500 Internal Server Error

## Notes

- Default balance for new users: ₹100,000.00
- JWT token expiry: 24 hours
- Tokens are stored in both cookies and UserToken table
- Frontend uses localStorage as backup for token storage

## License

ISC
