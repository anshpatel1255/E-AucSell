import 'dotenv/config';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { v4 as uuid } from 'uuid';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';

const PORT = process.env.PORT || 5000;
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const SELLER_REGISTRATION_FEE = 199;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/eaucsell';

// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB successfully!'))
  .catch((err) => {
    console.error('Failed to connect to MongoDB. Fallback database is active:', err.message);
  });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { type: String, default: 'user' },
  sellerRegistered: { type: Boolean, default: false },
  wallet: { type: Number, default: 25000 },
  phone: { type: String, default: '' },
  address: {
    street: { type: String, default: '' },
    city: { type: String, default: '' },
    state: { type: String, default: 'Gujarat' },
    pin: { type: String, default: '' }
  },
  paymentPreference: { type: String, default: 'cod' },
  upiId: { type: String, default: '' },
  cardNumber: { type: String, default: '' },
  cardExpiry: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.models.User || mongoose.model('User', userSchema);

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: CLIENT_ORIGIN, credentials: true }
});

app.use(cors({ origin: CLIENT_ORIGIN, credentials: true }));
app.use(express.json());

const hash = (password) => bcrypt.hashSync(password, 10);
const now = Date.now();

// Default users with phone numbers and addresses
const users = [
  {
    id: 'u-main',
    name: 'Main Sir',
    email: 'main@eaucsell.com',
    passwordHash: hash('main123'),
    role: 'main',
    sellerRegistered: true,
    wallet: 250000,
    phone: '9876543210',
    address: { street: 'Main Headquarters', city: 'Ahmedabad', state: 'Gujarat', pin: '380001' },
    paymentPreference: 'upi',
    upiId: 'main@upi',
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 120).toISOString()
  },
  {
    id: 'u-admin',
    name: 'Admin Team',
    email: 'admin@eaucsell.com',
    passwordHash: hash('admin123'),
    role: 'admin',
    sellerRegistered: true,
    wallet: 125000,
    phone: '9876543211',
    address: { street: 'Admin Square Office', city: 'Mumbai', state: 'Maharashtra', pin: '400001' },
    paymentPreference: 'card',
    cardNumber: '4111222233334444',
    cardExpiry: '12/28',
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 80).toISOString()
  },
  {
    id: 'u-user',
    name: 'Demo User',
    email: 'user@eaucsell.com',
    passwordHash: hash('user123'),
    role: 'user',
    sellerRegistered: false,
    wallet: 50000,
    phone: '9876543212',
    address: { street: '123 Residency St', city: 'Ahmedabad', state: 'Gujarat', pin: '380015' },
    paymentPreference: 'cod',
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 15).toISOString()
  }
];

const categories = ['Electronics', 'Fashion', 'Collectibles', 'Home', 'Vehicles', 'Luxury', 'Gaming'];

// Slots definition
const auctionSlots = [
  { id: 'morning', name: 'Morning Premium (09:00 AM - 12:00 PM)', startHour: 9, endHour: 12 },
  { id: 'afternoon', name: 'Afternoon Rush (03:00 PM - 06:00 PM)', startHour: 15, endHour: 18 },
  { id: 'night', name: 'Midnight Madness (12:00 AM - 01:00 AM)', startHour: 0, endHour: 1 }
];

