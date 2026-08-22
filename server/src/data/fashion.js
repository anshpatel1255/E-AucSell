// ============================================================
//  E-AucSell  —  Fashion Product Catalog (Exactly 1 Item)
// ============================================================

const now = Date.now();

const fashion = [
  {
    id: 'fash-001',
    title: 'Rolex Submariner Date 41mm — Oystersteel (126610LN)',
    category: 'Luxury',
    subCategory: 'Luxury Watches',
    brand: 'Rolex',
    image: '/data/rolex.jpg',
    sellerId: 'u-admin',
    sellerName: 'Admin Team',
    type: 'auction',
    mode: 'auction',
    slotId: 'evening',
    slotFee: 299,
    registeredBidders: [],
    startingPrice: 890000,
    currentPrice: 915000,
    buyNowPrice: 1050000,
    status: 'approved',
    condition: 'Brand New (2024 Card)',
    location: 'Mumbai',
    endsAt: new Date(now + 1000 * 60 * 60 * 4).toISOString(),
    description: 'Original Rolex Submariner Date reference 126610LN. Black dial, Cerachrom bezel in ceramic. Full set box and guarantee card.',
    specs: { model: '126610LN', movement: 'Calibre 3235', case: '41mm Oystersteel', waterResistance: '300m' }
  }
];

export default fashion;
