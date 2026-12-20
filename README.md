# Sweety – Blood Glucose Tracker

A full-stack web application that helps users record, manage, and monitor their daily blood glucose readings. It provides secure authentication, glucose reading management, and reports to help users track their glucose levels over time.

## Demo Account

You can use the following credentials to explore the application:

- **Email:** demo@sweety.com
- **Password:** Demo@12345

To create or reset the demo account and sample readings, run:

```bash
cd backend
npx prisma db seed
```

The seed script creates a demo user with four sample glucose readings. Running it again resets the demo user's sample readings.

## Features

### 1. Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected API routes.
- Users can access only their own glucose readings.

### 2. Glucose Reading Management
- Add new glucose readings.
- View reading history.
- Edit existing readings.
- Delete readings.
- Four reading slots per day:
  - Morning Fasting
  - After Breakfast
  - After Lunch
  - After Dinner

### 3. Data Validation
- Glucose values must be whole numbers.
- Accepted glucose range: 40–600 mg/dL.
- Future dates are not allowed.
- Only one reading per time slot per day.
- Maximum four readings per day.
- Clear validation messages for invalid entries.

### 4. Reports and Statistics
- Daily report for a selected date.
- Month-to-Date report.
- Previous Month report.
- Highest glucose reading.
- Lowest glucose reading.
- Average glucose reading, rounded to one decimal place.
- Total number of readings.
- Individual reading details for daily reports.
- Friendly empty state when no readings are available.

### 5. Additional Features
- Pagination for glucose reading history.
- Interactive glucose trend chart using Recharts.
- Responsive user interface.
- User-specific data isolation.

## Technology Stack

### Frontend
- React
- Vite
- Redux Toolkit
- React Redux
- React Router DOM
- Axios
- Tailwind CSS
- Lucide React
- Recharts

### Backend
- Node.js
- Express.js
- PostgreSQL
- Prisma ORM
- JWT
- bcrypt
- Zod

### Testing
- Jest
- Supertest

## Project Structure

```text
sweety/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   │   ├── health.test.js
│   │   └── auth.test.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── app/
│   │   ├── assets/
│   │   ├── components/
│   │   ├── features/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/Dipeshchand/sweety-glucose-tracker.git
cd sweety-glucose-tracker
```

### 2. Backend Setup

Open a terminal:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure your environment variables:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/sweety_db?schema=public"
JWT_SECRET="your_secure_jwt_secret"
PORT=5000
```

Replace `YOUR_PASSWORD` with your PostgreSQL password.

Create a PostgreSQL database named `sweety_db`.

Run database migrations and generate the Prisma Client:

```bash
npx prisma migrate deploy
npx prisma generate
```

Seed the database with demo data:

```bash
npx prisma db seed
```

Start the backend server:

```bash
npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health Check:

```text
http://localhost:5000/api/health
```

### 3. Frontend Setup

Open a new terminal from the project root:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL:

```text
http://localhost:5173
```

Open the frontend URL in your browser to use the application.

## API Endpoints

All protected endpoints require a valid JWT token in the Authorization header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login user |
| GET | `/api/auth/me` | Get current authenticated user |

### Glucose Reading APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/readings` | Add a glucose reading |
| GET | `/api/readings` | Get paginated reading history |
| PUT | `/api/readings/:id` | Update a glucose reading |
| DELETE | `/api/readings/:id` | Delete a glucose reading |

Pagination example:

```text
GET /api/readings?page=1&limit=10
```

### Reports APIs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | Month-to-Date report |
| GET | `/api/reports/previous-month?date=YYYY-MM-DD` | Previous Month report |

## Testing

The backend uses Jest and Supertest for automated API testing.

### Run Automated Tests

From the backend directory:

```bash
npm test
```

### Current Automated Test Coverage

There are **7 automated tests across 2 test files**.

**Health API Tests**
- Verify that the health endpoint returns HTTP 200.
- Verify the API success response and message.

**Authentication API Tests**
- Successful login with correct credentials.
- Reject login with an incorrect password.
- Reject login when the email does not exist.
- Successful user registration.
- Reject registration when the email already exists.
- Reject registration with invalid data.

Authentication tests use mocked Prisma and bcrypt responses, so they test controller behavior without modifying actual database records.

### Additional Manual Testing

The following application scenarios have also been tested:

1. User registration and login.
2. Add, edit, and delete glucose readings.
3. Duplicate time-slot validation.
4. Invalid glucose value validation.
5. Future date validation.
6. User-specific data access and isolation.
7. Daily, Month-to-Date, and Previous Month reports.
8. Reading history pagination.
9. Frontend glucose trend chart.

## Security

- Passwords are hashed using bcrypt.
- JWT authentication protects private routes.
- Reading queries are scoped to the authenticated user.
- Database-level unique constraints prevent duplicate readings for the same user, date, and time slot.
- Environment variables are stored separately and excluded from Git.

## Assumptions

- A user can add a maximum of four readings per day.
- Each reading slot can contain only one reading per day.
- Glucose values are recorded in mg/dL.
- Reports are calculated using the selected date.
- Each user manages and views their own glucose records.

## Future Improvements

Potential enhancements for future versions:

- PDF report generation.
- Doctor and patient roles.
- Glucose reminder notifications.
- Docker-based deployment.
- More comprehensive frontend and backend automated tests.

## Notes

This project was developed as part of the Junior Full Stack Developer – JavaScript & AI assessment.

The application focuses on secure authentication, glucose reading management, data validation, reporting, and a responsive user interface.

## Author

**Dipesh**

GitHub: https://github.com/Dipeshchand