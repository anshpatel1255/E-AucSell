// ============================================================
//  E-AucSell  —  Appliances Product Catalog (Exactly 1 Item)
// ============================================================

const now = Date.now();

const appliances = [
  {
    id: 'app-001',
    title: 'LG 1.5 Ton 5 Star AI Dual Inverter Split AC (2024)',
    category: 'Electronics',
    subCategory: 'Air Conditioners',
    brand: 'LG',
    image: '/data/lg_ac.jpg',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'auction',
    mode: 'auction',
    slotId: 'morning-2',
    slotFee: 99,
    registeredBidders: [],
    startingPrice: 34000,
    currentPrice: 35500,
    buyNowPrice: 42000,
    status: 'approved',
    condition: 'Brand New',
    location: 'Delhi',
    endsAt: new Date(now + 1000 * 60 * 60 * 3).toISOString(),
    description: 'LG 1.5 Ton 5 Star AI Convertible 6-in-1 Dual Inverter Split AC. Copper condenser with Ocean Black protection, Wi-Fi ThinQ enabled.',
    specs: { capacity: '1.5 Ton', starRating: '5 Star', technology: 'AI Dual Inverter', condenser: '100% Copper' }
  }
];

export default appliances;
