# EventHive – Event & Ticket Booking Platform

A RESTful Event & Ticket Booking Platform built with Node.js, Express.js, TypeScript, and PostgreSQL. Users can register as attendees or organizers, create and manage events, book event tickets, view their bookings, and cancel bookings.

## Live Deployment

- **Live API URL:** `https://event-hive-alpha-lovat.vercel.app/`
- **GitHub Repository:** `https://github.com/mohammad-moklesur-rahman/EventHive`
- **Interview Video:** `https://drive.google.com/drive/folders/1xeJRcCddl2KtuzWjPdeKleAjgwOr2UeF?usp=sharing`

## Project Overview

EventHive is a backend API application designed to manage events and ticket bookings.

The platform supports two user roles:

- **Attendee:** Browse events, book tickets, view personal bookings, and cancel bookings.
- **Organizer:** Create events, update and delete their own events, and book tickets for other organizers' events.

The application uses JWT-based authentication, role-based authorization, Zod validation, and PostgreSQL transactions to maintain data consistency.

## Features

- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Role-based authorization.
- Create, read, update, and delete events.
- Search events by title and description.
- Book event tickets.
- Prevent users from booking their own events.
- Prevent booking events that have already passed.
- Prevent overbooking using database transactions and row-level locking.
- View personal booking history.
- Cancel bookings and restore available seats.
- Centralized error handling.
- Request validation using Zod.

## Technology Stack

| Technology   | Purpose                   |
| ------------ | ------------------------- |
| Node.js      | JavaScript runtime        |
| Express.js 5 | Backend framework         |
| TypeScript   | Type safety               |
| PostgreSQL   | Relational database       |
| pg           | PostgreSQL native driver  |
| bcrypt       | Password hashing          |
| jsonwebtoken | JWT authentication        |
| Zod          | Request validation        |
| dotenv       | Environment configuration |

**Architecture:** Modular Layered Architecture (Routes → Controllers → Services → Repositories).

**Database Access:** Native PostgreSQL `pg` Pool. No ORM is used.

## Project Structure

```text
eventhive/
│
├── src/
│   ├── config/
│   │   ├── db.ts
│   │   └── schema.sql
│   │
│   ├── middleware/
│   │   ├── auth.middleware.ts
│   │   ├── error.middleware.ts
│   │   ├── notFound.middleware.ts
│   │   ├── role.middleware.ts
│   │   └── validate.middleware.ts
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.routes.ts
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.validation.ts
│   │   │
│   │   ├── event/
│   │   │   ├── event.routes.ts
│   │   │   ├── event.controller.ts
│   │   │   ├── event.service.ts
│   │   │   ├── event.repository.ts
│   │   │   └── event.validation.ts
│   │   │
│   │   └── booking/
│   │       ├── booking.routes.ts
│   │       ├── booking.controller.ts
│   │       ├── booking.service.ts
│   │       ├── booking.repository.ts
│   │       └── booking.validation.ts
│   │
│   ├── types/
│   │   └── express.d.ts
│   │
│   ├── utils/
│   │   ├── AppError.ts
│   │   └── jwt.ts
│   │
│   ├── app.ts
│   └── server.ts
│
├── .env
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js (LTS)
- npm
- PostgreSQL
- Git

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
```

Navigate to the project directory:

```bash
cd eventhive
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root directory.

Copy the variables from `.env.example` and configure your own values.

### 4. Create PostgreSQL Database

Open PostgreSQL and create the database:

```sql
CREATE DATABASE eventhive;
```

Connect to the database:

```bash
psql -U postgres -d eventhive
```

Run the database schema:

```bash
psql -U postgres -d eventhive -f src/config/schema.sql
```

This creates the required tables, constraints, and `updated_at` triggers.

### 5. Start the Development Server

```bash
npm run dev
```

The server will run at:

```text
http://localhost:5000
```

### 6. Build the Project

```bash
npm run build
```

### 7. Start the Production Server

```bash
npm start
```

## Environment Variables

Create a `.env.example` file in the project root:

```env
PORT=5000

