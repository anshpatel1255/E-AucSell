import mongoose from 'mongoose';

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
  // AI Fraud Detection & Account Restriction Fields
  unpaidWinsCount: { type: Number, default: 0 },
  wonAuctionsCount: { type: Number, default: 0 },
  fraudRiskScore: { type: Number, default: 5 }, // 0 to 100
  isRestricted: { type: Boolean, default: false },
  restrictedUntil: { type: Date, default: null },
  restrictionReason: { type: String, default: '' },
  wishlist: { type: Array, default: [] },
  // Delivery Partner Specific Fields
  vehicleType: { type: String, default: 'Bike' },
  vehicleNumber: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  deliveryEarnings: { type: Number, default: 0 },
  deliveriesCompleted: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

const UserModel = mongoose.models.User || mongoose.model('User', userSchema);

export default UserModel;
