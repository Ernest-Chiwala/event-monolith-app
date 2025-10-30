# Event Management System (Monolith Application)

## Overview
This project was developed as part of the **Software Design Assignment**.  
It is a simple **Event Management System** built as a **monolith application** with authentication, user roles, and real-time features.

The system allows admins, organizers, and attendees to manage events from a single codebase. It also demonstrates key software design principles like modularity, separation of concerns, and clean architecture.

---

## Live Demo
- **GitHub Repository:** [https://github.com/Ernest-Chiwala/event-monolith-app](https://github.com/Ernest-Chiwala/event-monolith-app)
- **API Documentation:** Visit `/swagger` after running the app

---

## Features

### Core Functionality
- Monolith architecture with modular design
- User authentication using JWT and bcrypt
- Role-based access control for Admin, Organizer, and Attendee
- Real-time updates using WebSockets
- PostgreSQL database with Prisma ORM
- Auto-generated Swagger API documentation

### Authentication
- Register and login with JWT authentication  
- Passwords are securely hashed with bcrypt  
- Protected routes with role-based access control  

### Event Management
- Create, edit, delete, and view events  
- Admin approval for new events  
- RSVP feature with status tracking  
- Real-time updates for event changes  

---

## Architecture & Design

### SOLID Principles in Use
- **Single Responsibility:** Each controller focuses on one task  
- **Open/Closed:** New features can be added without major changes  
- **Liskov Substitution:** Interfaces are correctly implemented  
- **Interface Segregation:** Role-specific middleware  
- **Dependency Inversion:** Services are separated from business logic

### Project Structure
```
src/
├── controllers/   # Handles business logic
├── middleware/    # Authentication, validation, role checks
├── routes/        # Defines API routes
├── services/      # Handles external integrations
├── utils/         # Helper functions
└── prisma/        # Database schema and Prisma client
```

---

## Technology Stack
- **Backend:** Elysia.js (Node.js / Bun)
- **Database:** PostgreSQL (Neon) + Prisma ORM
- **Auth:** JWT + bcrypt
- **Real-time:** WebSockets
- **Docs:** Swagger / OpenAPI
- **Email:** Nodemailer (Ethereal)
- **Hosting:** Render

---

## Getting Started

### Prerequisites
- Node.js (v18 or later)
- PostgreSQL database (Neon recommended)

### Setup Instructions

1. **Clone the Repository**
   ```bash
   git clone https://github.com/Ernest-Chiwala/event-monolith-app.git
   cd event-monolith-app
   npm install
   ```

2. **Create an `.env` File**
   ```env
   DATABASE_URL="your_neon_postgresql_connection_string"
   JWT_SECRET="your_jwt_secret_key"
   ETHEREAL_USERNAME="your_ethereal_username"
   ETHEREAL_PASSWORD="your_ethereal_password"
   PORT=3000
   ```

3. **Database Setup**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

4. **Run the Application**
   ```bash
   npm run dev
   # Open http://localhost:3000/swagger to view API docs
   ```

---

## API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|-----------|-------------|
| POST | /auth/signup | Register a new user |
| POST | /auth/login | Login and get a JWT token |

### Events
| Method | Endpoint | Description |
|--------|-----------|-------------|
| GET | /events | Get all approved events |
| POST | /events | Create event (Organizer) |
| PUT | /events/:id | Update event (Organizer/Admin) |
| DELETE | /events/:id | Delete event (Organizer/Admin) |
| PUT | /events/:id/approve | Approve event (Admin) |

### RSVP
| Method | Endpoint | Description |
|--------|-----------|-------------|
| POST | /events/:id/rsvp | RSVP to an event |

### WebSocket
- **WS /ws** — For real-time notifications and updates

---

## Design Reflections

The project follows **clean architecture** principles with a clear separation between routes, controllers, services, and middleware.  
Each part of the codebase serves a distinct purpose, which makes the system easier to maintain and extend.  

The modular setup allows new roles or features to be added later without breaking existing functionality.

---

## Deployment

The application is deployed on **Render**, configured to:
- Build automatically from the GitHub repository  
- Use environment variables for configuration  
- Connect to a Neon-hosted PostgreSQL database  

---

## Assignment Checklist
| Requirement | Status |
|--------------|---------|
| Monolith application | ✅ |
| JWT authentication | ✅ |
| User roles (Admin, Organizer, Attendee) | ✅ |
| WebSocket functionality | ✅ |
| Prisma + Neon PostgreSQL | ✅ |
| Swagger API documentation | ✅ |
| Clean architecture | ✅ |
| Deployed on Render | ✅ |

---

## Author
**Ernest Chiwala**  
GitHub: [@Ernest-Chiwala](https://github.com/Ernest-Chiwala)

> A simple but complete event management system built with practical software design concepts.