DATABASE_URL=postgresql://postgres:YOUR_PASSWORD@localhost:5432/eventhive

JWT_SECRET=your_super_secret_jwt_key

JWT_EXPIRES_IN=7d
```

**Important:**

- Replace `YOUR_PASSWORD` with your PostgreSQL password.
- URL-encode special characters in the database password when necessary.
- Use a strong, private `JWT_SECRET`.
- Never commit your actual `.env` file to GitHub.
- Configure production environment variables in your deployment platform.

## API Documentation

### Base URL

```text
http://localhost:5000/api/v1
```

For production, replace the local URL with your deployed API URL.

### Authentication

Protected endpoints require a JWT token in the Authorization header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also supports a raw JWT token in the Authorization header.

**Available Roles:**

| Role      | Permissions                                                                      |
| --------- | -------------------------------------------------------------------------------- |
| attendee  | Browse events, book tickets, manage own bookings                                 |
| organizer | Create and manage own events, book other organizers' events, manage own bookings |

### Standard Response Format

**Success Response:**

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

**Error Response:**

```json
{
  "success": false,
  "message": "Error message",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email"
    }
  ]
}
```

### HTTP Status Codes

| Status | Description                     |
| ------ | ------------------------------- |
| 200    | Request successful              |
| 201    | Resource created successfully   |
| 400    | Bad request or validation error |
| 401    | Unauthorized                    |
| 403    | Forbidden                       |
| 404    | Resource not found              |
| 409    | Conflict                        |
| 500    | Internal server error           |

---

# 1. Authentication APIs

## 1.1 Register User

Register a new attendee or organizer account.

- **Method:** `POST`
- **Endpoint:** `/auth/signup`
- **Access:** Public

### Request Body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "123456",
  "role": "attendee"
}
```

`role` is optional. The default role is `attendee`.

Allowed roles: `attendee`, `organizer`.

### Success Response – 201 Created

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "attendee",
    "created_at": "2026-12-02T10:00:00.000Z",
    "updated_at": "2026-12-02T10:00:00.000Z"
  }
}
```

### Possible Errors

- `400` – Validation error.
- `409` – Email already exists.

---

## 1.2 Login User

Authenticate a registered user and receive a JWT token.

- **Method:** `POST`
- **Endpoint:** `/auth/login`
- **Access:** Public

### Request Body

```json
{
  "email": "john@example.com",
  "password": "123456"
}
```

### Success Response – 200 OK

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "YOUR_JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "attendee"
    }
  }
}
```

### Possible Errors

- `400` – Validation error.
- `401` – Invalid email or password.

---

# 2. Event Management APIs

## 2.1 Create Event

Create a new event.

- **Method:** `POST`
- **Endpoint:** `/events`
- **Access:** Organizer only

### Headers

```http
Authorization: Bearer YOUR_ORGANIZER_TOKEN
```

### Request Body

```json
{
  "title": "JavaScript Masterclass",
  "description": "Learn JavaScript from beginner to advanced.",
  "category": "Technology",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka, Bangladesh",
  "total_seats": 50,
  "price": 1500
}
```

The `organizer_id` is automatically taken from the authenticated user. `available_seats` is initialized with `total_seats`.

### Success Response – 201 Created

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "JavaScript Masterclass",
    "description": "Learn JavaScript from beginner to advanced.",
    "category": "Technology",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-12-02T10:00:00.000Z",
    "updated_at": "2026-12-02T10:00:00.000Z"
  }
}
```

### Possible Errors

- `400` – Validation error.
- `401` – Unauthorized.
- `403` – Organizer role required.

---

## 2.2 Get All Events

Retrieve all available event records.

- **Method:** `GET`
- **Endpoint:** `/events`
- **Access:** Public

### Optional Query Parameter

| Parameter | Description                                                   |
| --------- | ------------------------------------------------------------- |
| search    | Case-insensitive partial search by event title or description |

### Example Request

```http
GET /events?search=JavaScript
```

### Success Response – 200 OK

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": [
    {
      "id": 1,
      "title": "JavaScript Masterclass",
      "description": "Learn JavaScript from beginner to advanced.",
      "category": "Technology",
      "date": "2027-01-15T10:00:00.000Z",
      "location": "Dhaka, Bangladesh",
      "total_seats": 50,
      "available_seats": 50,
      "price": "1500.00",
      "organizer_id": 1,
      "created_at": "2026-12-02T10:00:00.000Z",
      "updated_at": "2026-12-02T10:00:00.000Z"
    }
  ]
}
```

