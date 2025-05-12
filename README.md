# Promise Tracker - RutoLaunchedIT

A comprehensive political promise tracking platform built with React, Node.js, and MongoDB.

## Features

### 🔐 Security & Authentication
- JWT-based authentication with HttpOnly cookies
- Multi-factor authentication (2FA/TOTP)
- Role-based access control (RBAC)
- CSRF protection
- Secure password reset functionality

### 🏛️ Promise Management
- Create, edit, and track political promises
- Categorize promises (Economy, Health, Education, Security, etc.)
- Status tracking (Pending, In Progress, Fulfilled, Broken)
- Evidence and verification system
- Community voting and feedback

### 👥 User Management
- User registration and profile management
- Admin dashboard for user administration
- Role management (Visitor, Admin, Moderator)
- User activity tracking

### 📊 Analytics & Reporting
- Comprehensive analytics dashboard
- Promise fulfillment statistics
- User engagement metrics
- Export capabilities

### 🎨 Modern UI/UX
- Responsive design for all devices
- Material-UI components
- Dark/Light theme support
- Intuitive navigation

## Tech Stack

### Frontend
- React 18
- Vite (build tool)
- Material-UI (MUI)
- React Router (routing)
- Axios (API calls)
- Chart.js (data visualization)

### Backend
- Node.js
- Express.js
- MongoDB (database)
- JWT (authentication)
- bcrypt (password hashing)
- Winston (logging)
- Jest (testing)

### DevOps
- Docker (containerization)
- PM2 (process management)
- ESLint (code linting)
- Prettier (code formatting)

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- MongoDB
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/isaacmuchunu/rutoLaunchedIT.git
cd rutoLaunchedIT
```

2. Install dependencies:
```bash
# Backend
cd backend
npm install

# Frontend
cd ../
npm install
```

3. Set up environment variables:
```bash
# Backend .env
cp backend/.env.example backend/.env
# Edit backend/.env with your configuration
```

4. Start the development servers:
```bash
# Backend (Terminal 1)
cd backend
npm run dev

# Frontend (Terminal 2)
npm run dev
```

5. Open http://localhost:5173 in your browser

## Project Structure

```
rutoLaunchedIT/
├── backend/                 # Node.js/Express backend
│   ├── config/             # Configuration files
│   ├── controllers/        # Route controllers
│   ├── middleware/         # Custom middleware
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── services/           # Business logic services
│   └── tests/              # Test files
├── src/                    # React frontend
│   ├── admin-dashboard/    # Admin dashboard components
│   ├── components/         # Reusable UI components
│   ├── context/            # React contexts
│   ├── pages/              # Page components
│   └── utils/              # Utility functions
└── docs/                   # Documentation
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Contact

- **Developer**: Isaac Muchunu
- **Email**: isaac.muchunu@example.com
- **GitHub**: [isaacmuchunu](https://github.com/isaacmuchunu)

---

*Built with ❤️ for transparency in governance*
