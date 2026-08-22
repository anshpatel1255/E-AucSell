# E-AucSell - Complete Architecture & Technical Documentation

Welcome to the comprehensive technical documentation for **E-AucSell**, a full-stack real-time auction marketplace built with React, Node.js/Express, WebSockets (Socket.IO), MongoDB (with in-memory fallback), and a Python Flask Speech Recognition microservice.

---

## 📐 1. System Architecture Overview

E-AucSell follows a modern microservice-hybrid architecture consisting of a single-page frontend (SPA), a primary REST API & Socket.IO real-time server, a MongoDB database layer, and a Python-powered voice recognition engine.

```mermaid
flowchart TD
    subgraph Client ["Client Layer (Frontend)"]
        UI["React 18 + Vite SPA"]
        VoiceComp["VoiceSearch Component"]
        SocketClient["Socket.IO Client"]
        AxiosClient["Axios HTTP Client"]
    end

    subgraph NodeBackend ["Primary Backend (Node.js & Express)"]
        ExpressApp["Express API Routes"]
        SocketServer["Socket.IO WebSockets Server"]
        JWTAuth["JWT Authentication & RBAC"]
        MemoryStore["In-Memory State Store (Fallback)"]
    end

    subgraph VoiceService ["Voice Microservice (Python)"]
        FlaskServer["Flask App (Port 5001)"]
        SpeechRecog["Speech Recognition Engine (Google Speech API)"]
    end

    subgraph Database ["Database Layer"]
        MongoDB[("MongoDB Database (eaucsell)")]
        Mongoose["Mongoose ODM Models"]
    end

    %% Client Interactions
    UI -->|HTTP Requests| AxiosClient
    UI -->|Real-time Bids| SocketClient
    VoiceComp -->|GET /listen| FlaskServer

    AxiosClient -->|REST APIs| ExpressApp
    SocketClient <-->|Bid Events & Sync| SocketServer

    %% Backend Interactions
    ExpressApp --> JWTAuth
    ExpressApp <--> Mongoose
    Mongoose <--> MongoDB
    ExpressApp <-->|Sync State| MemoryStore
    SocketServer <--> MemoryStore

    FlaskServer --> SpeechRecog
```

---

## 🎨 2. Frontend Architecture (Client)

The frontend is built using **React 18** bundled with **Vite** for high-speed module reloading and optimized production builds. Styling is implemented via modular Vanilla CSS utilizing modern glassmorphism design, vibrant color gradients, and responsive flex/grid layouts.

### ⚙️ Core Stack & Dependencies
- **Framework:** React 18.3 (`react`, `react-dom`)
- **Build Tool:** Vite 6.0 (`vite`, `@vitejs/plugin-react`)
- **Iconography:** Lucide React (`lucide-react`)
- **HTTP Client:** Axios (`axios`)
- **WebSockets:** Socket.IO Client (`socket.io-client`)

