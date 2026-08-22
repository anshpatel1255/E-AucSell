// ============================================================
//  E-AucSell  —  Electronics Product Catalog (Exactly 1 Item)
// ============================================================

const now = Date.now();

const electronics = [
  {
    id: 'elec-001',
    title: 'Apple iPhone 16 Pro Max 256GB — Natural Titanium',
    category: 'Electronics',
    subCategory: 'Smartphones',
    brand: 'Apple',
    image: '/data/iphone16.jpg',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'auction',
    mode: 'auction',
    slotId: 'afternoon',
    slotFee: 149,
    registeredBidders: [],
    startingPrice: 129000,
    currentPrice: 131000,
    buyNowPrice: 149000,
    status: 'approved',
    condition: 'Brand New',
    location: 'Mumbai',
    endsAt: new Date(now + 1000 * 60 * 60 * 5).toISOString(),
    description: 'Apple iPhone 16 Pro Max 256GB, Natural Titanium. A18 Pro chip, 6.9" display, 48MP camera, Face ID. Box sealed.',
    specs: { display: '6.9" OLED 120Hz', processor: 'A18 Pro', storage: '256GB', ram: '8GB' }
  }
];

export default electronics;