# E-AucSell - Realtime Auction Marketplace

A dynamic eBay-inspired auction marketplace built with React 18, Node.js, Express, Socket.IO, JWT role-based authentication, MongoDB, and Python Voice Search microservice.

> 📖 **Full System Architecture & Technical Documentation**: See [`PROJECT_ARCHITECTURE.md`](file:///d:/E-AucSell2/PROJECT_ARCHITECTURE.md) for full breakdown of Frontend components, Backend APIs, WebSockets, Database schemas, and Python Flask microservice.

---

## 🔑 Roles & Hierarchy

- **`user`**: browse products, register to sell (₹199 fee), list auctions, place real-time bids, buy now, view orders & receipts.
- **`admin`**: all user abilities + manage users, approve/reject pending listings, monitor bids and orders.
- **`main`**: highest priority account (`Main Sir`) with all admin abilities + platform statistics, revenue analytics, and main control access.

## 🔐 Demo Accounts

| Role | Email | Password | Wallet Balance |
| --- | --- | --- | --- |
| **User** | `user@eaucsell.com` | `user123` | ₹50,000 |
| **Admin** | `admin@eaucsell.com` | `admin123` | ₹125,000 |
| **Main Sir** | `main@eaucsell.com` | `main123` | ₹250,000 |

## 🚀 How to Run

```bash
npm run install:all
npm run dev
```

- **Frontend Application:** [http://localhost:5173](http://localhost:5173)
- **Node.js Backend API & WebSockets:** [http://localhost:5000](http://localhost:5000)
- **Python Voice Recognition Microservice:** [http://localhost:5001](http://localhost:5001)

The backend connects to MongoDB if available (`mongodb://127.0.0.1:27017/eaucsell`) and automatically falls back to an in-memory data store so the app works immediately after installation.
