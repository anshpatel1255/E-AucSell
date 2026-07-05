# E-AucSell

A dynamic eBay-inspired auction marketplace built with React, Node.js, Express, Socket.IO, and JWT role-based authentication.

## Roles

- `user`: browse products, register to sell, list auctions, place bids, buy now, view orders and history.
- `admin`: all user abilities plus manage users, approve/reject listings, monitor bids and orders.
- `main`: highest priority account with all admin abilities plus platform statistics and main control access.

## Demo Accounts

| Role | Email | Password |
| --- | --- | --- |
| User | `user@eaucsell.com` | `user123` |
| Admin | `admin@eaucsell.com` | `admin123` |
| Main Sir | `main@eaucsell.com` | `main123` |

## Run

```bash
npm run install:all
npm run dev
```

- Frontend: http://localhost:5173
- Backend API: http://localhost:5000

The backend uses in-memory demo data so the app works immediately after install.