// Initial listings including slots, standard auctions and D-Buy_Sell (mode: 'auction' or 'dbs')
const listings = [
  {
    id: 'l-1',
    title: 'Sony WH-1000XM5 Wireless Headphones',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'auction',
    mode: 'auction', // auction or dbs
    slotId: 'morning',
    slotFee: 99,
    registeredBidders: ['u-user'], // Demo User is pre-registered
    startingPrice: 9999,
    currentPrice: 14250,
    buyNowPrice: 22999,
    status: 'approved',
    condition: 'Like new',
    location: 'Ahmedabad',
    endsAt: new Date(now + 1000 * 60 * 45).toISOString(),
    description: 'Premium noise cancelling headphones with clean sound, original pouch, and fast shipping.'
  },
  {
    id: 'l-2',
    title: 'Apple iPhone 15 Pro 256GB',
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=900&q=80',
    sellerId: 'u-main',
    sellerName: 'Main Sir',
    type: 'auction',
    mode: 'auction',
    slotId: 'afternoon',
    slotFee: 149,
    registeredBidders: [],
    startingPrice: 65999,
    currentPrice: 78200,
    buyNowPrice: 93000,
    status: 'approved',
    condition: 'Excellent',
    location: 'Mumbai',
    endsAt: new Date(now + 1000 * 60 * 60 * 3).toISOString(),
    description: 'Unlocked phone, titanium finish, bill available, 98% battery health.'
  },
  {
    id: 'l-3',
    title: 'Nike Air Jordan Retro Sneakers',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=80',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'auction',
    mode: 'auction',
    slotId: null,
    slotFee: 0,
    registeredBidders: [],
    startingPrice: 5999,
    currentPrice: 8700,
    buyNowPrice: 13999,
    status: 'approved',
    condition: 'New',
    location: 'Delhi',
    endsAt: new Date(now + 1000 * 60 * 75).toISOString(),
    description: 'Collector pair, size 9, unused, box included.'
  },
  {
    id: 'l-4',
    title: 'Vintage Automatic Watch',
    category: 'Luxury',
    image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80',
    sellerId: 'u-main',
    sellerName: 'Main Sir',
    type: 'auction',
    mode: 'auction',
    slotId: 'night',
    slotFee: 199,
    registeredBidders: [],
    startingPrice: 15000,
    currentPrice: 21600,
    buyNowPrice: 32000,
    status: 'approved',
    condition: 'Serviced',
    location: 'Surat',
    endsAt: new Date(now + 1000 * 60 * 60 * 7).toISOString(),
    description: 'Elegant automatic watch for collectors. Recently serviced and inspected.'
  },
  {
    id: 'l-5',
    title: 'Gaming Monitor 27 inch 165Hz',
    category: 'Gaming',
    image: 'https://images.unsplash.com/photo-1593640495253-23196b27a87f?auto=format&fit=crop&w=900&q=80',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'fixed',
    mode: 'auction',
    slotId: null,
    slotFee: 0,
    registeredBidders: [],
    startingPrice: 11999,
    currentPrice: 11999,
    buyNowPrice: 11999,
    status: 'approved',
    condition: 'Refurbished',
    location: 'Pune',
    endsAt: new Date(now + 1000 * 60 * 60 * 24).toISOString(),
    description: 'Fast refresh monitor with HDMI and DisplayPort, tested and ready.'
  },
  {
    id: 'l-6',
    title: 'Royal Enfield Classic Helmet',
    category: 'Vehicles',
    image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
    sellerId: 'u-main',
    sellerName: 'Main Sir',
    type: 'auction',
    mode: 'auction',
    slotId: null,
    slotFee: 0,
    registeredBidders: [],
    startingPrice: 1999,
    currentPrice: 3150,
    buyNowPrice: 4999,
    status: 'approved',
    condition: 'Good',
    location: 'Vadodara',
    endsAt: new Date(now + 1000 * 60 * 110).toISOString(),
    description: 'Rider helmet with visor, clean padding, and safe packaging.'
  },
  // D-Buy_Sell (OLX Style) Listings
  {
    id: 'dbs-1',
    title: 'Gamer Setup PC (RTX 4070)',
    category: 'Gaming',
    image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=80',
    sellerId: 'u-user',
    sellerName: 'Demo User',
    sellerPhone: '9876543212',
    type: 'fixed',
    mode: 'dbs',
    startingPrice: 75000,
    currentPrice: 75000,
    buyNowPrice: 75000,
    status: 'approved',
    condition: 'Like New',
    location: 'Ahmedabad',
    description: 'Direct buy gaming PC, RTX 4070, 32GB RAM, AMD Ryzen 7. Contact directly to bargain.',
    createdAt: new Date(now - 1000 * 60 * 60 * 2).toISOString()
  },
  {
    id: 'dbs-2',
    title: 'Hyundai i20 Asta 2021',
    category: 'Vehicles',
    image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80',
    sellerId: 'u-main',
    sellerName: 'Main Sir',
    sellerPhone: '9876543210',
    type: 'fixed',
    mode: 'dbs',
    startingPrice: 620000,
    currentPrice: 620000,
    buyNowPrice: 620000,
    status: 'approved',
    condition: 'Excellent',
    location: 'Mumbai',
    description: 'First owner Hyundai i20. Top model with sunroof, 25,000 km driven. Fully insured.',
    createdAt: new Date(now - 1000 * 60 * 60 * 8).toISOString()
  },
  {
    id: 'dbs-3',
    title: 'Premium Leather Jacket',
    category: 'Fashion',
    image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    sellerPhone: '9876543211',
    type: 'fixed',
    mode: 'dbs',
    startingPrice: 3500,
    currentPrice: 3500,
    buyNowPrice: 3500,
    status: 'approved',
    condition: 'Good',
    location: 'Delhi',
    description: 'Genuine leather jacket, black color, size L. Hardly worn twice.',
    createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString()
  }
];

