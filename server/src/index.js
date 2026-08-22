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
import UserModel from './models/User.js';
import allProducts from "./data/allProducts.js";
// Connect to MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('Connected to MongoDB successfully!'))
  .catch((err) => {
    console.error('Failed to connect to MongoDB. Fallback database is active:', err.message);
  });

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
    address: { street: 'Main Headquarters, SG Highway', city: 'Ahmedabad', state: 'Gujarat', pin: '380001' },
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
    address: { street: 'Admin Square Office, Nariman Point', city: 'Mumbai', state: 'Maharashtra', pin: '400001' },
    paymentPreference: 'card',
    cardNumber: '4111222233334444',
    cardExpiry: '12/28',
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 80).toISOString()
  },
  {
    id: 'u-manager',
    name: 'Manager Team',
    email: 'manager@eaucsell.com',
    passwordHash: hash('manager123'),
    role: 'manager',
    sellerRegistered: true,
    wallet: 85000,
    phone: '9876543215',
    address: { street: 'Operations Complex, Sector 18', city: 'Gurugram', state: 'Haryana', pin: '122001' },
    paymentPreference: 'upi',
    upiId: 'manager@eaucsell',
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 45).toISOString()
  },
  {
    id: 'u-delivery',
    name: 'Ravi Kumar (Express Delivery)',
    email: 'delivery@eaucsell.com',
    passwordHash: hash('delivery123'),
    role: 'delivery',
    sellerRegistered: false,
    wallet: 2850,
    phone: '9876543214',
    address: { street: 'Delivery Hub 4, Satellite Road', city: 'Ahmedabad', state: 'Gujarat', pin: '380015' },
    paymentPreference: 'upi',
    upiId: 'ravi.delivery@upi',
    vehicleType: 'Bike',
    vehicleNumber: 'GJ-01-EA-4589',
    isAvailable: true,
    deliveryEarnings: 4350,
    deliveriesCompleted: 29,
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 30).toISOString()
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
    address: { street: '123 Residency St, Navrangpura', city: 'Ahmedabad', state: 'Gujarat', pin: '380015' },
    paymentPreference: 'cod',
    unpaidWinsCount: 0,
    wonAuctionsCount: 3,
    fraudRiskScore: 8,
    isRestricted: false,
    restrictedUntil: null,
    restrictionReason: '',
    wishlist: [],
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 15).toISOString()
  },
  {
    id: 'u-fake1',
    name: 'Rohan FakeBidder',
    email: 'fake1@eaucsell.com',
    passwordHash: hash('fake123'),
    role: 'user',
    sellerRegistered: false,
    wallet: 45000,
    phone: '9898112233',
    address: { street: '404 Ghost Street, Varachha', city: 'Surat', state: 'Gujarat', pin: '395006' },
    paymentPreference: 'cod',
    unpaidWinsCount: 3,
    wonAuctionsCount: 3,
    fraudRiskScore: 94,
    isRestricted: true,
    restrictedUntil: new Date(now + 1000 * 60 * 60 * 24 * 6).toISOString(),
    restrictionReason: 'AI Auto-Flag: 3 won auctions abandoned without payment within 48h. Troll/Fun bidding detected.',
    wishlist: [],
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 10).toISOString()
  },
  {
    id: 'u-fake2',
    name: 'Vikram Troll',
    email: 'troll@eaucsell.com',
    passwordHash: hash('troll123'),
    role: 'user',
    sellerRegistered: false,
    wallet: 30000,
    phone: '9898445566',
    address: { street: '12 Alkapuri Road', city: 'Vadodara', state: 'Gujarat', pin: '390007' },
    paymentPreference: 'upi',
    unpaidWinsCount: 2,
    wonAuctionsCount: 2,
    fraudRiskScore: 78,
    isRestricted: false,
    restrictedUntil: null,
    restrictionReason: 'High non-payment frequency flagged by AI fraud heuristics.',
    wishlist: [],
    createdAt: new Date(now - 1000 * 60 * 60 * 24 * 18).toISOString()
  }
];
// Seed default users to MongoDB if connected
async function seedDefaultUsers() {
  if (mongoose.connection.readyState === 1) {
    try {
      for (const defaultUser of users) {
        const exists = await UserModel.findOne({ email: defaultUser.email });
        if (!exists) {
          const dbUser = new UserModel({
            name: defaultUser.name,
            email: defaultUser.email,
            passwordHash: defaultUser.passwordHash,
            role: defaultUser.role,
            sellerRegistered: defaultUser.sellerRegistered,
            wallet: defaultUser.wallet,
            phone: defaultUser.phone,
            address: defaultUser.address,
            paymentPreference: defaultUser.paymentPreference,
            upiId: defaultUser.upiId || '',
            cardNumber: defaultUser.cardNumber || '',
            cardExpiry: defaultUser.cardExpiry || '',
            unpaidWinsCount: defaultUser.unpaidWinsCount || 0,
            wonAuctionsCount: defaultUser.wonAuctionsCount || 0,
            fraudRiskScore: defaultUser.fraudRiskScore || 5,
            isRestricted: defaultUser.isRestricted || false,
            restrictedUntil: defaultUser.restrictedUntil || null,
            restrictionReason: defaultUser.restrictionReason || '',
            wishlist: defaultUser.wishlist || [],
            vehicleType: defaultUser.vehicleType || 'Bike',
            vehicleNumber: defaultUser.vehicleNumber || '',
            isAvailable: defaultUser.isAvailable !== undefined ? defaultUser.isAvailable : true,
            deliveryEarnings: defaultUser.deliveryEarnings || 0,
            deliveriesCompleted: defaultUser.deliveriesCompleted || 0
          });
          await dbUser.save();
          console.log(`Seeded default user ${defaultUser.email} to MongoDB`);
        }
      }
    } catch (err) {
      console.error('Failed to seed default users:', err.message);
    }
  }
}

// Run seeder once connected or check connection state
if (mongoose.connection.readyState === 1) {
  seedDefaultUsers();
} else {
  mongoose.connection.once('open', seedDefaultUsers);
}

const categories = ['Electronics', 'Fashion', 'Collectibles', 'Home', 'Vehicles', 'Luxury', 'Gaming'];

// Slots definition
// const auctionSlots = [
//   { id: 'morning', name: 'Morning Premium (09:00 AM - 12:00 PM)', startHour: 9, endHour: 12 },
//   { id: 'afternoon', name: 'Afternoon Rush (03:00 PM - 06:00 PM)', startHour: 15, endHour: 18 },
//   { id: 'night', name: 'Midnight Madness (12:00 AM - 01:00 AM)', startHour: 0, endHour: 1 }
// ];
const auctionSlots = [
  {
    id: 'morning-1',
    name: 'Morning Premium 1',
    startHour: 9,
    endHour: 10,
    startLabel: '09:00 AM',
    endLabel: '10:00 AM'
  },
  {
    id: 'morning-2',
    name: 'Morning Premium 2',
    startHour: 10.5,
    endHour: 11.5,
    startLabel: '10:30 AM',
    endLabel: '11:30 AM'
  },
  {
    id: 'afternoon',
    name: 'Afternoon Rush',
    startHour: 14,
    endHour: 15,
    startLabel: '02:00 PM',
    endLabel: '03:00 PM'
  },
  {
    id: 'evening',
    name: 'Evening Prime',
    startHour: 18,
    endHour: 19,
    startLabel: '06:00 PM',
    endLabel: '07:00 PM'
  },
  {
    id: 'night',
    name: 'Midnight Madness',
    startHour: 21,
    endHour: 22,
    startLabel: '09:00 PM',
    endLabel: '10:00 PM'
  }
];

// Initial listings including slots, standard auctions and D-Buy_Sell (mode: 'auction' or 'dbs')
// const listings = [
//   {
//     id: 'l-1',
//     title: 'Sony WH-1000XM5 Wireless Headphones',
//     category: 'Electronics',
//     image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=80',
//     sellerId: 'u-admin',
//     sellerName: 'Admin Team',
//     type: 'auction',
//     mode: 'auction', // auction or dbs
//     slotId: 'morning',
//     slotFee: 99,
//     registeredBidders: ['u-user'], // Demo User is pre-registered
//     startingPrice: 9999,
//     currentPrice: 14250,
//     buyNowPrice: 22999,
//     status: 'approved',
//     condition: 'Like new',
//     location: 'Ahmedabad',
//     endsAt: new Date(now + 1000 * 60 * 45).toISOString(),
//     description: 'Premium noise cancelling headphones with clean sound, original pouch, and fast shipping.'
//   },
  
