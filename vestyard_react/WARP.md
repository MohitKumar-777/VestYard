# WARP.md

This file provides guidance to WARP (warp.dev) when working with code in this repository.

## Development Commands

### Starting the Application
```bash
npm start          # Start development server on https://vest-yard.vercel.app/
npm run dev        # Alternative command (alias for npm start)
```

### Building and Testing
```bash
npm run build      # Create production build in /build directory
npm test           # Run Jest tests (includes setup tests and component tests)
npm run eject      # Eject from Create React App (irreversible)
```

### Running Individual Tests
```bash
npm test -- --testPathPattern=App.test.js    # Run specific test file
npm test -- --watch                          # Run tests in watch mode
```

## Project Architecture

### Core Structure
- **React 18+ with Create React App**: Standard CRA setup with React 19.2.0
- **Client-side routing**: React Router DOM v7 for navigation between pages
- **Real-time communication**: Socket.IO client/server integration for chat functionality
- **Context-based state management**: AuthContext provides global user authentication state

### Authentication Flow
The application uses a centralized authentication system:
- `AuthContext.js` manages user state, socket connections, and logout functionality
- Backend API endpoint: `https://vestyard-production.up.railway.app/profile/me` for auth verification
- Socket.IO connection established on successful authentication
- Supports cookie-based session management with `credentials: 'include'`

### Application Pages and Routing
Located in `src/pages/`, each page represents a distinct user flow:

**Public Routes:**
- `/` - Login page (default route)
- `/signup` - User registration
- `/otp` - OTP verification during signup

**Authenticated Routes:**
- `/home` - Main social feed with post creation, user stats, and news sidebar
- `/chat` - Real-time messaging interface with contact management
- `/dashboard-in` - Investor dashboard with profile management and analytics
- `/dashboard-op` - Operator dashboard (separate user type)
- `/listing` - Investment opportunity listings

### Key Architectural Patterns

**State Management:**
- React Context for global auth state and socket management
- Local component state for UI interactions and form handling
- No external state management library (Redux, Zustand) currently used

**Component Organization:**
- Page-level components in `/pages` with corresponding CSS files
- Inline component logic without separate component directories
- Each page is self-contained with its own styling and state

**Backend Integration:**
- RESTful API calls to `https://vestyard-production.up.railway.app/`
- Socket.IO for real-time features (chat, notifications)
- Cookie-based authentication with CORS credentials

**Styling:**
- CSS modules pattern (each page has its own .css file)
- No CSS framework or component library currently integrated
- Custom responsive layouts and components

### Development Notes

**Testing:**
- Jest + React Testing Library setup via CRA
- Component tests in `src/App.test.js`
- ESLint configuration extends `react-app` and `react-app/jest`

**Asset Management:**
- Static assets in `/public` directory including images, icons, and branding
- Large collection of UI assets (png, svg, jpg files) for social features

**Browser Compatibility:**
- Production: >0.2% usage, not dead browsers, excludes Opera Mini
- Development: Latest Chrome, Firefox, and Safari versions