const bids = [
  { id: uuid(), listingId: 'l-1', userId: 'u-user', userName: 'Demo User', amount: 14250, createdAt: new Date(now - 1000 * 60 * 8).toISOString() },
  { id: uuid(), listingId: 'l-2', userId: 'u-user', userName: 'Demo User', amount: 78200, createdAt: new Date(now - 1000 * 60 * 25).toISOString() },
  { id: uuid(), listingId: 'l-3', userId: 'u-user', userName: 'Demo User', amount: 8700, createdAt: new Date(now - 1000 * 60 * 12).toISOString() }
];

const orders = [
  {
    id: uuid(),
    listingId: 'l-5',
    title: 'Gaming Monitor 27 inch 165Hz',
    userId: 'u-user',
    buyerName: 'Demo User',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    amount: 11999,
    commission: 300, // 2.5% commission
    status: 'paid',
    paymentMethod: 'cod',
    deliveryState: 'Gujarat',
    deliveryAddress: '123 Residency St, Ahmedabad - 380015',
    createdAt: new Date(now - 1000 * 60 * 60 * 20).toISOString()
  }
];

const contactLogs = [];

// Helper to remove password hashes for client safety
function publicUser(user) {
  const { passwordHash, ...safe } = user;
  return safe;
}

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
}

// Auth Middleware
function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Login required' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    const user = users.find((item) => item.id === payload.id);
    if (!user) return res.status(401).json({ message: 'Account not found' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' });
  }
}

function requireRole(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'You do not have permission for this action' });
    }
    next();
  };
}

function listingWithMeta(listing) {
  const listingBids = bids
    .filter((bid) => bid.listingId === listing.id)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  return {
    ...listing,
    bids: listingBids.slice(0, 8),
    bidCount: listingBids.length,
    highestBid: listingBids[0] || null
  };
}

function platformStats() {
  const approvedAuctions = listings.filter((item) => item.mode === 'auction' && item.status === 'approved' && new Date(item.endsAt) > new Date());
  return {
    users: users.length,
    listings: listings.length,
    activeAuctions: approvedAuctions.length,
    pendingListings: listings.filter((item) => item.status === 'pending').length,
    orders: orders.length,
    volume: orders.reduce((sum, order) => sum + order.amount, 0),
    bids: bids.length,
    registrationFee: SELLER_REGISTRATION_FEE
  };
}