//   {
//     id: 'l-3',
//     title: 'Nike Air Jordan Retro Sneakers',
//     category: 'Fashion',
//     image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=900&q=80',
//     sellerId: 'u-admin',
//     sellerName: 'Admin Team',
//     type: 'auction',
//     mode: 'auction',
//     slotId: null,
//     slotFee: 0,
//     registeredBidders: [],
//     startingPrice: 5999,
//     currentPrice: 8700,
//     buyNowPrice: 13999,
//     status: 'approved',
//     condition: 'New',
//     location: 'Delhi',
//     endsAt: new Date(now + 1000 * 60 * 75).toISOString(),
//     description: 'Collector pair, size 9, unused, box included.'
//   },
//   {
//     id: 'l-4',
//     title: 'Vintage Automatic Watch',
//     category: 'Luxury',
//     image: 'https://images.unsplash.com/photo-1523170335258-f5ed11844a49?auto=format&fit=crop&w=900&q=80',
//     sellerId: 'u-main',
//     sellerName: 'Main Sir',
//     type: 'auction',
//     mode: 'auction',
//     slotId: 'night',
//     slotFee: 199,
//     registeredBidders: [],
//     startingPrice: 15000,
//     currentPrice: 21600,
//     buyNowPrice: 32000,
//     status: 'approved',
//     condition: 'Serviced',
//     location: 'Surat',
//     endsAt: new Date(now + 1000 * 60 * 60 * 7).toISOString(),
//     description: 'Elegant automatic watch for collectors. Recently serviced and inspected.'
//   },
//   {
//     id: 'l-5',
//     title: 'Gaming Monitor 27 inch 165Hz',
//     category: 'Gaming',
//     image: 'https://images.unsplash.com/photo-1593640495253-23196b27a87f?auto=format&fit=crop&w=900&q=80',
//     sellerId: 'u-admin',
//     sellerName: 'Admin Team',
//     type: 'fixed',
//     mode: 'auction',
//     slotId: null,
//     slotFee: 0,
//     registeredBidders: [],
//     startingPrice: 11999,
//     currentPrice: 11999,
//     buyNowPrice: 11999,
//     status: 'approved',
//     condition: 'Refurbished',
//     location: 'Pune',
//     endsAt: new Date(now + 1000 * 60 * 60 * 24).toISOString(),
//     description: 'Fast refresh monitor with HDMI and DisplayPort, tested and ready.'
//   },
//   {
//     id: 'l-6',
//     title: 'Royal Enfield Classic Helmet',
//     category: 'Vehicles',
//     image: 'https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=900&q=80',
//     sellerId: 'u-main',
//     sellerName: 'Main Sir',
//     type: 'auction',
//     mode: 'auction',
//     slotId: null,
//     slotFee: 0,
//     registeredBidders: [],
//     startingPrice: 1999,
//     currentPrice: 3150,
//     buyNowPrice: 4999,
//     status: 'approved',
//     condition: 'Good',
//     location: 'Vadodara',
//     endsAt: new Date(now + 1000 * 60 * 110).toISOString(),
//     description: 'Rider helmet with visor, clean padding, and safe packaging.'
//   },
//   // D-Buy_Sell (OLX Style) Listings
//   {
//     id: 'dbs-1',
//     title: 'Gamer Setup PC (RTX 4070)',
//     category: 'Gaming',
//     image: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=900&q=80',
//     sellerId: 'u-user',
//     sellerName: 'Demo User',
//     sellerPhone: '9876543212',
//     type: 'fixed',
//     mode: 'dbs',
//     startingPrice: 75000,
//     currentPrice: 75000,
//     buyNowPrice: 75000,
//     status: 'approved',
//     condition: 'Like New',
//     location: 'Ahmedabad',
//     description: 'Direct buy gaming PC, RTX 4070, 32GB RAM, AMD Ryzen 7. Contact directly to bargain.',
//     createdAt: new Date(now - 1000 * 60 * 60 * 2).toISOString()
//   },
//   {
//     id: 'dbs-2',
//     title: 'Hyundai i20 Asta 2021',
//     category: 'Vehicles',
//     image: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=900&q=80',
//     sellerId: 'u-main',
//     sellerName: 'Main Sir',
//     sellerPhone: '9876543210',
//     type: 'fixed',
//     mode: 'dbs',
//     startingPrice: 620000,
//     currentPrice: 620000,
//     buyNowPrice: 620000,
//     status: 'approved',
//     condition: 'Excellent',
//     location: 'Mumbai',
//     description: 'First owner Hyundai i20. Top model with sunroof, 25,000 km driven. Fully insured.',
//     createdAt: new Date(now - 1000 * 60 * 60 * 8).toISOString()
//   },
//   {
//     id: 'dbs-3',
//     title: 'Premium Leather Jacket',
//     category: 'Fashion',
//     image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=900&q=80',
//     sellerId: 'u-admin',
//     sellerName: 'Admin Team',
//     sellerPhone: '9876543211',
//     type: 'fixed',
//     mode: 'dbs',
//     startingPrice: 3500,
//     currentPrice: 3500,
//     buyNowPrice: 3500,
//     status: 'approved',
//     condition: 'Good',
//     location: 'Delhi',
//     description: 'Genuine leather jacket, black color, size L. Hardly worn twice.',
//     createdAt: new Date(now - 1000 * 60 * 60 * 24).toISOString()
//   }
// ];
const dbsDefaultListings = [
  {
    id: 'dbs-samsung-s26-ultra',
    title: 'Samsung Galaxy S26 Ultra 5G (512GB Titanium Black)',
    category: 'Electronics',
    subCategory: 'Mobile Phones',
    image: '/samsung_s26_ultra.jpg',
    sellerId: 'u-user',
    sellerName: 'Demo User',
    sellerPhone: '9876543212',
    sellerAddress: '123 Residency St, Navrangpura, Ahmedabad, Gujarat - 380015',
    type: 'fixed',
    mode: 'dbs',
    startingPrice: 119999,
    currentPrice: 119999,
    buyNowPrice: 119999,
    status: 'approved',
    condition: 'Brand New',
    location: 'Gujarat',
    damagedParts: 'None (Brand New Box Sealed)',
    description: 'Samsung Galaxy S26 Ultra 5G Titanium Black. Features Snapdragon 8 Elite Processor, 512GB Storage, 16GB RAM, 6.9" Dynamic AMOLED 2X 120Hz Display, 200MP Quad Pro Camera, 5000 mAh Battery, Ultrasonic In-Display Fingerprint, Face ID, S-Pen Stylus. Box Sealed Unit with full 1-Year brand warranty.',
    createdAt: new Date(now - 1000 * 60 * 30).toISOString()
  },
  {
    id: 'dbs-samsung-fold-8',
    title: 'Samsung Galaxy Z Fold 8 (1TB Phantom Silver)',
    category: 'Electronics',
    subCategory: 'Mobile Phones',
    image: '/samsung_fold_8.jpg',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    sellerPhone: '9876543211',
    sellerAddress: 'Admin Square Office, Nariman Point, Mumbai, Maharashtra - 400001',
    type: 'fixed',
    mode: 'dbs',
    startingPrice: 149999,
    currentPrice: 149999,
    buyNowPrice: 149999,
    status: 'approved',
    condition: 'Like New',
    location: 'Maharashtra',
    damagedParts: 'None reported',
    description: 'Samsung Galaxy Z Fold 8 Phantom Silver. 1TB Storage, 16GB RAM, Snapdragon 8 Elite, 7.6" Foldable 120Hz AMOLED Inner Screen + 6.3" Cover Display, 50MP Triple Camera, 4400 mAh Battery, Side Fingerprint Sensor. Mint condition with original box, 45W adapter and Spigen case.',
    createdAt: new Date(now - 1000 * 60 * 60 * 2).toISOString()
  },
  {
    id: 'dbs-honda-city',
    title: 'Honda City ZX CVT 2023 (Automatic Sedan)',
    category: 'Vehicles',
    subCategory: 'Cars',
    image: '/honda_city_sedan.jpg',
    sellerId: 'u-main',
    sellerName: 'Main Sir',
    sellerPhone: '9876543210',
    sellerAddress: 'Main Headquarters, SG Highway, Ahmedabad, Gujarat - 380001',
    type: 'fixed',
    mode: 'dbs',
    startingPrice: 890000,
    currentPrice: 890000,
    buyNowPrice: 890000,
    status: 'approved',
    condition: 'Excellent',
    location: 'Gujarat',
    damagedParts: 'Minor rear bumper scratch, 100% clean accident-free records',
    description: 'Honda City 5th Gen ZX CVT Automatic Sedan. 1.5L i-VTEC Petrol Engine, 22,000 km driven, CVT Automatic Transmission, Electric Sunroof, ADAS Level 2 Safety Package, 1st Owner, Platinum White Color. 100% clean single-owner with authorized Honda company service record history.',
    createdAt: new Date(now - 1000 * 60 * 60 * 6).toISOString()
  }
];

const listings = [
  ...allProducts.map((item, idx) => {
    let slotId = item.slotId;
    if (slotId === 'morning') {
      slotId = idx % 2 === 0 ? 'morning-1' : 'morning-2';
    }
    return {
      ...item,
      slotId
    };
  }),
  ...dbsDefaultListings
];
    


