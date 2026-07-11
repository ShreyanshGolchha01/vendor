# Vendor Management System

A full-stack vendor management platform with a **Next.js frontend** and **Node.js/Express backend**, designed to handle vendor onboarding, authentication, and related workflows through a modern web interface and API services.

## Project Description

This repository contains a two-part application:

- **Frontend (`/`)**: Built with Next.js, React, and Tailwind CSS for a responsive and interactive UI.
- **Backend (`/backend`)**: Built with Express and Prisma, providing APIs, authentication, and database access.

The project is structured to keep UI and API concerns separate while still living in a single repository for simpler development and deployment workflows.

## Tech Stack

### Frontend
- Next.js 16
- React 19
- Tailwind CSS 4
- Framer Motion
- Lucide React

### Backend
- Node.js + Express 5
- Prisma ORM
- PostgreSQL/MySQL (via Prisma configuration)
- JWT Authentication
- bcryptjs for password hashing

## Repository Structure

```text
vendor/
├── src/                # Frontend source code
│   ├── app/            # Next.js app router pages/layouts
│   ├── components/     # Reusable UI components
│   ├── context/        # React context/state providers
│   └── lib/            # Utility/helper modules
├── public/             # Static assets
├── backend/            # Backend API service
│   ├── src/            # Backend modules
│   ├── prisma/         # Prisma schema/migrations
│   ├── index.js        # Express app entry point
│   └── package.json
├── package.json        # Frontend scripts/dependencies
└── README.md
```

## Getting Started

### Prerequisites
- Node.js 18+ (recommended latest LTS)
- npm
- Database configured for Prisma

---

### 1) Clone the Repository

```bash
git clone https://github.com/ShreyanshGolchha01/vendor.git
cd vendor
```

### 2) Install Frontend Dependencies

```bash
npm install
```

### 3) Run Frontend (Next.js)

```bash
npm run dev
```

Frontend runs at: `http://localhost:3000`

---

### 4) Install Backend Dependencies

```bash
cd backend
npm install
```

### 5) Configure Environment Variables

Create a `.env` file inside `backend/` and add your variables (database URL, JWT secret, etc.).

Example:

```env
DATABASE_URL="your_database_connection_string"
JWT_SECRET="your_jwt_secret"
PORT=5000
```

### 6) Run Backend Server

```bash
npm run dev
```

Backend runs at: `http://localhost:5000` (or your configured `PORT`)

## Available Scripts

### Frontend (`/`)
- `npm run dev` – Start development server
- `npm run build` – Build production bundle
- `npm run start` – Start production server
- `npm run lint` – Run ESLint

### Backend (`/backend`)
- `npm run dev` – Start backend with nodemon
- `npm start` – Start backend with node

## Development Notes

- Keep frontend and backend environment variables separate.
- Ensure Prisma client is generated after schema changes.
- Maintain API route consistency between frontend calls and backend endpoints.

## Future Improvements

- Add API documentation (OpenAPI/Swagger)
- Add automated tests (unit + integration)
- Add Docker setup for unified local development
- Add CI workflow for lint/test/build checks

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Open a pull request

## License

No license is currently specified in the root project. Add a LICENSE file if you plan to open-source with explicit terms.