Events are ordered by creation date, newest first.

If no events are found, the API returns an empty array.

---

## 2.3 Get Event by ID

Retrieve a single event with organizer information.

- **Method:** `GET`
- **Endpoint:** `/events/:id`
- **Access:** Public

### Example Request

```http
GET /events/1
```

### Success Response – 200 OK

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "JavaScript Masterclass",
    "description": "Learn JavaScript from beginner to advanced.",
    "category": "Technology",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 50,
    "available_seats": 50,
    "price": "1500.00",
    "organizer_id": 1,
    "created_at": "2026-12-02T10:00:00.000Z",
    "updated_at": "2026-12-02T10:00:00.000Z",
    "organizer": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    }
  }
}
```

### Possible Errors

- `400` – Invalid event ID.
- `404` – Event not found.

---

## 2.4 Update Event

Update an event created by the authenticated organizer.

- **Method:** `PATCH`
- **Endpoint:** `/events/:id`
- **Access:** Event owner (Organizer only)

### Headers

```http
Authorization: Bearer YOUR_ORGANIZER_TOKEN
```

### Request Body

Only include the fields that need to be updated.

```json
{
  "title": "Advanced JavaScript Masterclass",
  "price": 1800,
  "total_seats": 60
}
```

When `total_seats` changes, the API recalculates available seats based on confirmed bookings. It rejects a new capacity that is lower than the number of tickets already sold.

Changing an event price affects future bookings only.

### Success Response – 200 OK

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "Advanced JavaScript Masterclass",
    "description": "Learn JavaScript from beginner to advanced.",
    "category": "Technology",
    "date": "2027-01-15T10:00:00.000Z",
    "location": "Dhaka, Bangladesh",
    "total_seats": 60,
    "available_seats": 60,
    "price": "1800.00",
    "organizer_id": 1,
    "created_at": "2026-12-02T10:00:00.000Z",
    "updated_at": "2026-12-02T11:00:00.000Z"
  }
}
```

### Possible Errors

- `400` – Invalid data or capacity lower than tickets sold.
- `401` – Unauthorized.
- `403` – Not the event owner.
- `404` – Event not found.

---

## 2.5 Delete Event

Delete an event created by the authenticated organizer.

- **Method:** `DELETE`
- **Endpoint:** `/events/:id`
- **Access:** Event owner (Organizer only)

### Headers

```http
Authorization: Bearer YOUR_ORGANIZER_TOKEN
```

An event cannot be deleted while it has confirmed bookings. Cancelled bookings are removed through the database cascade rule.

### Success Response – 200 OK

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

### Possible Errors

- `400` – Event has confirmed bookings.
- `401` – Unauthorized.
- `403` – Not the event owner.
- `404` – Event not found.

---

# 3. Booking Management APIs

## 3.1 Book Event Tickets

Book tickets for an event.

- **Method:** `POST`
- **Endpoint:** `/bookings`
- **Access:** Authenticated attendee or organizer

### Headers

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Request Body

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The attendee ID is automatically taken from the authenticated user.

The API checks event availability, ownership, event date, and available seats before creating a booking.

### Success Response – 201 Created

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "confirmed",
    "created_at": "2026-12-02T10:00:00.000Z",
    "updated_at": "2026-12-02T10:00:00.000Z"
  }
}
```

### Possible Errors

- `400` – Validation error, insufficient seats, or event has already passed.
- `401` – Unauthorized.
- `403` – Cannot book own event.
- `404` – Event not found.

---

## 3.2 Get My Bookings

Retrieve all bookings belonging to the authenticated user.

- **Method:** `GET`
- **Endpoint:** `/bookings`
- **Access:** Any authenticated user

### Headers

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Success Response – 200 OK

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "JavaScript Masterclass",
        "date": "2027-01-15T10:00:00.000Z",
        "location": "Dhaka, Bangladesh"
      },
      "tickets_booked": 2,
      "total_price": "3000.00",
      "status": "confirmed",
      "created_at": "2026-12-02T10:00:00.000Z"
    }
  ]
}
```