const bids = [
  { id: uuid(), listingId: 'elec-001', userId: 'u-user', userName: 'Demo User', amount: 131000, createdAt: new Date(now - 1000 * 60 * 25).toISOString() },
  { id: uuid(), listingId: 'fash-001', userId: 'u-user', userName: 'Demo User', amount: 915000, createdAt: new Date(now - 1000 * 60 * 12).toISOString() }
];

const orders = [
  {
    id: 'ord-101',
    listingId: 'l-5',
    title: 'Gaming Monitor 27 inch 165Hz',
    userId: 'u-user',
    buyerName: 'Demo User',
    buyerPhone: '9876543212',
    deliveryAddress: '123 Residency St, Navrangpura, Ahmedabad - 380015',
    deliveryCity: 'Ahmedabad',
    deliveryState: 'Gujarat',
    deliveryPin: '380015',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    sellerPhone: '9876543211',
    pickupAddress: 'Admin Square Office, Nariman Point, Mumbai - 400001',
    pickupCity: 'Mumbai',
    pickupState: 'Maharashtra',
    pickupPin: '400001',
    amount: 11999,
    commission: 300, // 2.5% commission
    deliveryFee: 150,
    status: 'paid',
    paymentMethod: 'cod',
    deliveryStatus: 'in_transit',
    deliveryPartnerId: 'u-delivery',
    deliveryPartnerName: 'Ravi Kumar (Express Delivery)',
    deliveryPartnerPhone: '9876543214',
    codAmount: 11999,
    codCollected: false,
    timeline: [
      { status: 'Order Placed', timestamp: new Date(now - 1000 * 60 * 60 * 5).toISOString(), note: 'Order confirmed with Cash on Delivery' },
      { status: 'Driver Assigned', timestamp: new Date(now - 1000 * 60 * 60 * 4).toISOString(), note: 'Ravi Kumar assigned for pickup' },
      { status: 'Package Picked Up', timestamp: new Date(now - 1000 * 60 * 60 * 2).toISOString(), note: 'Picked up from seller warehouse' },
      { status: 'In Transit', timestamp: new Date(now - 1000 * 60 * 30).toISOString(), note: 'Out for delivery to buyer address' }
    ],
    createdAt: new Date(now - 1000 * 60 * 60 * 5).toISOString()
  },
  {
    id: 'ord-102',
    listingId: 'elec-001',
    title: 'MacBook Pro M2 Space Gray (16GB/512GB)',
    userId: 'u-user',
    buyerName: 'Demo User',
    buyerPhone: '9876543212',
    deliveryAddress: '123 Residency St, Navrangpura, Ahmedabad - 380015',
    deliveryCity: 'Ahmedabad',
    deliveryState: 'Gujarat',
    deliveryPin: '380015',
    sellerId: 'u-main',
    sellerName: 'Main Sir',
    sellerPhone: '9876543210',
    pickupAddress: 'Main Headquarters, SG Highway, Ahmedabad - 380001',
    pickupCity: 'Ahmedabad',
    pickupState: 'Gujarat',
    pickupPin: '380001',
    amount: 135000,
    commission: 3375,
    deliveryFee: 150,
    status: 'paid',
    paymentMethod: 'upi',
    deliveryStatus: 'pending',
    deliveryPartnerId: null,
    deliveryPartnerName: null,
    deliveryPartnerPhone: null,
    codAmount: 0,
    codCollected: true,
    timeline: [
      { status: 'Order Placed', timestamp: new Date(now - 1000 * 60 * 45).toISOString(), note: 'Paid via UPI. Ready for pickup dispatch.' }
    ],
    createdAt: new Date(now - 1000 * 60 * 45).toISOString()
  },
  {
    id: 'ord-103',
    listingId: 'fash-001',
    title: 'Rolex Submariner Date Watch',
    userId: 'u-user',
    buyerName: 'Demo User',
    buyerPhone: '9876543212',
    deliveryAddress: '123 Residency St, Navrangpura, Ahmedabad - 380015',
    deliveryCity: 'Ahmedabad',
    deliveryState: 'Gujarat',
    deliveryPin: '380015',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    sellerPhone: '9876543211',
    pickupAddress: 'Admin Square Office, Nariman Point, Mumbai - 400001',
    pickupCity: 'Mumbai',
    pickupState: 'Maharashtra',
    pickupPin: '400001',
    amount: 920000,
    commission: 23000,
    deliveryFee: 150,
    status: 'paid',
    paymentMethod: 'card',
    deliveryStatus: 'delivered',
    deliveryPartnerId: 'u-delivery',
    deliveryPartnerName: 'Ravi Kumar (Express Delivery)',
    deliveryPartnerPhone: '9876543214',
    codAmount: 0,
    codCollected: true,
    timeline: [
      { status: 'Order Placed', timestamp: new Date(now - 1000 * 60 * 60 * 48).toISOString(), note: 'Prepaid card payment verified' },
      { status: 'Package Picked Up', timestamp: new Date(now - 1000 * 60 * 60 * 36).toISOString(), note: 'Collected from seller store' },
      { status: 'Delivered', timestamp: new Date(now - 1000 * 60 * 60 * 24).toISOString(), note: 'Handed over to buyer. Signature verified.' }
    ],
    createdAt: new Date(now - 1000 * 60 * 60 * 48).toISOString()
  }
];

const contactLogs = [];

// Pending Won Orders (Auctions won, awaiting payment within 48 hours / 2 days)
const pendingWonOrders = [
  {
    id: 'pwo-demo-1',
    listingId: 'elec-001',
    title: 'Apple iPhone 16 Pro Max 256GB - Desert Titanium',
    userId: 'u-user',
    buyerName: 'Demo User',
    buyerPhone: '9876543212',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    sellerPhone: '9876543211',
    amount: 131000,
    status: 'pending_payment',
    paymentDueAt: new Date(now + 1000 * 60 * 60 * 46).toISOString(), // 46h left
    createdAt: new Date(now - 1000 * 60 * 60 * 2).toISOString(),
    image: '/data/iphone16.jpg'
  }
];

// Cancelled & Refused Items Archive (Unpaid won items refused after 48h or cancelled by seller)
const cancelledItems = [
  {
    id: 'can-101',
    listingId: 'l-old-99',
    title: 'PlayStation 5 Disc Edition Pro Console',
    category: 'Gaming',
    startingPrice: 42000,
    finalBid: 49500,
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    winnerId: 'u-fake1',
    winnerName: 'Rohan FakeBidder',
    reason: 'Buyer abandoned checkout - non-payment after 48 hours (Refused & Archived)',
    cancelledAt: new Date(now - 1000 * 60 * 60 * 72).toISOString(),
    image: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=600&q=80'
  },
  {
    id: 'can-102',
    listingId: 'l-old-100',
    title: 'Nike Air Jordan 1 High OG',
    category: 'Fashion',
    startingPrice: 8500,
    finalBid: 14200,
    sellerId: 'u-main',
    sellerName: 'Main Sir',
    winnerId: 'u-fake2',
    winnerName: 'Vikram Troll',
    reason: 'Buyer non-payment expired (48h window ended, seller refused re-bid)',
    cancelledAt: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
    image: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&q=80'
  }
];

// AI Behavioral Fraud Heuristic Analyzer
function calculateAIFraudRisk(user) {
  const wonCount = user.wonAuctionsCount || 0;
  const unpaidCount = user.unpaidWinsCount || 0;
  const paidCount = Math.max(0, wonCount - unpaidCount);
  
  let score = 5;
  let riskLevel = 'Low Risk (Verified Buyer)';
  let diagnostic = 'Account displays reliable participation and healthy payment activity.';
  let flagged = false;

  if (unpaidCount > 0) {
    const nonPayRate = wonCount > 0 ? (unpaidCount / wonCount) : 1;
    if (unpaidCount >= 3 || (unpaidCount >= 2 && nonPayRate >= 0.7)) {
      score = Math.min(98, 75 + unpaidCount * 7);
      riskLevel = 'High Risk (Fake / Troll Bidder)';
      diagnostic = `Chronic Non-Payer: Won ${unpaidCount} auction bids but abandoned checkout without paying. 91% match with "Fun/Fake Bidding" pattern.`;
      flagged = true;
    } else {
      score = Math.min(74, 40 + unpaidCount * 18);
      riskLevel = 'Moderate Suspicion';
      diagnostic = `Unpaid won items detected (${unpaidCount} order(s)). Monitored for potential non-payment abuse.`;
      flagged = true;
    }
  }

  if (user.isRestricted && (!user.restrictedUntil || new Date(user.restrictedUntil) > new Date())) {
    score = Math.max(score, 90);
    riskLevel = 'Restricted / Banned Account';
    diagnostic = `Bidding privilege currently restricted until ${user.restrictedUntil ? new Date(user.restrictedUntil).toLocaleDateString() : 'Admin Review'}. Reason: ${user.restrictionReason || 'Repeated unpaid auction bids'}.`;
    flagged = true;
  }

  return {
    userId: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone || 'N/A',
    role: user.role,
    score: Math.round(score),
    riskLevel,
    diagnostic,
    flagged,
    wonCount,
    unpaidCount,
    paidCount,
    isRestricted: !!user.isRestricted,
    restrictedUntil: user.restrictedUntil,
    restrictionReason: user.restrictionReason || ''
  };
}

