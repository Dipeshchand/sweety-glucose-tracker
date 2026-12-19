# Sweety – Blood Glucose Tracker

A full-stack web application that helps users record, manage, and monitor their daily blood glucose readings. Sweety provides secure authentication, glucose reading management, and daily and monthly health reports.

## Demo Login Credentials

Use the following credentials to explore the application:

- **Email:** demo@sweety.com
- **Password:** Demo@12345

To create the demo user and sample readings, run the database migrations first, then execute:

```bash
cd backend
npx prisma db seed
```

The seed script creates the demo user and four sample glucose readings. Running it again resets the demo user's sample readings.

## Features

### Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected application routes.
- User-specific data access.

### Glucose Reading Management
- Add glucose readings.
- View reading history.
- Edit existing readings.
- Delete readings.
- Four daily time slots:
  - Morning (Fasting)
  - After Breakfast
  - After Lunch
  - After Dinner

### Data Validation
- Glucose values must be whole numbers between 40 and 600 mg/dL.
- Future dates are not allowed.
- Only one reading per time slot per day.
- Maximum four readings per day.
- Clear validation messages for invalid entries.

### Reports and Analytics
- Daily glucose reports.
- Month-to-Date reports.
- Previous Month reports.
- Highest glucose reading.
- Lowest glucose reading.
- Average glucose reading, rounded to one decimal place.
- Total number of readings.
- Individual reading details in daily reports.
- Friendly empty state when no readings are available.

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
- Recharts (installed)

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
│
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.js
│   │
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── validators/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── tests/
│   │   └── health.test.js
│   ├── .env.example
│   └── package.json
│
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
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

Install the following:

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

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder using `.env.example` as a reference.

Configure the following variables with your own local database credentials:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/sweety_db?schema=public"
JWT_SECRET="your_secure_jwt_secret"
PORT=5000
```

Create a PostgreSQL database named `sweety_db`.

Run database migrations:

```bash
npx prisma migrate deploy
```

Generate Prisma Client:

```bash
npx prisma generate
```

Create the demo user and sample readings:

```bash
npx prisma db seed
```

Start the backend development server:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

Health check:

`http://localhost:5000/api/health`

### 3. Frontend Setup

Open another terminal from the project root:

```bash
cd frontend
npm install
```

Start the frontend development server:

```bash
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## API Endpoints

All protected endpoints require a valid JWT Bearer token.

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register a new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Get current user |

### Glucose Readings

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/readings` | Create reading |
| GET | `/api/readings` | Get all user readings |
| PUT | `/api/readings/:id` | Update reading |
| DELETE | `/api/readings/:id` | Delete reading |

### Reports

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/reports/daily?date=YYYY-MM-DD` | Daily report |
| GET | `/api/reports/month-to-date?date=YYYY-MM-DD` | Month-to-Date report |
| GET | `/api/reports/previous-month?date=YYYY-MM-DD` | Previous Month report |

## Testing

The backend uses Jest and Supertest.

Navigate to the backend directory:

```bash
cd backend
```

Run the test suite:

```bash
npm test
```

The current test suite includes a health API test that verifies the API returns a successful response.

Additional manual test scenarios:

1. Register a new user.
2. Login and obtain a JWT token.
3. Create a glucose reading.
4. Retrieve all readings.
5. Update a reading.
6. Delete a reading.
7. Attempt to create a duplicate time-slot reading.
8. Attempt to enter an invalid glucose value.
9. Attempt to enter a future date.
10. Verify that one user cannot access another user's readings.
11. Test Daily, Month-to-Date, and Previous Month reports.

## Security

- Passwords are hashed using bcrypt.
- JWT tokens protect private API endpoints.
- Every reading is associated with its owner.
- Reading queries are scoped to the authenticated user.
- Database constraints prevent duplicate readings for the same user, date, and time slot.
- Environment files containing secrets are excluded from Git.

## Assumptions and Future Improvements

### Assumptions
- Each user can record a maximum of four readings per day.
- Each time slot can have only one reading per day.
- Glucose readings are stored in mg/dL.
- Reports are generated using the selected reporting date.
- The application currently focuses on individual user tracking.

### Future Improvements
- Interactive glucose trend charts.
- Pagination for reading history.
- Downloadable PDF reports.
- Doctor and patient roles.
- Reminder notifications.
- Docker-based deployment.
- Additional automated frontend and backend tests.

## Author

**Dipesh**

Sweety – Blood Glucose Tracker

Built as a Full Stack Developer technical assessment using React, Node.js, Express, PostgreSQL, and Prisma.