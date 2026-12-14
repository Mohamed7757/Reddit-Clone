# Reddit Clone Backend (Member 1: Authentication & Users)

Express + MongoDB (Mongoose), bcrypt password hashing, JWT sessions, Nodemailer email verification, Google sign in.

## Setup

1. `cd backend`
2. `npm install`
3. Copy `.env.example` to `.env` and fill it in (see below)
4. `npm run dev` (runs on http://localhost:5000)
5. In `frontend/src/api.js` set `USE_MOCK = false` and paste your `GOOGLE_CLIENT_ID`

## Environment values

| Name | Where to get it |
| --- | --- |
| `MONGODB_URI` | Local: `mongodb://127.0.0.1:27017/reddit-clone`. Atlas: create a free cluster, Connect, Drivers, copy the string and add your database name |
| `JWT_SECRET` | Any long random string |
| `CLIENT_URL` | The frontend address, `http://localhost:5173` |
| `EMAIL_USER` and `EMAIL_PASS` | A Gmail address and an App Password (Google Account, Security, turn on 2-Step Verification, then App passwords). If left empty, the code is printed in the backend terminal instead of emailed |
| `GOOGLE_CLIENT_ID` | Google Cloud Console, create a project, APIs and Services, Credentials, Create OAuth client ID (Web application), add `http://localhost:5173` under Authorized JavaScript origins |

## Database schema (users collection)

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        string username
        string usernameLower UK
        string email UK
        string passwordHash
        string provider "email or google"
        boolean verified
        string verificationCode
        date verificationExpires
        string bio
        date createdAt
    }
```

## API

All bodies and responses are JSON. Errors look like `{ "message": "..." }`. Protected routes need the header `Authorization: Bearer <token>`.

| Method | Path | Auth | Body or query | Success response |
| --- | --- | --- | --- | --- |
| POST | `/api/auth/register` | no | `username, email, password` | 201 `{ message, email }` and a code is emailed |
| POST | `/api/auth/verify` | no | `email, code` | 200 `{ message }` |
| POST | `/api/auth/resend` | no | `email` | 200 `{ message }` |
| POST | `/api/auth/login` | no | `identifier, password` | 200 `{ token, user }` |
| POST | `/api/auth/google` | no | `credential` (Google ID token) | 200 `{ token, user }` |
| GET | `/api/users?search=sa` | no | query `search` | 200 array of users |
| GET | `/api/users/:id` | optional | none | 200 user (email only for the owner) |
| PUT | `/api/users/:id` | yes, owner only | `username, bio` | 200 user |

Status codes: 400 invalid input, 401 wrong credentials or no token, 403 not verified or not the owner, 404 not found, 409 username or email taken.

Username rule: 3 to 20 letters, numbers or underscores. Password: 6 to 72 characters. Verification codes expire after 15 minutes.

Import `docs/postman_collection.json` into Postman to try every endpoint. Login and Google save the token automatically.