### 🗂️ Component Structure (`client/src/components`)
- [`main.jsx`](file:///d:/E-AucSell2/client/src/main.jsx): Root application state manager holding global auth tokens, active tab views, product lists, user profiles, notifications, and modal triggers.
- [`Header.jsx`](file:///d:/E-AucSell2/client/src/components/Header.jsx): Top navigation header displaying branding, search bar with integrated Voice Search toggle, user wallet balance, notification bell, and user quick-profile drawer.
- [`Nav.jsx`](file:///d:/E-AucSell2/client/src/components/Nav.jsx): Navigation bar providing category filtering and primary section tabs (*Home, Live Auctions, D-Buy&Sell, Sell Item, Orders, Admin Panel*).
- [`Home.jsx`](file:///d:/E-AucSell2/client/src/components/Home.jsx): Hero banner, featured listings, category highlights, ending-soon auctions, and platform summary statistics.
- [`LiveAuctionsView.jsx`](file:///d:/E-AucSell2/client/src/components/LiveAuctionsView.jsx): Real-time interactive auction room with active countdown timers, live bid feed, instant bidding button, custom bid input, buy-now checkout, and bidder registration.
- [`DBuySellView.jsx`](file:///d:/E-AucSell2/client/src/components/DBuySellView.jsx): Direct buy/sell marketplace for fixed-price items with filter options, quick order placement, and seller contact modals.
- [`Sell.jsx`](file:///d:/E-AucSell2/client/src/components/Sell.jsx): Seller portal providing seller registration form (₹199 fee process), product creation modal (auction mode vs fixed price, starting price, reserve, images, time slots), and seller dashboard listing user's active products.
- [`AdminPanel.jsx`](file:///d:/E-AucSell2/client/src/components/AdminPanel.jsx): Executive dashboard tailored for `admin` and `main` roles to inspect platform revenue stats, approve/reject pending listings, freeze accounts, and view live system logs.
- [`VoiceSearch.jsx`](file:///d:/E-AucSell2/client/src/VoiceSearch.jsx): Interactive microphone modal triggering the Python speech recognition backend service to translate voice input into text search queries.
- [`Login.jsx`](file:///d:/E-AucSell2/client/src/Login.jsx): Authentication modal handling user login, registration, and quick sign-in with pre-filled demo accounts.
- [`ProfileSettings.jsx`](file:///d:/E-AucSell2/client/src/components/ProfileSettings.jsx): User profile management for updating delivery address, contact details, payment preferences (UPI/Card/COD), and wallet top-ups.
- [`Orders.jsx`](file:///d:/E-AucSell2/client/src/components/Orders.jsx): Order tracking overview for buyers and sellers with instant digital receipt generation (`ReceiptModal.jsx`).

---

## ⚡ 3. Backend Architecture (Server & Services)

The backend layer is split into a **Node.js/Express Server** (handling authentication, auctions, orders, and real-time Socket.IO communication) and a lightweight **Python Flask Service** (handling voice recognition).

### 🛠️ Core Technologies
- **Runtime:** Node.js (ES Modules syntax)
- **Framework:** Express 4.21 (`express`)
- **Real-time Server:** Socket.IO 4.8 (`socket.io`)
- **Database Driver:** Mongoose 9.7 (`mongoose`)
- **Security & Tokens:** JSON Web Tokens (`jsonwebtoken`), BcryptJS (`bcryptjs`)
- **Voice Engine:** Python 3 + Flask + `speech_recognition` + Google Speech API

---

### 📡 Node.js Backend Workflow & Key Endpoints

The primary server ([`server/src/index.js`](file:///d:/E-AucSell2/server/src/index.js)) exposes RESTful API endpoints and WebSocket channels:

#### 1. Authentication & Role-Based Access Control (RBAC)
- `POST /api/auth/register` - Registers a new user account with hashed password (`bcrypt`).
- `POST /api/auth/login` - Authenticates credentials and issues a signed JWT token containing user ID and role (`user`, `admin`, or `main`).
- `GET /api/auth/me` - Validates JWT header (`Authorization: Bearer <token>`) and returns user profile.

#### 2. Products & Auctions API
- `GET /api/listings` - Returns list of approved & active products with current bid stats.
- `POST /api/listings` - Submits a new product for sale (requires seller registration).
- `POST /api/listings/:id/register-bidder` - Registers a user to participate in specific slot auctions.
- `POST /api/listings/:id/buy-now` - Instantly purchases an item at the Buy-Now price, creating an order and closing the auction.

#### 3. Seller & Admin Operations
- `POST /api/seller/register` - Pays the ₹199 seller registration fee from user wallet and elevates user privileges.
- `GET /api/admin/pending-listings` - Lists items awaiting moderation (`admin` and `main` roles).
- `PATCH /api/admin/listings/:id/status` - Approves or rejects seller listings.
- `GET /api/admin/stats` - Exposes platform metrics (total users, active auctions, revenue generated, completed orders).

#### 4. Real-time Bidding via WebSockets (`Socket.IO`)
- When a user joins an auction room or places a bid, the frontend emits `bid:place` with listing ID, bidder ID, and bid amount.
- Server validates that:
  1. The listing exists and is active.
  2. The bid amount exceeds `currentPrice` + minimum increment.
  3. The bidder is not bidding against themselves (optional rule enforcement).
- Upon validation, the server updates `currentPrice`, records the bid in memory/database, and broadcasts `bid:placed` to all connected clients in real-time.

---

### 🎙️ Voice Recognition Microservice ([`server/pythoncode.py`](file:///d:/E-AucSell2/server/pythoncode.py))

A separate Flask microservice listens on port **5001** for voice search queries:
- `GET /listen`
  - Captures ambient audio via `speech_recognition.Microphone()`.
  - Adjusts for ambient background noise.
  - Sends audio buffer to Google Speech Recognition API (`recognize_google`).
  - Returns JSON response `{ success: true, text: "laptop" }` back to the React VoiceSearch modal.

---

## 💾 4. Database Architecture & Data Models

E-AucSell features a **hybrid persistence system**:
1. **MongoDB Database (Primary):** Connected via Mongoose (`mongodb://127.0.0.1:27017/eaucsell`).
2. **In-Memory Store (Fallback):** If MongoDB server is offline, the app seamlessly degrades to an in-memory data store seeded with demo products, users, and pre-configured auction slots so development and demo testing never fail.

### 👤 User Model Schema (`server/src/models/User.js`)

```javascript
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin', 'main'], default: 'user' },
  sellerRegistered: { type: Boolean, default: false },
  wallet: { type: Number, default: 25000 },
  phone: { type: String, default: '' },
  address: {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: 'Gujarat' },
    pin: { type: String, default: '' }
  },
  paymentPreference: { type: String, enum: ['upi', 'card', 'cod'], default: 'cod' },
  upiId: { type: String, default: '' },
  cardNumber: { type: String, default: '' },
  cardExpiry: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});
```

---

## 👑 5. Role & Permission Hierarchy

E-AucSell enforces strict role-based access control (RBAC):

| Role | Access Level | Description |
| :--- | :--- | :--- |
| **`user`** | Standard User | Can browse items, register as seller (₹199 fee), create product listings, place real-time bids, purchase via Buy Now, manage personal profile, and view order history. |
| **`admin`** | Administrator | Has all `user` capabilities + access to Admin Panel, review/approve seller listings, manage platform users, freeze accounts, and inspect audit logs. |
| **`main`** | Super Admin / Owner | Highest priority role (`Main Sir`). Has all `admin` capabilities + exclusive platform revenue analytics, master reset tools, and platform configuration overrides. |

### 🔐 Default Demo Accounts

| Role | Email | Password | Pre-loaded Wallet |
| :--- | :--- | :--- | :--- |
| **User** | `user@eaucsell.com` | `user123` | ₹50,000 |
| **Admin** | `admin@eaucsell.com` | `admin123` | ₹125,000 |
| **Main Sir** | `main@eaucsell.com` | `main123` | ₹250,000 |

---

## 🚀 6. Installation & Execution Guide

### Prerequisites
- **Node.js:** v18+ & npm
- **Python:** 3.8+ (with `pip install flask flask-cors SpeechRecognition PyAudio`)
- **MongoDB:** (Optional) Local MongoDB running on port 27017 or MongoDB Atlas URI in `.env`.

### Step 1: Install Dependencies
Run the unified installer script from the project root:
```bash
npm run install:all
```

### Step 2: Configure Environment Variables
Create a `.env` file in `server/.env`:
```env
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
JWT_SECRET=super-secret-jwt-key
MONGO_URI=mongodb://127.0.0.1:27017/eaucsell
```

### Step 3: Launch Application
Run the concurrent dev command from the root folder:
```bash
npm run dev
```

This launches three concurrent services:
1. **Node Server API & Socket.IO:** `http://localhost:5000`
2. **React Vite Frontend:** `http://localhost:5173`
3. **Python Voice Recognition Server:** `http://localhost:5001`

---
*Documentation maintained by E-AucSell Core Engineering Team.*