// Background checker for ending auctions
function checkAndCloseAuctions() {
  const currentTime = new Date();
  listings.forEach((listing) => {
    if (listing.mode === 'auction' && listing.status === 'approved' && new Date(listing.endsAt) <= currentTime) {
      // Find bids for this listing
      const listingBids = bids
        .filter((bid) => bid.listingId === listing.id)
        .sort((a, b) => b.amount - a.amount);

      if (listingBids.length > 0) {
        const winnerBid = listingBids[0];
        const winner = users.find((u) => u.id === winnerBid.userId);
        const seller = users.find((u) => u.id === listing.sellerId);

        if (winner) {
          // Process purchase
          const amount = winnerBid.amount;
          const commAmt = Math.round(amount * 0.025); // 2.5% commission
          const payout = amount - commAmt;

          // Deduct from winner
          winner.wallet = Math.max(0, winner.wallet - amount);
          // Pay seller
          if (seller) {
            seller.wallet += payout;
          }

          listing.status = 'sold';

          // Create order
          const order = {
            id: uuid(),
            listingId: listing.id,
            title: listing.title,
            userId: winner.id,
            buyerName: winner.name,
            sellerId: listing.sellerId,
            sellerName: listing.sellerName || seller?.name || 'Seller',
            amount,
            commission: commAmt,
            status: 'paid',
            paymentMethod: winner.paymentPreference || 'cod',
            deliveryState: winner.address?.state || 'Gujarat',
            deliveryAddress: winner.address ? `${winner.address.street}, ${winner.address.city} - ${winner.address.pin}` : 'Default Address',
            createdAt: new Date().toISOString()
          };

          orders.unshift(order);
          io.emit('listing:sold', { listing: listingWithMeta(listing), order });
        }
      } else {
        // No bids, mark as expired
        listing.status = 'expired';
        io.emit('listing:update', listingWithMeta(listing));
      }

      // Refund slot fee to all users who registered but did not win (if it was a slot auction)
      if (listing.slotFee > 0 && listing.registeredBidders && listing.registeredBidders.length > 0) {
        const winnerId = listingBids.length > 0 ? listingBids[0].userId : null;
        listing.registeredBidders.forEach((bidderId) => {
          if (bidderId !== winnerId) {
            const registeredUser = users.find((u) => u.id === bidderId);
            if (registeredUser) {
              registeredUser.wallet += listing.slotFee; // Refund entry fee
            }
          }
        });
      }
    }
  });
}

// Schedule checker check every 10 seconds
setInterval(checkAndCloseAuctions, 10000);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'E-AucSell API' });
});

// Update Profile API
app.patch('/api/me/profile', auth, (req, res) => {
  const { phone, street, city, state, pin, paymentPreference, upiId, cardNumber, cardExpiry } = req.body;
  
  if (phone) req.user.phone = phone;
  if (paymentPreference) req.user.paymentPreference = paymentPreference;
  if (upiId) req.user.upiId = upiId;
  if (cardNumber) req.user.cardNumber = cardNumber;
  if (cardExpiry) req.user.cardExpiry = cardExpiry;

  if (street || city || state || pin) {
    req.user.address = {
      street: street || req.user.address?.street || '',
      city: city || req.user.address?.city || '',
      state: state || req.user.address?.state || '',
      pin: pin || req.user.address?.pin || ''
    };
  }

  res.json({ user: publicUser(req.user), message: 'Profile updated successfully' });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required' });
  if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ message: 'Email already exists' });
  }

  const passwordHash = hash(password);
  const user = {
    id: uuid(),
    name,
    email: email.toLowerCase(),
    passwordHash: passwordHash,
    role: 'user',
    sellerRegistered: false,
    wallet: 25000,
    phone: phone || '',
    address: { street: '', city: '', state: 'Gujarat', pin: '' },
    paymentPreference: 'cod',
    createdAt: new Date().toISOString()
  };

  // Store in MongoDB if active
  if (mongoose.connection.readyState === 1) {
    try {
      const dbUser = new UserModel({
        name,
        email: email.toLowerCase(),
        passwordHash: passwordHash,
        phone: phone || '',
        wallet: 25000,
        address: { street: '', city: '', state: 'Gujarat', pin: '' }
      });
      await dbUser.save();
      console.log(`Saved user ${email} in MongoDB`);
    } catch (err) {
      console.error('Failed to store registered user in MongoDB:', err.message);
    }
  }

  users.push(user);
  res.status(201).json({ token: signToken(user), user: publicUser(user) });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  let user = users.find((item) => item.email.toLowerCase() === String(email || '').toLowerCase());
  
  if (!user && mongoose.connection.readyState === 1) {
    try {
      const dbUser = await UserModel.findOne({ email: String(email || '').toLowerCase() });
      if (dbUser && bcrypt.compareSync(password || '', dbUser.passwordHash)) {
        user = {
          id: dbUser._id.toString(),
          name: dbUser.name,
          email: dbUser.email,
          passwordHash: dbUser.passwordHash,
          role: dbUser.role,
          sellerRegistered: dbUser.sellerRegistered,
          wallet: dbUser.wallet,
          phone: dbUser.phone,
          address: dbUser.address,
          paymentPreference: dbUser.paymentPreference,
          upiId: dbUser.upiId,
          cardNumber: dbUser.cardNumber,
          cardExpiry: dbUser.cardExpiry,
          createdAt: dbUser.createdAt.toISOString()
        };
        users.push(user);
      }
    } catch (err) {
      console.error('Failed to load user from MongoDB:', err.message);
    }
  }

  if (!user || !bcrypt.compareSync(password || '', user.passwordHash)) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }
  res.json({ token: signToken(user), user: publicUser(user) });
});

