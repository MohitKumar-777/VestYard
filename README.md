# VestYard

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-19.2.0-blue)
![Node](https://img.shields.io/badge/Node.js-Backend-green)

VestYard is a comprehensive full-stack ecosystem designed to empower users to invest in microbusinesses, connect through a dynamic social feed, engage in real-time chat, utilize AI-powered consultancy, and shop within an integrated marketplace.

##  Why VestYard is Useful?

VestYard brings multiple critical functionalities into a unified, rich application:
- **Microbusiness Investments**: Track individual investments and manage your portfolio seamlessly.
- **Social Feed**: Stay engaged with community updates, share posts, leave comments, and like content.
- **Real-time Messaging**: Robust chat system offering direct messages and group chats, fully powered by Socket.io.
- **Integrated Marketplace**: Browse products, manage checking operations via a built-in cart, and check out securely through Stripe and Paystack.
- **AI Consultancy**: Integrated Google Generative AI (Gemini) helps users gain actionable intelligence and insights.
- **Secure Authentication**: Hybrid auth featuring traditional email/password credentials and Google OAuth, secured with Passport and JWT.

##  Project Structure

```text
VestYard/
├── VestYard_Backend/           # Express/Node.js backend
│   ├── middlewares/            # JWT auth headers, Redis clients
│   ├── prisma/
│   │   └── schema.prisma       # PostgreSQL models & generated client
│   ├── public/                 # Served built frontend or static assets
│   ├── routes/                 # Feature-specific route controllers
│   │   ├── ChatRoom/           # Socket.io & REST for messaging
│   │   ├── Consultancy/        # Gemini AI integrations
│   │   ├── Feed/               # Social feed & interaction rules
│   │   ├── InternalProfile/    # User profiling & JWT signing
│   │   ├── Marketplace/        # Product, cart, and review handling
│   │   └── SignUp+LogIn/       # Passport, Google OAuth, and raw auth
│   └── supplements/            # Additional server utilities
├── vestyard_react/             # React SPA front-end
│   ├── public/                 # HTML shell and static icons
│   └── src/                    # Frontend source 
│       ├── components/         # Reusable UI elements (buttons, navs, modals)
│       ├── pages/              # Feature root views (store, chat, dashboard, etc.)
│       └── services/           # Data services (extrapolated AuthContext etc.)
├── README.md                   # You are here!
└── start-servers.(bat|sh)      # Convenience startup scripts
```

##  Database Architecture (PostgreSQL Schema)

VestYard relies on a highly relational schema structured via **Prisma**. Below are the primary domains handled by the schema:

1. **User Identity (`userbase`, `address`)**:
   Tracks email, passwords (hashed), Google OAuth flags, and verifications. Extends to `address` for multiple geographic locations (i.e. for marketplace shipping).
   
2. **Social Feed (`post`, `like`, `comment`)**:
   Users can create rich text `post` records with structured JSON attachments. `like` and `comment` models connect directly back to the original `userbase` and corresponding `post`.

3. **Real-time Messaging (`ChatRoom`, `message`, `receipt`)**:
   Models support direct messages or multi-participant group chats. Messages are tied directly back to chatrooms and track status (sent, delivered, read) via the `receipt` model.

4. **Marketplace (`Product`, `Cart`, `CartItem`, `Review`)**:
   Enables digital consumption. A `Cart` holds multiple `CartItem`s tied to a `Product`. Users can leave `Review`s on products.

##  Core Modules and Tech Stack

**Frontend (`vestyard_react`)**
- **Core Framework**: `React 19`, `react-router-dom` v7.
- **State & Data**: Native hooks complemented by `axios` for HTTP fetches.
- **Real-Time UI**: `socket.io-client` for seamless feed/chat updates.
- **Payments**: Integrated `@stripe/react-stripe-js` and `react-paystack`.
- **UI Enhancements**: `lucide-react`, `react-feather`, `react-hot-toast` for rich icon feedback and notifications.

**Backend (`VestYard_Backend`)**
- **Core Server**: Node.js utilizing `express` (v5) and a full ESM module strategy.
- **Data & Caching**: **Prisma** ORM mapped to PostgreSQL. Extensively cached with **Redis**.
- **Real-Time Engine**: `socket.io` handling continuous bidirectional communication routing.
- **AI Integration**: `@google/generative-ai` powering interactive consultancy capabilities.
- **Media Hosting**: `cloudinary`, `multer` (and `multer-storage-cloudinary`) for scalable scalable attachment hosting.

##  Security Features Adopted

Robust security parameters are deployed out-of-the-box across the environment:

- **Authentication & Sessions**: Hybrid management combining `express-session` fully backed by Passport.js (`passport-google-oauth20` for SSO), while simultaneously issuing encrypted JWTs (`jsonwebtoken`) often stored in HTTP-only cookies.
- **Content Security Policy (CSP)**: Governed centrally via **Helmet** (`helmet`), restricting `defaultSrc`, `scriptSrc`, and `imgSrc`, significantly shielding the application from Cross-Site Scripting (XSS) and clickjacking.
- **CORS Configuration**: Strict wildcard credentials mapping using the `cors` package. Authorized only to explicitly defined staging, production, and localhost Vercel/Railway origin URIs.
- **DDoS/Brute Force Mitigation**: Actively applies **Express Rate Limit** (`express-rate-limit`) over high-visibility API boundaries (such as the login, signup, and generalized auth pathways).
- **Password Protection**: Best practice salting and secure hashing handled exclusively via `bcrypt`.

##  Getting Started

### Prerequisites

Ensure you have the following installed on your local development machine:
- [Node.js](https://nodejs.org/) (v18+ recommended)
- [PostgreSQL](https://www.postgresql.org/) database
- API Keys for Google Gemini, Cloudinary, and Stripe/Paystack (if utilizing full application capabilities)

### Installation & Setup

1. **Navigate to the Project Root**:
   Locate your downloaded or cloned VestYard monorepo.
   ```bash
   cd VestYard
   ```

2. **Install Dependencies**:
   Install concurrently in the root, then install packages for both sub-projects.
   ```bash
   npm install
   cd VestYard_Backend && npm install
   cd ../vestyard_react && npm install
   cd ..
   ```

3. **Environment Setup**:
   Create a `.env` file within the `VestYard_Backend` directory and define your essential environment variables:
   ```env
   PORT=3001
   DATABASE_URL="postgresql://user:password@localhost:5432/vestyard?schema=public"
   SESSION_SECRET="your_secure_session_secret"
   # Add your Cloudinary, Gemini, Visa/Stripe credentials below
   ```

4. **Database Migration**:
   Initialize your PostgreSQL database utilizing Prisma.
   ```bash
   cd VestYard_Backend
   npm run prisma:generate
   npm run prisma:push
   cd ..
   ```

### Usage

VestYard can be run effectively from the root utilizing `concurrently`:

```bash
# Boot both the Express Backend and React Frontend
npm start
```

Alternatively, you can utilize the provided convenience scripts located in the root:
- **Windows**: Double-click or run `start-servers.bat`
- **macOS/Linux**: Run `./start-servers.sh`

The frontend app will map to `http://localhost:3000` while the backend API rests on `http://localhost:3001`.

##  Where to Get Help

If you encounter issues during setup or feature development:
- **Application Logs**: Keep an eye on the terminal output where the backend is running. A global error handler is installed to capture comprehensive stack traces.
- **Internal Documentation**: Review markdown files scattered within `vestyard_react` and `VestYard_Backend` for tailored system configurations.
- **Support**: Reach out to the core engineering team directly for environment configuration hurdles or API-key issues.

##  Maintainers and Contributions

VestYard is maintained enthusiastically by its core development team. We welcome contributions that improve stability, introduce new features, or patch bugs!

### Contribution Guidelines

1. **Fork & Branch**: Create a feature branch off the `main` branch (e.g., `git checkout -b feature/awesome-new-component`).
2. **Adhere to Project Structure**:
   - Backend logic (Routes, Prisma models, Socket handlers) should live within `VestYard_Backend/`.
   - All React views, context, hooks, and UI adjustments reside exclusively in `vestyard_react/src/`.
3. **Commit Standards**: Write descriptive commit messages summarizing the architectural changes.
4. **Pull Requests**: Push to your branch and open a well-documented Pull Request detailing the problem solved.

*(For detailed development scripts, reference `VestYard_Backend/package.json` for prisma and build commands, or `vestyard_react/package.json` for frontend tooling.)*