// Helper to remove password hashes for client safety
function publicUser(user) {
  const { passwordHash, ...safe } = user;
  return {
    ...safe,
    wishlist: safe.wishlist || [],
    unpaidWinsCount: safe.unpaidWinsCount || 0,
    wonAuctionsCount: safe.wonAuctionsCount || 0,
    fraudRiskScore: safe.fraudRiskScore || 5,
    isRestricted: !!safe.isRestricted,
    restrictedUntil: safe.restrictedUntil || null,
    restrictionReason: safe.restrictionReason || ''
  };
}

function signToken(user) {
  return jwt.sign({ id: user.id, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: '7d' });
}

// Auth Middleware
async function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ message: 'Login required' });

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    let user = users.find((item) => item.id === payload.id);
    
    if (!user && mongoose.connection.readyState === 1) {
      try {
        const dbUser = await UserModel.findById(payload.id);
        if (dbUser) {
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
            unpaidWinsCount: dbUser.unpaidWinsCount || 0,
            wonAuctionsCount: dbUser.wonAuctionsCount || 0,
            fraudRiskScore: dbUser.fraudRiskScore || 5,
            isRestricted: !!dbUser.isRestricted,
            restrictedUntil: dbUser.restrictedUntil || null,
            restrictionReason: dbUser.restrictionReason || '',
            wishlist: dbUser.wishlist || [],
            vehicleType: dbUser.vehicleType || 'Bike',
            vehicleNumber: dbUser.vehicleNumber || '',
            isAvailable: dbUser.isAvailable !== undefined ? dbUser.isAvailable : true,
            deliveryEarnings: dbUser.deliveryEarnings || 0,
            deliveriesCompleted: dbUser.deliveriesCompleted || 0,
            createdAt: dbUser.createdAt.toISOString()
          };
          users.push(user);
        }
      } catch (err) {
        console.error('Failed to query user in auth middleware:', err.message);
      }
    }
    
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
    .sort((a, b) => b.amount - a.amount || new Date(b.createdAt) - new Date(a.createdAt));

  const isEnded = new Date(listing.endsAt) <= new Date() || ['sold', 'ended', 'unpaid_expired'].includes(listing.status);
  const highestBid = listingBids[0] || null;
  const winner = listing.winner || (highestBid ? { userId: highestBid.userId, userName: highestBid.userName, amount: highestBid.amount } : null);

  return {
    ...listing,
    bids: listingBids.slice(0, 15),
    bidCount: listingBids.length,
    highestBid,
    winner: isEnded ? winner : null,
    isEnded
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
    cancelledItemsCount: cancelledItems.length,
    pendingWonOrdersCount: pendingWonOrders.length,
    registrationFee: SELLER_REGISTRATION_FEE
  };
}

// Background checker for ending auctions and 48-hour payment expiry
function checkAndCloseAuctions() {
  const currentTime = new Date();

  // 1. Check actively running auctions that have passed their endsAt
  listings.forEach((listing) => {
    if (listing.mode === 'auction' && listing.status === 'approved' && new Date(listing.endsAt) <= currentTime) {
      const listingBids = bids
        .filter((bid) => bid.listingId === listing.id)
        .sort((a, b) => b.amount - a.amount);

      if (listingBids.length > 0) {
        const winnerBid = listingBids[0];
        const winner = users.find((u) => u.id === winnerBid.userId);
        const seller = users.find((u) => u.id === listing.sellerId);

        listing.winner = {
          userId: winnerBid.userId,
          userName: winnerBid.userName,
          amount: winnerBid.amount
        };
        listing.status = 'won_pending_payment';

        if (winner) {
          winner.wonAuctionsCount = (winner.wonAuctionsCount || 0) + 1;
          
          // Check if pending order already logged
          const existingPending = pendingWonOrders.find(p => p.listingId === listing.id);
          if (!existingPending) {
            const pwo = {
              id: `pwo-${Date.now()}-${Math.floor(Math.random()*1000)}`,
              listingId: listing.id,
              title: listing.title,
              userId: winner.id,
              buyerName: winner.name,
              buyerPhone: winner.phone || '',
              sellerId: listing.sellerId,
              sellerName: listing.sellerName || seller?.name || 'Seller',
              sellerPhone: listing.sellerPhone || seller?.phone || '9876543211',
              amount: winnerBid.amount,
              status: 'pending_payment',
              paymentDueAt: new Date(Date.now() + 1000 * 60 * 60 * 48).toISOString(), // 48 hours to pay
              createdAt: new Date().toISOString(),
              image: listing.image
            };
            pendingWonOrders.unshift(pwo);
            io.emit('order:pending_won', pwo);
          }
        }

        io.emit('listing:update', listingWithMeta(listing));
      } else {
        // No bids, mark as expired
        listing.status = 'expired';
        io.emit('listing:update', listingWithMeta(listing));
      }

      // Refund slot fee to all users who registered but did not win (if slot auction)
      if (listing.slotFee > 0 && listing.registeredBidders && listing.registeredBidders.length > 0) {
        const winnerId = listingBids.length > 0 ? listingBids[0].userId : null;
        listing.registeredBidders.forEach((bidderId) => {
          if (bidderId !== winnerId) {
            const registeredUser = users.find((u) => u.id === bidderId);
            if (registeredUser) {
              registeredUser.wallet += listing.slotFee;
              if (mongoose.connection.readyState === 1) {
                UserModel.findByIdAndUpdate(registeredUser.id, { wallet: registeredUser.wallet }).catch(() => {});
              }
            }
          }
        });
      }
    }
  });

  // 2. Check 48-hour payment expiry on pending won orders
  for (let i = pendingWonOrders.length - 1; i >= 0; i--) {
    const pwo = pendingWonOrders[i];
    if (new Date(pwo.paymentDueAt) <= currentTime) {
      // 48h expired! Buyer failed to pay within 2 days
      pendingWonOrders.splice(i, 1);
      
      const listing = listings.find(l => l.id === pwo.listingId);
      if (listing) {
        listing.status = 'unpaid_expired';
        io.emit('listing:update', listingWithMeta(listing));
      }

      // Flag buyer & apply AI Fraud detection penalties
      const buyer = users.find(u => u.id === pwo.userId);
      if (buyer) {
        buyer.unpaidWinsCount = (buyer.unpaidWinsCount || 0) + 1;
        const fraudRisk = calculateAIFraudRisk(buyer);
        buyer.fraudRiskScore = fraudRisk.score;

        // Auto-restrict user if 2 or more unpaid wins
        if (buyer.unpaidWinsCount >= 2) {
          buyer.isRestricted = true;
          buyer.restrictedUntil = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(); // 7-day restriction
          buyer.restrictionReason = `AI Fraud Detection: Won ${buyer.unpaidWinsCount} items without completing payment within 48h limit.`;
        }

        if (mongoose.connection.readyState === 1) {
          UserModel.findByIdAndUpdate(buyer.id, {
            unpaidWinsCount: buyer.unpaidWinsCount,
            fraudRiskScore: buyer.fraudRiskScore,
            isRestricted: buyer.isRestricted,
            restrictedUntil: buyer.restrictedUntil,
            restrictionReason: buyer.restrictionReason
          }).catch(() => {});
        }
      }

      io.emit('stats:update', platformStats());
    }
  }
}

// Schedule checker check every 10 seconds
setInterval(checkAndCloseAuctions, 10000);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'E-AucSell API' });
});

// Update Profile API
app.patch('/api/me/profile', auth, async (req, res) => {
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

  // Update in MongoDB
  if (mongoose.connection.readyState === 1) {
    try {
      await UserModel.findByIdAndUpdate(req.user.id, {
        phone: req.user.phone,
        paymentPreference: req.user.paymentPreference,
        upiId: req.user.upiId,
        cardNumber: req.user.cardNumber,
        cardExpiry: req.user.cardExpiry,
        address: req.user.address
      });
      console.log(`Updated profile for ${req.user.email} in MongoDB`);
    } catch (err) {
      console.error('Failed to update user profile in MongoDB:', err.message);
    }
  }

  res.json({ user: publicUser(req.user), message: 'Profile updated successfully' });
});

