# Event Management System

A full-stack event management system with booking, ticketing, and payment tracking.

## Features

- User authentication (JWT-based)
- Event CRUD operations
- Booking and ticket management
- Payment tracking
- QR code generation for tickets
- Role-based access (admin, organizer, attendee)
- MySQL database with optimized schema

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MySQL
- **Authentication:** JWT, bcrypt
- **Other:** QR Code generation, CORS

## Project Structure

```
event-management-system/
├── backend/
│   ├── config/          # Database configuration
│   ├── controllers/     # Route controllers
│   ├── middlewares/      # Auth & validation middlewares
│   ├── routes/          # API route definitions
│   ├── utils/           # Helper utilities
│   ├── server.js        # Entry point
│   └── package.json
├── frontend-3d/         # Frontend (3D)
├── event_management.sql # Database schema & sample data
└── README.md
```

## Installation

1. **Clone the repo**
   ```bash
   git clone https://github.com/abidali72/Cricket-Match-predict-.git
   cd event-management-system
   ```

2. **Setup database**
   ```sql
   source event_management.sql;
   ```

3. **Configure environment**
   ```bash
   cd backend
   cp .env.example .env   # Update DB credentials & JWT secret
   ```

4. **Install dependencies & run**
   ```bash
   npm install
   npm run dev
   ```

The server will start on `http://localhost:3000`.

## API Endpoints

| Method | Endpoint            | Description        |
|--------|---------------------|--------------------|
| POST   | /api/auth/register  | Register user      |
| POST   | /api/auth/login     | Login user         |
| GET    | /api/events         | List events        |
| POST   | /api/events         | Create event       |
| POST   | /api/bookings       | Create booking     |
| GET    | /api/admin/*        | Admin operations   |

## License

MIT