app.get('/api/auth/me', auth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

app.get('/api/categories', (_req, res) => {
  res.json({ categories });
});

// Timed slots endpoint
app.get('/api/auction-slots', (_req, res) => {
  checkAndCloseAuctions();
  const list = auctionSlots.map((slot) => {
    const activeListings = listings
      .filter((item) => item.mode === 'auction' && item.slotId === slot.id && item.status === 'approved')
      .map(listingWithMeta);
    return { ...slot, listings: activeListings };
  });
  res.json({ slots: list });
});

// Slot Register endpoint
app.post('/api/listings/:id/register-slot', auth, (req, res) => {
  const listing = listings.find((item) => item.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.status !== 'approved') return res.status(400).json({ message: 'Listing is not active' });
  
  if (!listing.slotFee) return res.status(400).json({ message: 'No slot fee required for this listing' });
  
  if (!listing.registeredBidders) listing.registeredBidders = [];
  if (listing.registeredBidders.includes(req.user.id)) {
    return res.json({ message: 'Already registered for this live auction slot' });
  }

  if (req.user.wallet < listing.slotFee) {
    return res.status(400).json({ message: `Insufficient wallet balance to register. Fee is ₹${listing.slotFee}.` });
  }

  req.user.wallet -= listing.slotFee;
  listing.registeredBidders.push(req.user.id);
  
  io.emit('stats:update', platformStats());
  io.emit('listing:update', listingWithMeta(listing));

  res.json({ user: publicUser(req.user), listing: listingWithMeta(listing), message: 'Registered successfully!' });
});

app.get('/api/listings', (req, res) => {
  checkAndCloseAuctions();
  const { q = '', category = 'All', status = 'approved', mode = 'auction' } = req.query;
  const query = String(q).toLowerCase();
  
  const data = listings
    .filter((item) => status === 'all' || item.status === status)
    .filter((item) => item.mode === mode)
    .filter((item) => category === 'All' || item.category === category)
    .filter((item) => !query || item.title.toLowerCase().includes(query) || item.description.toLowerCase().includes(query))
    .map(listingWithMeta);
  res.json({ listings: data });
});

app.get('/api/listings/:id', (req, res) => {
  checkAndCloseAuctions();
  const listing = listings.find((item) => item.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json({ listing: listingWithMeta(listing) });
});

app.post('/api/seller/register', auth, (req, res) => {
  if (req.user.sellerRegistered) return res.json({ user: publicUser(req.user), message: 'Seller account already active' });
  if (req.user.wallet < SELLER_REGISTRATION_FEE) return res.status(400).json({ message: 'Insufficient wallet balance for registration fee' });

  req.user.wallet -= SELLER_REGISTRATION_FEE;
  req.user.sellerRegistered = true;
  io.emit('stats:update', platformStats());
  res.json({ user: publicUser(req.user), fee: SELLER_REGISTRATION_FEE, message: 'Seller registration completed' });
});

app.post('/api/listings', auth, (req, res) => {
  const requestedMode = req.body.mode || 'auction';
  if (requestedMode === 'auction' && !req.user.sellerRegistered && !['admin', 'main'].includes(req.user.role)) {
    return res.status(403).json({ message: `Pay registration fee of ₹${SELLER_REGISTRATION_FEE} before selling` });
  }

  const {
    title,
    category,
    image,
    type,
    startingPrice,
    buyNowPrice,
    condition,
    damagedParts,
    location,
    sellerMobile,
    sellerAddress,
    description,
    hours,
    mode = 'auction',
    slotId = null,
    slotFee = 0
  } = req.body;
  if (!title || !category || !startingPrice || !description) {
    return res.status(400).json({ message: 'Title, category, starting price, and description are required' });
  }

  const price = Number(startingPrice);
  const listing = {
    id: uuid(),
    title,
    category,
    image: image || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=900&q=80',
    sellerId: req.user.id,
    sellerName: req.user.name,
    sellerPhone: sellerMobile || req.user.phone || '9876543210',
    sellerAddress: sellerAddress || (req.user.address ? `${req.user.address.street}, ${req.user.address.city}, ${req.user.address.state} - ${req.user.address.pin}` : ''),
    type: type || 'auction',
    mode: mode, // auction or dbs
    slotId: slotId,
    slotFee: Number(slotFee),
    registeredBidders: [],
    startingPrice: price,
    currentPrice: price,
    buyNowPrice: Number(buyNowPrice || price),
    status: mode === 'dbs' || ['admin', 'main'].includes(req.user.role) ? 'approved' : 'pending',
    condition: condition || 'Good',
    damagedParts: damagedParts || 'None reported',
    location: location || 'India',
    endsAt: new Date(Date.now() + 1000 * 60 * 60 * Number(hours || 24)).toISOString(),
    description
  };
  listings.unshift(listing);
  io.emit('listing:new', listingWithMeta(listing));
  io.emit('stats:update', platformStats());
  res.status(201).json({ listing: listingWithMeta(listing) });
});

app.post('/api/listings/:id/bids', auth, (req, res) => {
  const listing = listings.find((item) => item.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.status !== 'approved') return res.status(400).json({ message: 'Listing is not active yet' });
  if (listing.sellerId === req.user.id) return res.status(400).json({ message: 'You cannot bid on your own listing' });
  if (new Date(listing.endsAt) <= new Date()) return res.status(400).json({ message: 'Auction has ended' });

  // If this is a slot auction requiring fee, verify bidder is registered
  if (listing.slotFee > 0) {
    if (!listing.registeredBidders || !listing.registeredBidders.includes(req.user.id)) {
      return res.status(403).json({ message: `You must register for this auction slot first and pay the entry fee of ₹${listing.slotFee}` });
    }
  }

  const amount = Number(req.body.amount);
  const minBid = listing.currentPrice + 100;
  if (!amount || amount < minBid) return res.status(400).json({ message: `Bid must be at least ₹${minBid}` });
  if (req.user.wallet < amount) return res.status(400).json({ message: 'Bid amount is greater than wallet balance' });

  const bid = {
    id: uuid(),
    listingId: listing.id,
    userId: req.user.id,
    userName: req.user.name,
    amount,
    createdAt: new Date().toISOString()
  };
  listing.currentPrice = amount;
  bids.unshift(bid);
  const updated = listingWithMeta(listing);
  io.emit('bid:new', { listing: updated, bid });
  io.emit('stats:update', platformStats());
  res.status(201).json({ listing: updated, bid });
});

app.post('/api/listings/:id/buy', auth, (req, res) => {
  const listing = listings.find((item) => item.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.status !== 'approved') return res.status(400).json({ message: 'Listing is not available' });
  if (listing.sellerId === req.user.id) return res.status(400).json({ message: 'You cannot buy your own listing' });
  
  const price = listing.buyNowPrice || listing.currentPrice;
  if (req.user.wallet < price) return res.status(400).json({ message: 'Insufficient wallet balance' });

  // Calculate platform commission (2.5%) for standard or slot auctions. OLX/DBS is free.
  const commAmt = listing.mode === 'dbs' ? 0 : Math.round(price * 0.025);
  const payout = price - commAmt;

  req.user.wallet -= price;
  const seller = users.find((u) => u.id === listing.sellerId);
  if (seller) {
    seller.wallet += payout;
  }

  listing.status = 'sold';
  const order = {
    id: uuid(),
    listingId: listing.id,
    title: listing.title,
    userId: req.user.id,
    buyerName: req.user.name,
    sellerId: listing.sellerId,
    sellerName: listing.sellerName || seller?.name || 'Seller',
    amount: price,
    commission: commAmt,
    status: 'paid',
    paymentMethod: req.user.paymentPreference || 'cod',
    deliveryState: req.user.address?.state || 'Gujarat',
    deliveryAddress: req.user.address ? `${req.user.address.street}, ${req.user.address.city} - ${req.user.address.pin}` : 'Default Address',
    createdAt: new Date().toISOString()
  };
  orders.unshift(order);
  io.emit('listing:sold', { listing: listingWithMeta(listing), order });
  io.emit('stats:update', platformStats());
  res.status(201).json({ order, user: publicUser(req.user), listing: listingWithMeta(listing) });
});

// D-Buy_Sell (OLX Style) direct contact log
app.post('/api/dbs/listings/:id/contact', auth, (req, res) => {
  const listing = listings.find((item) => item.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  
  const log = {
    id: uuid(),
    listingId: listing.id,
    listingTitle: listing.title,
    buyerId: req.user.id,
    buyerName: req.user.name,
    buyerPhone: req.user.phone,
    sellerId: listing.sellerId,
    sellerName: listing.sellerName,
    sellerPhone: listing.sellerPhone || '9876543210',
    createdAt: new Date().toISOString()
  };
  
  contactLogs.unshift(log);
  res.json({ message: 'Seller contact requested!', sellerPhone: log.sellerPhone, log });
});

app.get('/api/me/activity', auth, (req, res) => {
  const myOrders = orders.filter((order) => order.userId === req.user.id || order.sellerId === req.user.id);
  const myBids = bids.filter((bid) => bid.userId === req.user.id);
  const myListings = listings.filter((listing) => listing.sellerId === req.user.id).map(listingWithMeta);
  res.json({ orders: myOrders, bids: myBids, listings: myListings });
});

app.get('/api/admin/overview', auth, requireRole('admin', 'main'), (_req, res) => {
  res.json({
    stats: platformStats(),
    users: users.map(publicUser),
    listings: listings.map(listingWithMeta),
    orders,
    bids,
    contactLogs
  });
});

app.patch('/api/admin/listings/:id/status', auth, requireRole('admin', 'main'), (req, res) => {
  const listing = listings.find((item) => item.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  const nextStatus = req.body.status;
  if (!['approved', 'rejected', 'pending', 'sold', 'expired'].includes(nextStatus)) {
    return res.status(400).json({ message: 'Invalid status' });
  }
  listing.status = nextStatus;
  const updated = listingWithMeta(listing);
  io.emit('listing:update', updated);
  io.emit('stats:update', platformStats());
  res.json({ listing: updated });
});

app.patch('/api/admin/users/:id/role', auth, requireRole('main'), (req, res) => {
  const user = users.find((item) => item.id === req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!['user', 'admin', 'main'].includes(req.body.role)) return res.status(400).json({ message: 'Invalid role' });
  user.role = req.body.role;
  io.emit('stats:update', platformStats());
  res.json({ user: publicUser(user) });
});

io.on('connection', (socket) => {
  socket.emit('stats:update', platformStats());
});

server.listen(PORT, () => {
  console.log(`E-AucSell API running on http://localhost:${PORT}`);
});