app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, phone, role, vehicleType, vehicleNumber } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email, and password are required' });
  if (users.some((user) => user.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ message: 'Email already exists' });
  }

  const userRole = ['user', 'admin', 'manager', 'delivery'].includes(role) ? role : 'user';
  const passwordHash = hash(password);
  const user = {
    id: uuid(),
    name,
    email: email.toLowerCase(),
    passwordHash: passwordHash,
    role: userRole,
    sellerRegistered: userRole === 'admin' || userRole === 'manager',
    wallet: userRole === 'delivery' ? 500 : 25000,
    phone: phone || '',
    address: { street: '', city: '', state: 'Gujarat', pin: '' },
    paymentPreference: 'cod',
    vehicleType: vehicleType || 'Bike',
    vehicleNumber: vehicleNumber || '',
    isAvailable: true,
    deliveryEarnings: 0,
    deliveriesCompleted: 0,
    createdAt: new Date().toISOString()
  };

  // Store in MongoDB if active
  if (mongoose.connection.readyState === 1) {
    try {
      const dbUser = new UserModel({
        name,
        email: email.toLowerCase(),
        passwordHash: passwordHash,
        role: userRole,
        sellerRegistered: user.sellerRegistered,
        phone: phone || '',
        wallet: user.wallet,
        address: { street: '', city: '', state: 'Gujarat', pin: '' },
        vehicleType: user.vehicleType,
        vehicleNumber: user.vehicleNumber,
        isAvailable: true,
        deliveryEarnings: 0,
        deliveriesCompleted: 0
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
  let user = null;
  
  if (mongoose.connection.readyState === 1) {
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
          vehicleType: dbUser.vehicleType || 'Bike',
          vehicleNumber: dbUser.vehicleNumber || '',
          isAvailable: dbUser.isAvailable !== undefined ? dbUser.isAvailable : true,
          deliveryEarnings: dbUser.deliveryEarnings || 0,
          deliveriesCompleted: dbUser.deliveriesCompleted || 0,
          createdAt: dbUser.createdAt.toISOString()
        };
        // Update or add to in-memory array
        const idx = users.findIndex(u => u.email.toLowerCase() === user.email.toLowerCase());
        if (idx !== -1) {
          users[idx] = user;
        } else {
          users.push(user);
        }
      }
    } catch (err) {
      console.error('Failed to query user from MongoDB during login:', err.message);
    }
  }

  // Fallback to in-memory if MongoDB is not available or query returned nothing
  if (!user) {
    user = users.find((item) => item.email.toLowerCase() === String(email || '').toLowerCase());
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

// Slot Register endpoint (Free Entry for Testing)
app.post('/api/listings/:id/register-slot', auth, (req, res) => {
  const listing = listings.find((item) => item.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.status !== 'approved') return res.status(400).json({ message: 'Listing is not active' });
  
  if (!listing.registeredBidders) listing.registeredBidders = [];
  if (listing.registeredBidders.includes(req.user.id)) {
    return res.json({ message: 'Already registered for this bid' });
  }

  // Free entry registration for testing
  listing.registeredBidders.push(req.user.id);
  
  io.emit('stats:update', platformStats());
  io.emit('listing:update', listingWithMeta(listing));

  res.json({ user: publicUser(req.user), listing: listingWithMeta(listing), message: 'Registered for slot successfully! (Free Access)' });
});

// Slot Withdraw endpoint (Refunds fee and deletes user's bids)
app.post('/api/listings/:id/withdraw-slot', auth, (req, res) => {
  const listing = listings.find((item) => item.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  
  if (!listing.registeredBidders || !listing.registeredBidders.includes(req.user.id)) {
    return res.status(400).json({ message: 'You are not registered for this slot' });
  }

  const isOneDayBid = listing.type === 'auction' && !listing.slotId;
  const fee = isOneDayBid ? 500 : (listing.slotFee !== undefined && listing.slotFee !== null ? listing.slotFee : 99);
  
  req.user.wallet += fee;
  listing.registeredBidders = listing.registeredBidders.filter(id => id !== req.user.id);
  
  // Clean up silent/one-day bids if applicable
  if (listing.bids) {
    listing.bids = listing.bids.filter(b => b.userId !== req.user.id);
    const highest = listing.bids.length > 0 ? Math.max(...listing.bids.map(b => b.amount)) : listing.startingPrice;
    listing.currentPrice = highest;
  }

  io.emit('stats:update', platformStats());
  io.emit('listing:update', listingWithMeta(listing));

  res.json({ user: publicUser(req.user), listing: listingWithMeta(listing), message: 'Withdrew from bid. Entry fee has been refunded to your wallet.' });
});

function calculateRelevance(item, query, queryWords) {
  const title = item.title.toLowerCase();
  const desc = (item.description || '').toLowerCase();
  
  let score = 0;
  
  // Title matches
  if (title === query) {
    score += 1000;
  } else if (title.includes(query)) {
    score += 500;
    if (title.startsWith(query)) score += 100;
  }
  
  // Check match of consecutive word prefixes
  for (let len = queryWords.length - 1; len >= 1; len--) {
    const phrase = queryWords.slice(0, len).join(' ');
    if (title.includes(phrase)) {
      score += len * 100;
      break;
    }
  }
  
  // Individual word matches in title and description
  queryWords.forEach(word => {
    if (title.includes(word)) {
      score += 20;
    }
    if (desc.includes(word)) {
      score += 5;
    }
  });
  
  return score;
}

app.get('/api/listings', (req, res) => {
  checkAndCloseAuctions();
  const { q = '', category = 'All', status = 'approved', mode = 'auction' } = req.query;
  const query = String(q).trim().toLowerCase();
  
  let data = listings
    .filter((item) => status === 'all' || item.status === status)
    .filter((item) => item.mode === mode)
    .filter((item) => {
      if (!category || category === 'All') return true;
      const catLower = String(category).toLowerCase();
      const itemCatLower = String(item.category || '').toLowerCase();
      const itemSubCatLower = String(item.subCategory || '').toLowerCase();
      return itemCatLower === catLower || itemSubCatLower.includes(catLower) || itemCatLower.includes(catLower);
    });

  if (query) {
    const queryWords = query.split(/\s+/).filter(Boolean);
    
    // Sort all products by relevance score (descending)
    data = [...data].sort((a, b) => {
      const scoreA = calculateRelevance(a, query, queryWords);
      const scoreB = calculateRelevance(b, query, queryWords);
      
      if (scoreA !== scoreB) {
        return scoreB - scoreA;
      }
      
      // Fallback: keep original order
      return 0;
    });
  }

  const mappedData = data.map(listingWithMeta);
  res.json({ listings: mappedData });
});

app.get('/api/listings/:id', (req, res) => {
  checkAndCloseAuctions();
  const listing = listings.find((item) => item.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  res.json({ listing: listingWithMeta(listing) });
});

app.post('/api/seller/register', auth, async (req, res) => {
  if (req.user.sellerRegistered) return res.json({ user: publicUser(req.user), message: 'Seller account already active' });
  if (req.user.wallet < SELLER_REGISTRATION_FEE) return res.status(400).json({ message: 'Insufficient wallet balance for registration fee' });

  req.user.wallet -= SELLER_REGISTRATION_FEE;
  req.user.sellerRegistered = true;

  if (mongoose.connection.readyState === 1) {
    try {
      await UserModel.findByIdAndUpdate(req.user.id, {
        wallet: req.user.wallet,
        sellerRegistered: req.user.sellerRegistered
      });
      console.log(`Registered ${req.user.email} as seller in MongoDB`);
    } catch (err) {
      console.error('Failed to update seller status in MongoDB:', err.message);
    }
  }

  io.emit('stats:update', platformStats());
  res.json({ user: publicUser(req.user), fee: SELLER_REGISTRATION_FEE, message: 'Seller registration completed' });
});

app.post('/api/listings', auth, (req, res) => {
  const requestedMode = req.body.mode || 'auction';
  if (requestedMode === 'auction' && !req.user.sellerRegistered && !['admin', 'manager', 'main'].includes(req.user.role)) {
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
    sellerAddress: sellerAddress || (req.user.address?.street ? `${req.user.address.street}, ${req.user.address.city}, ${req.user.address.state} - ${req.user.address.pin}` : '12 Seller Commercial Hub, Ahmedabad'),
    type: type || 'auction',
    mode: mode, // auction or dbs
    slotId: slotId,
    slotFee: Number(slotFee),
    registeredBidders: [],
    startingPrice: price,
    currentPrice: price,
    buyNowPrice: Number(buyNowPrice || price),
    status: mode === 'dbs' || ['admin', 'manager', 'main'].includes(req.user.role) ? 'approved' : 'pending',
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

  // AI Fraud Check: Ensure bidder is not restricted
  if (req.user.isRestricted) {
    const isStillRestricted = !req.user.restrictedUntil || new Date(req.user.restrictedUntil) > new Date();
    if (isStillRestricted) {
      return res.status(403).json({
        message: `🚫 Bidding Restricted: Your account has been restricted by AI Fraud Detection due to unpaid won auctions. (${req.user.restrictionReason || 'Restricted by Administrator'})`
      });
    } else {
      req.user.isRestricted = false;
      req.user.restrictedUntil = null;
      req.user.restrictionReason = '';
    }
  }

  // If this is a slot auction requiring fee, verify bidder is registered
  if (listing.slotFee > 0) {
    if (!listing.registeredBidders || !listing.registeredBidders.includes(req.user.id)) {
      return res.status(403).json({ message: `You must register for this auction slot first and pay the entry fee of ₹${listing.slotFee}` });
    }
  }

  const amount = Number(req.body.amount);
  const minBid = listing.currentPrice + 100;
  if (!amount || amount < minBid) return res.status(400).json({ message: `Bid must be at least ₹${minBid}` });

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
  io.emit('bid:new', { listing: updated, bid, cooldownSeconds: 3 });
  io.emit('stats:update', platformStats());
  res.status(201).json({ listing: updated, bid, cooldownSeconds: 3 });
});

// eBay-Style Checkout Payment Endpoint (Supports Auction Won 48h, D-Sell Direct Buy, and Buy Now)
app.post('/api/checkout/pay', auth, async (req, res) => {
  const {
    listingId,
    pendingOrderId,
    orderType = 'buy_now', // 'auction_won', 'dbs_direct', 'buy_now'
    shippingAddress,
    paymentMethod = 'cod',
    cardDetails,
    upiDetails,
    couponCode
  } = req.body;

  const listing = listings.find((item) => item.id === listingId);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });

  let price = listing.buyNowPrice || listing.currentPrice;
  if (orderType === 'auction_won') {
    const pwo = pendingWonOrders.find(p => p.id === pendingOrderId || p.listingId === listingId);
    if (pwo) {
      price = pwo.amount;
    } else {
      price = listing.currentPrice;
    }
  }

  // Calculate discount if coupon applied
  let discount = 0;
  if (couponCode && String(couponCode).toUpperCase() === 'EAUC10') {
    discount = Math.min(1000, Math.round(price * 0.10));
  }
  const finalPrice = Math.max(0, price - discount);

  // If wallet payment, check wallet
  if (paymentMethod === 'wallet') {
    if (req.user.wallet < finalPrice) {
      return res.status(400).json({ message: 'Insufficient wallet balance' });
    }
    req.user.wallet -= finalPrice;
  }

  // Seller payout
  const isInPerson = paymentMethod === 'in_person_deal';
  const commAmt = listing.mode === 'dbs' ? 0 : Math.round(finalPrice * 0.025);
  const payout = finalPrice - commAmt;
  const seller = users.find((u) => u.id === listing.sellerId);
  if (seller && !['cod', 'in_person_deal'].includes(paymentMethod)) {
    seller.wallet = (seller.wallet || 0) + payout;
  }

  if (!listing.id.startsWith('dbs-')) {
    listing.status = 'sold';
  }

  const buyerAddr = shippingAddress?.street
    ? `${shippingAddress.street}${shippingAddress.street2 ? ', ' + shippingAddress.street2 : ''}, ${shippingAddress.city}, ${shippingAddress.state} - ${shippingAddress.pin}`
    : (req.user.address?.street ? `${req.user.address.street}, ${req.user.address.city}, ${req.user.address.state} - ${req.user.address.pin}` : '123 Residency St, Navrangpura, Ahmedabad - 380015');

  const sellerAddr = seller?.address?.street
    ? `${seller.address.street}, ${seller.address.city}, ${seller.address.state} - ${seller.address.pin}`
    : (listing.sellerAddress || 'Seller Warehouse Hub, SG Highway, Ahmedabad - 380001');

  const order = {
    id: `ord-${Date.now().toString().slice(-6)}`,
    listingId: listing.id,
    title: listing.title,
    userId: req.user.id,
    buyerName: shippingAddress?.name || req.user.name,
    buyerPhone: shippingAddress?.phone || req.user.phone || '9876543212',
    deliveryAddress: buyerAddr,
    deliveryCity: shippingAddress?.city || req.user.address?.city || 'Ahmedabad',
    deliveryState: shippingAddress?.state || req.user.address?.state || 'Gujarat',
    deliveryPin: shippingAddress?.pin || req.user.address?.pin || '380015',
    sellerId: listing.sellerId,
    sellerName: listing.sellerName || seller?.name || 'Seller',
    sellerPhone: listing.sellerPhone || seller?.phone || '9876543211',
    pickupAddress: sellerAddr,
    pickupCity: seller?.address?.city || 'Ahmedabad',
    pickupState: seller?.address?.state || 'Gujarat',
    pickupPin: seller?.address?.pin || '380001',
    amount: finalPrice,
    originalAmount: price,
    discount,
    commission: commAmt,
    deliveryFee: 0,
    status: isInPerson ? 'inspection_scheduled' : 'paid',
    paymentMethod: paymentMethod || 'card',
    deliveryStatus: isInPerson ? 'in_person_scheduled' : 'pending',
    deliveryType: isInPerson ? 'in_person_deal' : 'courier',
    inPersonDeal: isInPerson,
    inspectionAddress: sellerAddr,
    deliveryPartnerId: null,
    deliveryPartnerName: null,
    deliveryPartnerPhone: null,
    codAmount: paymentMethod === 'cod' ? finalPrice : 0,
    codCollected: !['cod', 'in_person_deal'].includes(paymentMethod),
    timeline: [
      {
        status: isInPerson ? 'In-Person Deal & Employee Visit Scheduled' : 'Order Placed (eBay Checkout)',
        timestamp: new Date().toISOString(),
        note: isInPerson
          ? `In-person vehicle/asset inspection scheduled at seller address (${sellerAddr}). E-AucSell representative will accompany buyer for physical inspection, paperwork/RC verification, and on-site settlement.`
          : `Paid via ${paymentMethod.toUpperCase()}${discount ? ` with discount ₹${discount}` : ''}. Verified and secured by Buyer Guarantee.`
      }
    ],
    createdAt: new Date().toISOString()
  };

  orders.unshift(order);

  // If was a pending won order, remove it
  if (pendingOrderId || orderType === 'auction_won') {
    const idx = pendingWonOrders.findIndex(p => p.id === pendingOrderId || p.listingId === listingId);
    if (idx !== -1) {
      pendingWonOrders.splice(idx, 1);
    }
  }

  // Remove from wishlist if it was in wishlist
  if (req.user.wishlist) {
    req.user.wishlist = req.user.wishlist.filter(w => w.id !== listing.id);
  }

  // Save to DB
  if (mongoose.connection.readyState === 1) {
    UserModel.findByIdAndUpdate(req.user.id, {
      wallet: req.user.wallet,
      wishlist: req.user.wishlist
    }).catch(() => {});
    if (seller && paymentMethod !== 'cod') {
      UserModel.findByIdAndUpdate(seller.id, { wallet: seller.wallet }).catch(() => {});
    }
  }

  io.emit('listing:sold', { listing: listingWithMeta(listing), order });
  io.emit('order:new', order);
  io.emit('stats:update', platformStats());

  res.status(201).json({ success: true, order, user: publicUser(req.user), listing: listingWithMeta(listing) });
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

  const buyerAddr = req.user.address?.street
    ? `${req.user.address.street}, ${req.user.address.city}, ${req.user.address.state} - ${req.user.address.pin}`
    : '123 Residency St, Navrangpura, Ahmedabad - 380015';

  const sellerAddr = seller?.address?.street
    ? `${seller.address.street}, ${seller.address.city}, ${seller.address.state} - ${seller.address.pin}`
    : (listing.sellerAddress || 'Seller Warehouse Hub, SG Highway, Ahmedabad - 380001');

  const order = {
    id: `ord-${Date.now().toString().slice(-6)}`,
    listingId: listing.id,
    title: listing.title,
    userId: req.user.id,
    buyerName: req.user.name,
    buyerPhone: req.user.phone || '9876543212',
    deliveryAddress: buyerAddr,
    deliveryCity: req.user.address?.city || 'Ahmedabad',
    deliveryState: req.user.address?.state || 'Gujarat',
    deliveryPin: req.user.address?.pin || '380015',
    sellerId: listing.sellerId,
    sellerName: listing.sellerName || seller?.name || 'Seller',
    sellerPhone: listing.sellerPhone || seller?.phone || '9876543211',
    pickupAddress: sellerAddr,
    pickupCity: seller?.address?.city || 'Ahmedabad',
    pickupState: seller?.address?.state || 'Gujarat',
    pickupPin: seller?.address?.pin || '380001',
    amount: price,
    commission: commAmt,
    deliveryFee: 150,
    status: 'paid',
    paymentMethod: req.user.paymentPreference || 'cod',
    deliveryStatus: 'pending',
    deliveryPartnerId: null,
    deliveryPartnerName: null,
    deliveryPartnerPhone: null,
    codAmount: req.user.paymentPreference === 'cod' ? price : 0,
    codCollected: req.user.paymentPreference !== 'cod',
    timeline: [
      { status: 'Order Placed', timestamp: new Date().toISOString(), note: `Order placed. Payment method: ${req.user.paymentPreference || 'cod'}. Ready for pickup dispatch.` }
    ],
    createdAt: new Date().toISOString()
  };
  orders.unshift(order);
  io.emit('listing:sold', { listing: listingWithMeta(listing), order });
  io.emit('order:new', order);
  io.emit('stats:update', platformStats());
  res.status(201).json({ order, user: publicUser(req.user), listing: listingWithMeta(listing) });
});

// ── Wishlist Endpoints (D-Sell abandoned items) ────────────────
app.post('/api/wishlist/add', auth, (req, res) => {
  const { listingId } = req.body;
  const listing = listings.find(l => l.id === listingId);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (!req.user.wishlist) req.user.wishlist = [];
  if (!req.user.wishlist.some(w => w.id === listing.id)) {
    req.user.wishlist.push({
      id: listing.id,
      title: listing.title,
      image: listing.image,
      price: listing.buyNowPrice || listing.startingPrice || listing.currentPrice,
      mode: listing.mode,
      category: listing.category,
      location: listing.location || 'India',
      addedAt: new Date().toISOString()
    });
  }
  if (mongoose.connection.readyState === 1) {
    UserModel.findByIdAndUpdate(req.user.id, { wishlist: req.user.wishlist }).catch(() => {});
  }
  res.json({ wishlist: req.user.wishlist, message: 'Item saved to your Wishlist!' });
});

app.get('/api/me/wishlist', auth, (req, res) => {
  res.json({ wishlist: req.user.wishlist || [] });
});

app.delete('/api/me/wishlist/:id', auth, (req, res) => {
  if (req.user.wishlist) {
    req.user.wishlist = req.user.wishlist.filter(w => w.id !== req.params.id);
    if (mongoose.connection.readyState === 1) {
      UserModel.findByIdAndUpdate(req.user.id, { wishlist: req.user.wishlist }).catch(() => {});
    }
  }
  res.json({ wishlist: req.user.wishlist || [], message: 'Item removed from Wishlist' });
});

// ── Pending Won Bids Endpoints (48-hour payment window) ────────
app.get('/api/me/pending-wins', auth, (req, res) => {
  const currentTime = new Date();
  const myPending = pendingWonOrders.filter(p => p.userId === req.user.id && new Date(p.paymentDueAt) > currentTime);
  const sellerPending = pendingWonOrders.filter(p => p.sellerId === req.user.id);
  const unpaidExpiredForSeller = listings.filter(l => l.sellerId === req.user.id && l.status === 'unpaid_expired');
  res.json({
    pendingWins: myPending,
    sellerPending,
    unpaidExpiredForSeller: unpaidExpiredForSeller.map(listingWithMeta)
  });
});

// ── Seller Re-Bid & Cancelled Item Actions ─────────────────────
app.post('/api/seller/rebid/:id', auth, (req, res) => {
  const listing = listings.find(l => l.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.sellerId !== req.user.id && !['admin', 'manager', 'main'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Only the seller or admin can re-auction this item' });
  }
  
  listing.status = 'approved';
  listing.currentPrice = listing.startingPrice;
  listing.endsAt = new Date(Date.now() + 1000 * 60 * 60 * 24).toISOString();
  listing.winner = null;
  
  // Clear previous bids for this listing
  const remainingBids = bids.filter(b => b.listingId !== listing.id);
  bids.length = 0;
  bids.push(...remainingBids);

  // Remove from pending won orders
  const pwoIdx = pendingWonOrders.findIndex(p => p.listingId === listing.id);
  if (pwoIdx !== -1) pendingWonOrders.splice(pwoIdx, 1);

  const updated = listingWithMeta(listing);
  io.emit('listing:update', updated);
  io.emit('listing:new', updated);
  io.emit('stats:update', platformStats());

  res.json({ message: 'Item successfully pushed back to live auction for Re-Bidding!', listing: updated });
});

app.post('/api/seller/cancel-unpaid/:id', auth, (req, res) => {
  const listing = listings.find(l => l.id === req.params.id);
  if (!listing) return res.status(404).json({ message: 'Listing not found' });
  if (listing.sellerId !== req.user.id && !['admin', 'manager', 'main'].includes(req.user.role)) {
    return res.status(403).json({ message: 'Permission denied' });
  }

  listing.status = 'cancelled';

  cancelledItems.unshift({
    id: `can-${Date.now()}`,
    listingId: listing.id,
    title: listing.title,
    category: listing.category,
    startingPrice: listing.startingPrice,
    finalBid: listing.currentPrice,
    sellerId: listing.sellerId,
    sellerName: listing.sellerName,
    reason: req.body.reason || 'Cancelled by seller after buyer failed to complete 48h payment.',
    cancelledAt: new Date().toISOString(),
    image: listing.image
  });

  const updated = listingWithMeta(listing);
  io.emit('listing:update', updated);
  io.emit('stats:update', platformStats());

  res.json({ message: 'Listing cancelled and moved to Cancelled Items Archive.', listing: updated });
});

// ── Admin & Manager AI Fraud & Fake Bidder Detection APIs ──────
app.get('/api/admin/fraud-detection', auth, requireRole('admin', 'manager', 'main'), (_req, res) => {
  const fraudData = users.map(calculateAIFraudRisk);
  const flaggedCount = fraudData.filter(u => u.flagged || u.score >= 50).length;
  const restrictedCount = fraudData.filter(u => u.isRestricted).length;
  const avgRisk = fraudData.length > 0 ? Math.round(fraudData.reduce((s, u) => s + u.score, 0) / fraudData.length) : 0;

  res.json({
    users: fraudData,
    summary: {
      totalScanned: users.length,
      flaggedCount,
      restrictedCount,
      avgPlatformRiskScore: avgRisk,
      cancelledItemsCount: cancelledItems.length
    }
  });
});

app.post('/api/admin/users/:id/restrict', auth, requireRole('admin', 'manager', 'main'), async (req, res) => {
  let user = users.find(u => u.id === req.params.id || u.email === req.params.id);
  if (!user && mongoose.connection.readyState === 1) {
    try {
      const dbU = await UserModel.findById(req.params.id) || await UserModel.findOne({ email: req.params.id });
      if (dbU) {
        user = { id: dbU._id.toString(), name: dbU.name, email: dbU.email, role: dbU.role, unpaidWinsCount: dbU.unpaidWinsCount || 0, wonAuctionsCount: dbU.wonAuctionsCount || 0 };
        users.push(user);
      }
    } catch {}
  }
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (user.role === 'main') return res.status(403).json({ message: 'Cannot restrict Main Sir' });

  const days = Number(req.body.days || 7);
  const reason = req.body.reason || `Restricted by ${req.user.name} for non-payment / fun bidding.`;

  user.isRestricted = true;
  user.restrictedUntil = new Date(Date.now() + days * 24 * 3600 * 1000).toISOString();
  user.restrictionReason = reason;
  user.fraudRiskScore = Math.max(88, user.fraudRiskScore || 0);

  if (mongoose.connection.readyState === 1) {
    UserModel.findByIdAndUpdate(user.id, {
      isRestricted: user.isRestricted,
      restrictedUntil: user.restrictedUntil,
      restrictionReason: user.restrictionReason,
      fraudRiskScore: user.fraudRiskScore
    }).catch(() => {});
  }

  io.emit('stats:update', platformStats());
  res.json({ message: `User restricted from bidding for ${days} days.`, user: calculateAIFraudRisk(user) });
});

app.post('/api/admin/users/:id/unrestrict', auth, requireRole('admin', 'manager', 'main'), async (req, res) => {
  let user = users.find(u => u.id === req.params.id || u.email === req.params.id);
  if (!user && mongoose.connection.readyState === 1) {
    try {
      const dbU = await UserModel.findById(req.params.id) || await UserModel.findOne({ email: req.params.id });
      if (dbU) {
        user = { id: dbU._id.toString(), name: dbU.name, email: dbU.email, role: dbU.role };
        users.push(user);
      }
    } catch {}
  }
  if (!user) return res.status(404).json({ message: 'User not found' });

  user.isRestricted = false;
  user.restrictedUntil = null;
  user.restrictionReason = '';
  user.fraudRiskScore = 15;

  if (mongoose.connection.readyState === 1) {
    UserModel.findByIdAndUpdate(user.id, {
      isRestricted: false,
      restrictedUntil: null,
      restrictionReason: '',
      fraudRiskScore: 15
    }).catch(() => {});
  }

  io.emit('stats:update', platformStats());
  res.json({ message: 'Bidding restriction lifted. Privileges restored.', user: calculateAIFraudRisk(user) });
});

app.get('/api/admin/cancelled-items', auth, requireRole('admin', 'manager', 'main'), (_req, res) => {
  res.json({ cancelledItems });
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
  const currentTime = new Date();
  const myPendingWins = pendingWonOrders.filter(p => p.userId === req.user.id && new Date(p.paymentDueAt) > currentTime);
  const myWishlist = req.user.wishlist || [];
  const unpaidExpiredForSeller = listings.filter(l => l.sellerId === req.user.id && l.status === 'unpaid_expired').map(listingWithMeta);
  res.json({
    orders: myOrders,
    bids: myBids,
    listings: myListings,
    pendingWins: myPendingWins,
    wishlist: myWishlist,
    unpaidExpiredForSeller
  });
});

// ─────────────────────────────────────────────────────────────
// DELIVERY PARTNER ENDPOINTS
// ─────────────────────────────────────────────────────────────

app.get('/api/delivery/orders', auth, (req, res) => {
  const assigned = orders.filter((o) => o.deliveryPartnerId === req.user.id && o.deliveryStatus !== 'delivered');
  const available = orders.filter((o) => !o.deliveryPartnerId && o.deliveryStatus === 'pending');
  const completed = orders.filter((o) => o.deliveryPartnerId === req.user.id && o.deliveryStatus === 'delivered');

  const totalCodCollected = completed
    .filter(o => o.paymentMethod === 'cod')
    .reduce((sum, o) => sum + (o.codAmount || o.amount), 0);

  res.json({
    assignedOrders: assigned,
    availableOrders: available,
    completedOrders: completed,
    partner: publicUser(req.user),
    stats: {
      activeCount: assigned.length,
      availableCount: available.length,
      completedCount: completed.length,
      totalEarnings: req.user.deliveryEarnings || 0,
      codCollectedToRemit: totalCodCollected,
      isAvailable: req.user.isAvailable !== undefined ? req.user.isAvailable : true
    }
  });
});

app.post('/api/delivery/orders/:id/accept', auth, requireRole('delivery', 'admin', 'manager', 'main'), (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  if (order.deliveryPartnerId && order.deliveryPartnerId !== req.user.id) {
    return res.status(400).json({ message: 'Order is already assigned to another partner' });
  }

  order.deliveryPartnerId = req.user.id;
  order.deliveryPartnerName = req.user.name;
  order.deliveryPartnerPhone = req.user.phone || '9876543214';
  order.deliveryStatus = 'assigned';
  if (!order.timeline) order.timeline = [];
  order.timeline.push({
    status: 'Driver Assigned',
    timestamp: new Date().toISOString(),
    note: `${req.user.name} accepted the delivery job.`
  });

  io.emit('order:updated', order);
  res.json({ message: 'Delivery job accepted!', order, user: publicUser(req.user) });
});

app.patch('/api/delivery/orders/:id/status', auth, requireRole('delivery', 'admin', 'manager', 'main'), (req, res) => {
  const { status, note } = req.body;
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const validStatuses = ['assigned', 'picked_up', 'in_transit', 'delivered'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ message: 'Invalid delivery status' });
  }

  order.deliveryStatus = status;
  if (!order.timeline) order.timeline = [];

  let defaultNote = '';
  if (status === 'picked_up') defaultNote = 'Package picked up from seller warehouse/store.';
  else if (status === 'in_transit') defaultNote = 'Package is on the way to the customer delivery address.';
  else if (status === 'delivered') {
    defaultNote = 'Package delivered successfully to customer.';
    if (order.paymentMethod === 'cod') {
      order.codCollected = true;
    }
    // Credit delivery partner earnings & update trip count
    const deliveryBoy = users.find((u) => u.id === (order.deliveryPartnerId || req.user.id));
    if (deliveryBoy) {
      const fee = order.deliveryFee || 150;
      deliveryBoy.deliveryEarnings = (deliveryBoy.deliveryEarnings || 0) + fee;
      deliveryBoy.wallet = (deliveryBoy.wallet || 0) + fee;
      deliveryBoy.deliveriesCompleted = (deliveryBoy.deliveriesCompleted || 0) + 1;
      if (mongoose.connection.readyState === 1) {
        UserModel.findByIdAndUpdate(deliveryBoy.id, {
          deliveryEarnings: deliveryBoy.deliveryEarnings,
          wallet: deliveryBoy.wallet,
          deliveriesCompleted: deliveryBoy.deliveriesCompleted
        }).catch(e => console.error("Error updating delivery boy earnings:", e.message));
      }
    }
  }

  order.timeline.push({
    status: status.replace('_', ' ').toUpperCase(),
    timestamp: new Date().toISOString(),
    note: note || defaultNote
  });

  io.emit('order:updated', order);
  io.emit('stats:update', platformStats());
  res.json({ message: `Delivery status updated to ${status}`, order, user: publicUser(req.user) });
});

app.patch('/api/delivery/status', auth, (req, res) => {
  const isAvail = req.body.isAvailable !== undefined ? req.body.isAvailable : !req.user.isAvailable;
  req.user.isAvailable = isAvail;
  if (mongoose.connection.readyState === 1) {
    UserModel.findByIdAndUpdate(req.user.id, { isAvailable: isAvail }).catch(() => {});
  }
  res.json({ user: publicUser(req.user), isAvailable: isAvail, message: `Availability set to ${isAvail ? 'Online' : 'Offline'}` });
});

// ─────────────────────────────────────────────────────────────
// ADMIN & MANAGER CONTROL ENDPOINTS
// ─────────────────────────────────────────────────────────────

app.get('/api/admin/overview', auth, requireRole('admin', 'manager', 'main'), (_req, res) => {
  const deliveryPartners = users.filter(u => u.role === 'delivery').map(publicUser);
  res.json({
    stats: platformStats(),
    users: users.map(publicUser),
    listings: listings.map(listingWithMeta),
    orders,
    bids,
    contactLogs,
    deliveryPartners,
    cancelledItems,
    pendingWonOrders
  });
});

app.patch('/api/admin/listings/:id/status', auth, requireRole('admin', 'manager', 'main'), (req, res) => {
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

app.patch('/api/admin/orders/:id/assign-delivery', auth, requireRole('admin', 'manager', 'main'), (req, res) => {
  const order = orders.find((o) => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });

  const { deliveryPartnerId } = req.body;
  const partner = users.find((u) => u.id === deliveryPartnerId);
  if (!partner) return res.status(404).json({ message: 'Delivery partner not found' });

  order.deliveryPartnerId = partner.id;
  order.deliveryPartnerName = partner.name;
  order.deliveryPartnerPhone = partner.phone;
  order.deliveryStatus = 'assigned';
  if (!order.timeline) order.timeline = [];
  order.timeline.push({
    status: 'Assigned by Admin',
    timestamp: new Date().toISOString(),
    note: `Assigned to ${partner.name} (${partner.phone}) by administrator.`
  });

  io.emit('order:updated', order);
  res.json({ message: `Order assigned to ${partner.name}`, order });
});

app.patch('/api/admin/users/:id/role', auth, requireRole('admin', 'manager', 'main'), (req, res) => {
  const user = users.find((item) => item.id === req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });
  if (!['user', 'admin', 'manager', 'delivery', 'main'].includes(req.body.role)) {
    return res.status(400).json({ message: 'Invalid role' });
  }
  user.role = req.body.role;
  if (mongoose.connection.readyState === 1) {
    UserModel.findByIdAndUpdate(user.id, { role: user.role }).catch(() => {});
  }
  io.emit('stats:update', platformStats());
  res.json({ user: publicUser(user), message: `Role changed to ${user.role}` });
});

app.post('/api/admin/users', auth, requireRole('admin', 'manager', 'main'), async (req, res) => {
  const { name, email, password, phone, role, vehicleType, vehicleNumber } = req.body;
  if (!name || !email || !password) return res.status(400).json({ message: 'Name, email and password required' });
  if (users.some((u) => u.email.toLowerCase() === email.toLowerCase())) {
    return res.status(409).json({ message: 'User with this email already exists' });
  }

  const assignedRole = ['user', 'admin', 'manager', 'delivery'].includes(role) ? role : 'user';
  const newUser = {
    id: uuid(),
    name,
    email: email.toLowerCase(),
    passwordHash: hash(password),
    role: assignedRole,
    sellerRegistered: ['admin', 'manager'].includes(assignedRole),
    wallet: assignedRole === 'delivery' ? 500 : 25000,
    phone: phone || '',
    address: { street: '', city: 'Ahmedabad', state: 'Gujarat', pin: '380001' },
    paymentPreference: 'upi',
    vehicleType: vehicleType || 'Bike',
    vehicleNumber: vehicleNumber || '',
    isAvailable: true,
    deliveryEarnings: 0,
    deliveriesCompleted: 0,
    createdAt: new Date().toISOString()
  };

  if (mongoose.connection.readyState === 1) {
    try {
      const dbUser = new UserModel(newUser);
      await dbUser.save();
    } catch (e) {
      console.error("Error creating user via admin in DB:", e.message);
    }
  }

  users.push(newUser);
  io.emit('stats:update', platformStats());
  res.status(201).json({ user: publicUser(newUser), message: `${assignedRole} account created successfully` });
});

app.delete('/api/admin/users/:id', auth, requireRole('admin', 'manager', 'main'), (req, res) => {
  const idx = users.findIndex((u) => u.id === req.params.id);
  if (idx === -1) return res.status(404).json({ message: 'User not found' });
  if (users[idx].role === 'main') return res.status(403).json({ message: 'Cannot delete Main account' });

  const deleted = users.splice(idx, 1)[0];
  if (mongoose.connection.readyState === 1) {
    UserModel.findByIdAndDelete(deleted.id).catch(() => {});
  }
  io.emit('stats:update', platformStats());
  res.json({ message: 'User account deleted successfully' });
});

io.on('connection', (socket) => {
  socket.emit('stats:update', platformStats());
});

server.listen(PORT, () => {
  console.log(`E-AucSell API running on http://localhost:${PORT}`);
});
// End of E-AucSell Node Server Main Entrypoint
