// ============================================================
//  E-AucSell  —  Vehicles Product Catalog (Exactly 1 Item)
// ============================================================

const now = Date.now();

const vehicles = [
  {
    id: 'veh-001',
    title: 'Mahindra Thar LX 4x4 Hard Top Hardtop Manual Diesel',
    category: 'Vehicles',
    subCategory: 'SUVs',
    brand: 'Mahindra',
    image: '/data/thar.png',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'auction',
    mode: 'auction',
    slotId: 'morning-1',
    slotFee: 499,
    registeredBidders: [],
    startingPrice: 1250000,
    currentPrice: 1285000,
    buyNowPrice: 1450000,
    status: 'approved',
    condition: 'Like New (2023 Model)',
    location: 'Ahmedabad',
    endsAt: new Date(now + 1000 * 60 * 60 * 6).toISOString(),
    description: 'Mahindra Thar LX 4x4 Hardtop in Red Rage color. 2.2L mHawk Diesel engine, 18,000 km driven, 1st owner, company service record.',
    specs: { engine: '2.2L mHawk Diesel', transmission: 'Manual', km: '18,000 km', year: '2023' }
  }
];

export default vehicles;