Bookings are ordered by creation date, newest first.

The API returns only the authenticated user's bookings.

If no bookings exist, it returns:

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": []
}
```

### Possible Errors

- `401` – Unauthorized.

---

## 3.3 Cancel Booking

Cancel a booking owned by the authenticated user.

- **Method:** `PATCH`
- **Endpoint:** `/bookings/:id/cancel`
- **Access:** Booking owner (Any authenticated role)

### Headers

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

### Example Request

```http
PATCH /bookings/1/cancel
```

No request body is required.

When a booking is cancelled:

1. The booking status changes to `cancelled`.
2. The booked tickets are added back to the event's available seats.
3. The updated booking is returned.

### Success Response – 200 OK

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "3000.00",
    "status": "cancelled",
    "created_at": "2026-12-02T10:00:00.000Z",
    "updated_at": "2026-12-02T11:00:00.000Z"
  }
}
```

### Possible Errors

- `400` – Invalid booking ID or event has already started.
- `401` – Unauthorized.
- `403` – Not the booking owner.
- `404` – Booking or associated event not found.
- `409` – Booking is already cancelled.

---

## Complete API Endpoint Summary

|  # | Method | Endpoint               | Access        |
| -: | ------ | ---------------------- | ------------- |
|  1 | POST   | `/auth/signup`         | Public        |
|  2 | POST   | `/auth/login`          | Public        |
|  3 | POST   | `/events`              | Organizer     |
|  4 | GET    | `/events`              | Public        |
|  5 | GET    | `/events/:id`          | Public        |
|  6 | PATCH  | `/events/:id`          | Event owner   |
|  7 | DELETE | `/events/:id`          | Event owner   |
|  8 | POST   | `/bookings`            | Authenticated |
|  9 | GET    | `/bookings`            | Authenticated |
| 10 | PATCH  | `/bookings/:id/cancel` | Booking owner |

---

## Database Design

The application uses three main PostgreSQL tables:

### Users

Stores attendee and organizer account information.

- `id`
- `name`
- `email`
- `password`
- `role`
- `created_at`
- `updated_at`

### Events

Stores event information and seat availability.

- `id`
- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `available_seats`
- `price`
- `organizer_id`
- `created_at`
- `updated_at`

### Bookings

Stores ticket booking information.

- `id`
- `event_id`
- `attendee_id`
- `tickets_booked`
- `total_price`
- `status`
- `created_at`
- `updated_at`

The database enforces foreign keys, unique email addresses, seat constraints, positive ticket counts, and automatic `updated_at` updates.

## Security and Data Integrity

- Passwords are hashed using bcrypt.
- JWT tokens protect private endpoints.
- Role-based authorization restricts organizer-only operations.
- Zod validates incoming request data.
- Parameterized SQL queries help prevent SQL injection.
- PostgreSQL transactions protect booking and cancellation operations.
- `SELECT ... FOR UPDATE` helps prevent concurrent overbooking.
- Users can only access or cancel their own bookings.
- Organizers can only update or delete their own events.

## Testing

Use Postman or another API client to test the endpoints.

Recommended testing sequence:

1. Register an organizer.
2. Login as the organizer.
3. Create an event.
4. Register an attendee.
5. Login as the attendee.
6. Retrieve all events.
7. Retrieve an event by ID.
8. Book event tickets.
9. View personal bookings.
10. Cancel a booking.
11. Verify the booking status and available seats in PostgreSQL.
12. Test invalid tokens, invalid IDs, insufficient seats, and unauthorized operations.

## Author

**Developer:** Mohammad Moklesur Rahman

**Project:** EventHive – Event & Ticket Booking Platform

**Interview Video:**&#x20;

---

Thank you for checking out EventHive!
